import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt
import noisereduce as nr
import pyloudnorm as pyln

ROOT = os.getcwd()
SRC_WAV = os.path.join(ROOT, "DataShadow_Video_Project", "audio", "original_backup.wav")
TRANSCRIPT_JSON = os.path.join(ROOT, "DataShadow_Video_Project", "audio", "original_transcript.json")
OUT_WAV = os.path.join(ROOT, "DataShadow_Final_Original_Voice.wav")
OUT_TIMELINE = os.path.join(ROOT, "DataShadow_Video_Project", "audio", "edited_timeline.json")

# Segments to remove (by id)
REMOVE_IDS = {2, 3, 4, 5, 6, 18, 27, 40, 46, 50, 55, 56, 61}

# Segment 1 ends cleanly right after "track" (at 13.02s, before "and today's")
CUSTOM_END = {1: 13.02}

with open(TRANSCRIPT_JSON, encoding="utf-8") as f:
    tdata = json.load(f)

segs = tdata["segments"]
print("Loading", SRC_WAV)
audio, sr = sf.read(SRC_WAV, dtype="float32")
if audio.ndim == 1:
    audio = np.stack([audio, audio], axis=1)

mono = np.mean(audio, axis=1)

# 1. High-pass filter at 75 Hz to remove low-frequency hum/rumble
sos_hp = butter(4, 75.0, btype="highpass", fs=sr, output="sos")
mono_hp = sosfiltfilt(sos_hp, mono).astype(np.float32)

# 2. Gentle stationary noise reduction (prop_decrease=0.60 preserves natural voice timbre)
print("Applying gentle noise reduction...")
# Use 38.9s - 41.5s gap as noise profile sample if available, else stationary auto
noise_clip = mono_hp[int(39.1 * sr):int(41.2 * sr)]
mono_nr = nr.reduce_noise(
    y=mono_hp,
    sr=sr,
    y_noise=noise_clip,
    prop_decrease=0.58,
    stationary=True,
    n_fft=2048,
)

# 3. Gentle presence EQ (+1.5 dB peaking around 3.2 kHz for clarity)
# Simple biquad peaking filter
def peaking_eq(x, fs, f0=3200.0, gain_db=1.5, q=1.0):
    A = 10 ** (gain_db / 40.0)
    w0 = 2 * np.pi * f0 / fs
    alpha = np.sin(w0) / (2 * q)
    b0 = 1 + alpha * A
    b1 = -2 * np.cos(w0)
    b2 = 1 - alpha * A
    a0 = 1 + alpha / A
    a1 = -2 * np.cos(w0)
    a2 = 1 - alpha / A
    sos = np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]])
    return sosfiltfilt(sos, x).astype(np.float32)

mono_eq = peaking_eq(mono_nr, sr, f0=3200.0, gain_db=1.5, q=0.9)

# 4. Light soft-knee dynamic range compression (threshold -18 dBFS, ratio 2.0:1)
def soft_compress(x, threshold_db=-18.0, ratio=2.0):
    eps = 1e-9
    env = np.abs(x)
    # smooth envelope (~15ms attack/release)
    win = int(0.015 * sr)
    kernel = np.ones(win, dtype=np.float32) / win
    env_smooth = np.convolve(env, kernel, mode="same") + eps
    env_db = 20.0 * np.log10(env_smooth)
    over = np.maximum(0.0, env_db - threshold_db)
    gain_db = -over * (1.0 - 1.0 / ratio)
    gain = 10.0 ** (gain_db / 20.0)
    return (x * gain).astype(np.float32)

mono_comp = soft_compress(mono_eq, threshold_db=-18.0, ratio=2.0)

