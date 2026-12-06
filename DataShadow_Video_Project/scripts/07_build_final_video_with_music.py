import json
import math
import struct
import subprocess
import wave
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(r"C:\Users\cheth\Downloads\Sharana's Project")
PROJ = ROOT / "DataShadow_Video_Project"
MOTION_DIR = PROJ / "motion"
LIVE_DIR = PROJ / "recordings"
SEG_DIR = PROJ / "segments_final"
SEG_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

TIMING = json.loads((PROJ / "final_scenes_timing.json").read_text(encoding="utf-8-sig"))


def get_duration(path: Path) -> float:
    res = subprocess.run([FFMPEG, "-i", str(path)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for line in res.stdout.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 0.0


def generate_ambient_bed(out_wav: Path, total_dur: float):
    """Synthesize a calm, subtle, royalty-free ambient chord pad at low volume."""
    sr = 48000
    n_samples = int(math.ceil(total_dur * sr))
    # Warm calm chord progression (Hz): Cmaj9 -> Am9 -> Fmaj7 -> G6 (each 8s)
    chords = [
        (130.81, 196.00, 246.94, 293.66),
        (110.00, 164.81, 220.00, 261.63),
        (87.31, 174.61, 220.00, 261.63),
        (98.00, 196.00, 246.94, 329.63),
    ]
    amp = 0.018  # Very subtle (~-35 dBFS) so narration at -16 LUFS stays dominant
    chord_len = 8.0 * sr

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        buf = bytearray()
        for i in range(n_samples):
            t = i / sr
            c_idx = int(i // chord_len) % len(chords)
            freqs = chords[c_idx]
            # Smooth envelope at chord boundaries and start/end
            pos_in_chord = (i % chord_len) / chord_len
            chord_env = math.sin(math.pi * pos_in_chord) ** 0.35
            fade_in = min(1.0, t / 2.0)
            fade_out = min(1.0, max(0.0, (total_dur - t) / 2.5))
            val = 0.0
            for f in freqs:
                val += math.sin(2.0 * math.pi * f * t)
            sample = val / len(freqs) * amp * chord_env * fade_in * fade_out
            s16 = max(-32767, min(32767, int(sample * 32767)))
            buf.extend(struct.pack("<hh", s16, s16))
            if len(buf) >= 65536:
                wf.writeframes(buf)
                buf.clear()
        if buf:
            wf.writeframes(buf)


def main():
    total_dur = sum(float(item["durationSec"]) for item in TIMING)
    print(f"Total narration duration: {total_dur:.2f}s ({total_dur/60.0:.2f} min)")

    # 1. Generate subtle ambient bed and mix under narration
    raw_bed = PROJ / "audio" / "ambient_bed.wav"
    generate_ambient_bed(raw_bed, total_dur)

    narration_wav = ROOT / "DataShadow_Complete_Narration.wav"
    mixed_wav = PROJ / "audio" / "mixed_audio.wav"
    subprocess.run([
        FFMPEG, "-y",
        "-i", str(narration_wav),
        "-i", str(raw_bed),
        "-filter_complex", "[0:a]volume=1.0[v];[1:a]volume=0.8[m];[v][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.0:LRA=11[out]",
        "-map", "[out]", "-ar", "48000", "-ac", "2", str(mixed_wav),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 2. Render each video segment at its exact narration duration
    concat_lines = []
    for item in TIMING:
        sid = item["id"]
        dur = float(item["durationSec"])
        seg = SEG_DIR / f"{sid}.mp4"
        motion_png = MOTION_DIR / f"{sid}.png"
        live_webm = LIVE_DIR / f"{sid}.webm"

        if motion_png.exists():
            subprocess.run([
                FFMPEG, "-y", "-loop", "1", "-i", str(motion_png),
                "-t", f"{dur:.3f}",
                "-vf", f"fade=t=in:st=0:d=0.3,fade=t=out:st={max(0, dur-0.25):.3f}:d=0.25,format=yuv420p",
                "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "18", str(seg),
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        elif live_webm.exists():
            actual = get_duration(live_webm)
            vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p"
            if actual > 0.5 and actual < dur:
                vf = f"{vf},tpad=stop_mode=clone:stop_duration={(dur - actual + 0.5):.3f}"
            vf = f"{vf},fade=t=in:st=0:d=0.25,fade=t=out:st={max(0, dur-0.2):.3f}:d=0.2"
            subprocess.run([
                FFMPEG, "-y", "-i", str(live_webm), "-t", f"{dur:.3f}",
                "-vf", vf, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", str(seg),
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:
            raise FileNotFoundError(f"Missing video source for {sid}")
        concat_lines.append(f"file '{seg.name}'")
        print(f"Rendered {sid} ({dur:.2f}s)")

    concat_txt = SEG_DIR / "concat_video.txt"
    concat_txt.write_text("\n".join(concat_lines), encoding="ascii")

    silent_mp4 = SEG_DIR / "video_silent.mp4"
    subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-c", "copy", str(silent_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    master_mp4 = ROOT / "DataShadow_SpectoV_Final_Demo.mp4"
    opt_mp4 = ROOT / "DataShadow_Submission_Optimized.mp4"

    subprocess.run([
        FFMPEG, "-y",
        "-i", str(silent_mp4),
        "-i", str(mixed_wav),
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest",
        str(master_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    subprocess.run([
        FFMPEG, "-y",
        "-i", str(master_mp4),
        "-c:v", "libx264", "-preset", "slow", "-crf", "26",
        "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        str(opt_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    print(f"Created {master_mp4} ({master_mp4.stat().st_size} bytes)")
    print(f"Created {opt_mp4} ({opt_mp4.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
