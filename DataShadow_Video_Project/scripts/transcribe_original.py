import json
import os
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel

ROOT = os.getcwd()
AUDIO_PATH = os.path.join(ROOT, "DataShadow_Video_Project", "audio", "original_backup.wav")
OUT_JSON = os.path.join(ROOT, "DataShadow_Video_Project", "audio", "original_transcript.json")

print("Loading audio for Whisper (16kHz mono float32)...")
raw_data, raw_sr = sf.read(AUDIO_PATH, dtype="float32")
mono_full = np.mean(raw_data, axis=1) if raw_data.ndim > 1 else raw_data
audio_16k = resample_poly(mono_full, 16000, raw_sr).astype(np.float32)

print("Loading Whisper model (small)...")
model = WhisperModel("small", device="cpu", compute_type="int8")

print("Transcribing", AUDIO_PATH)
segments, info = model.transcribe(
    audio_16k,
    language="en",
    word_timestamps=True,
    vad_filter=False,
    condition_on_previous_text=True,
)

result_segments = []
for i, seg in enumerate(segments):
    words = []
    if seg.words:
        for w in seg.words:
            words.append({
                "start": round(w.start, 3),
                "end": round(w.end, 3),
                "word": w.word,
                "prob": round(w.probability, 3),
            })
    item = {
        "id": i,
        "start": round(seg.start, 3),
        "end": round(seg.end, 3),
        "text": seg.text.strip(),
        "words": words,
    }
    result_segments.append(item)
    print(f"[{item['start']:6.2f} -> {item['end']:6.2f}] {item['text']}")

# Also compute silence/energy profile
data, sr = sf.read(AUDIO_PATH)
if data.ndim > 1:
    mono = np.mean(data, axis=1)
else:
    mono = data

frame_len = int(0.05 * sr)
rms = []
for idx in range(0, len(mono), frame_len):
    chunk = mono[idx:idx+frame_len]
    r = float(np.sqrt(np.mean(chunk**2) + 1e-12))
    rms.append((round(idx / sr, 3), round(20 * np.log10(r + 1e-12), 2)))

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump({
        "duration": round(len(mono) / sr, 3),
        "sample_rate": sr,
        "language": info.language,
        "segments": result_segments,
        "rms_50ms": rms,
    }, f, indent=2, ensure_ascii=False)

print("Saved transcript JSON to", OUT_JSON)
print("Total segments:", len(result_segments), "Total duration:", round(len(mono) / sr, 3))