def apply_fade(chunk, fade_ms=22):
    n = min(int(fade_ms * sr / 1000), len(chunk) // 3)
    if n <= 1:
        return chunk
    out = chunk.copy()
    fade_in = 0.5 * (1.0 - np.cos(np.pi * np.arange(n) / n))
    fade_out = 0.5 * (1.0 + np.cos(np.pi * np.arange(n) / n))
    out[:n] *= fade_in
    out[-n:] *= fade_out
    return out

def trim_internal_pauses(seg_audio, words, seg_start, seg_end, max_gap=0.40, target_gap=0.16):
    if not words:
        return seg_audio
    # Find internal gaps > max_gap between consecutive words
    cuts = []
    for i in range(1, len(words)):
        w_prev_end = words[i - 1]["end"]
        w_curr_start = words[i]["start"]
        gap = w_curr_start - w_prev_end
        if gap > max_gap and w_prev_end >= seg_start and w_curr_start <= seg_end:
            cuts.append((w_prev_end - seg_start, w_curr_start - seg_start))
    if not cuts:
        return seg_audio
    pieces = []
    cursor = 0
    for g_start, g_end in cuts:
        s_idx = int((g_start + target_gap * 0.5) * sr)
        e_idx = int((g_end - target_gap * 0.5) * sr)
        if s_idx > cursor and e_idx > s_idx and e_idx < len(seg_audio):
            pieces.append(apply_fade(seg_audio[cursor:s_idx], fade_ms=15))
            cursor = e_idx
    if cursor < len(seg_audio):
        pieces.append(apply_fade(seg_audio[cursor:], fade_ms=15))
    return np.concatenate(pieces) if pieces else seg_audio

# Section break pauses (slightly longer pause before new major sections)
SECTION_BREAK_IDS = {7, 13, 19, 28, 32, 38, 45, 51, 57, 62, 67, 69}

kept_chunks = []
timeline = []
cur_time = 0.0

for s in segs:
    sid = s["id"]
    if sid in REMOVE_IDS:
        continue
    start_t = max(0.0, s["start"] - 0.04)
    end_t = CUSTOM_END.get(sid, s["end"] + 0.04)
    end_t = min(end_t, len(mono_comp) / sr)

    i0 = int(start_t * sr)
    i1 = int(end_t * sr)
    raw_chunk = mono_comp[i0:i1]
    trimmed_chunk = trim_internal_pauses(raw_chunk, s.get("words", []), start_t, end_t)
    faded_chunk = apply_fade(trimmed_chunk, fade_ms=20)

    if kept_chunks:
        pause_sec = 0.28 if sid in SECTION_BREAK_IDS else 0.16
        kept_chunks.append(np.zeros(int(pause_sec * sr), dtype=np.float32))
        cur_time += pause_sec

    seg_dur = len(faded_chunk) / sr
    timeline.append({
        "orig_id": sid,
        "orig_start": s["start"],
        "orig_end": CUSTOM_END.get(sid, s["end"]),
        "new_start": round(cur_time, 3),
        "new_end": round(cur_time + seg_dur, 3),
        "duration": round(seg_dur, 3),
        "text": s["text"],
    })
    kept_chunks.append(faded_chunk)
    cur_time += seg_dur

final_mono = np.concatenate(kept_chunks)

# 5. Loudness normalization to -16.0 LUFS, true peak <= -1.2 dBTP
meter = pyln.Meter(sr)
loudness = meter.integrated_loudness(final_mono)
print(f"Pre-norm loudness: {loudness:.2f} LUFS")
norm_mono = pyln.normalize.loudness(final_mono, loudness, -16.0)

peak = np.max(np.abs(norm_mono))
max_allowed = 10.0 ** (-1.2 / 20.0)
if peak > max_allowed:
    print(f"Limiting peak from {20*np.log10(peak):.2f} dBFS to -1.2 dBFS")
    # Soft tanh limiter on peaks above -1.5 dBFS
    norm_mono = np.tanh(norm_mono / max_allowed) * max_allowed

final_loudness = meter.integrated_loudness(norm_mono)
final_peak_db = 20.0 * np.log10(np.max(np.abs(norm_mono)) + 1e-12)
print(f"Final loudness: {final_loudness:.2f} LUFS | Peak: {final_peak_db:.2f} dBFS | Duration: {len(norm_mono)/sr:.3f}s")

# Export 48kHz stereo 16-bit PCM WAV
final_stereo = np.stack([norm_mono, norm_mono], axis=1)
sf.write(OUT_WAV, final_stereo, sr, subtype="PCM_16")

with open(OUT_TIMELINE, "w", encoding="utf-8") as f:
    json.dump({
        "original_duration": tdata["duration"],
        "final_narration_duration": round(len(norm_mono) / sr, 3),
        "integrated_lufs": round(final_loudness, 2),
        "true_peak_db": round(final_peak_db, 2),
        "removed_ids": sorted(REMOVE_IDS),
        "segments": timeline,
    }, f, indent=2, ensure_ascii=False)

print("Exported:", OUT_WAV)
print("Exported:", OUT_TIMELINE)
