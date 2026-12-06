"""Assemble DataShadow Web 1080p demo using user's original voice recordings.

Place recordings for Scenes 02..13 in:
  DataShadow_Video_Project/user_recordings/scene_02.(mp4|m4a|wav|mp3|ogg|aac)
  ...
  DataShadow_Video_Project/user_recordings/scene_13.(mp4|m4a|wav|mp3|ogg|aac)

Scene 01 automatically uses DataShadow_Video_Project/audio/user_intro_enhanced.wav.
"""

import json
import subprocess
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(r"C:\Users\cheth\Downloads\Sharana's Project")
PROJ = ROOT / "DataShadow_Video_Project"
USER_REC_DIR = PROJ / "user_recordings"
ENHANCED_DIR = PROJ / "audio" / "user_enhanced"
MOTION_DIR = PROJ / "motion"
LIVE_DIR = PROJ / "recordings"
SEG_DIR = PROJ / "segments_user"
USER_REC_DIR.mkdir(parents=True, exist_ok=True)
ENHANCED_DIR.mkdir(parents=True, exist_ok=True)
SEG_DIR.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
AUDIO_EXTS = (".mp4", ".m4a", ".wav", ".mp3", ".ogg", ".aac", ".webm")

SUBTITLE_TEXT = {
    "scene_01": "Hi, I am Sharanagouda B, final-year B.E. ECE student. I have developed DataShadow Web.",
    "scene_02": "Centralized designs may transmit a complete profile even when a check only needs part of it. DataShadow asks whether the server needs that information at all.",
    "scene_03": "DataShadow classifies sensitive fields in the browser and routes operations locally, remotely, or as a hybrid, sharing only approved representations.",
    "scene_04": "React, TypeScript, and Vite classify P0-P4 fields. Web Workers run local logic; remote calls pass allowlist minimization, Fastify + Zod .strict(), and PostgreSQL/PGlite.",
    "scene_05": "The Privacy Lab makes classification, execution decisions, network requests, and reconstructed results visible without requiring an account.",
    "scene_06": "Local eligibility checking runs inside a browser Web Worker. Network inspection confirms 0 B of outbound computation API payload.",
    "scene_07": "Minimized remote recommendations send only age band, broad region, and interests (187 B), and the browser personalizes public resources locally.",
    "scene_08": "Hybrid computation keeps private income and savings on-device while fetching public regional coefficients (158 B) to reconstruct target reserve locally.",
    "scene_09": "Offline mode keeps local computations running while remote calls defer cleanly. Policy rules block disallowed raw exports at 0 B.",
    "scene_10": "Security controls combine Zod .strict(), scrypt, HttpOnly cookies, CSRF protection, restricted SW caching, and automated privacy tests.",
    "scene_11": "Measured UTF-8 computation payloads vs. 491 B baseline: Local 0 B (100%), Remote 187 B (61.9%), Hybrid 158 B (67.8% reduction).",
    "scene_12": "Modular TypeScript packages (privacy-engine, policy-engine, computation-engine) provide a foundation for future SDK and SaaS integrations.",
    "scene_13": "DataShadow Web: Process locally, share minimally, and make privacy decisions visible. Thank you.",
}


def get_duration(path: Path) -> float:
    res = subprocess.run([FFMPEG, "-i", str(path)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for line in res.stdout.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 0.0


def enhance_audio(src: Path, dest: Path) -> float:
    subprocess.run([
        FFMPEG, "-y", "-i", str(src),
        "-af", "highpass=f=80,lowpass=f=12000,afftdn=nf=-25,equalizer=f=3000:width_type=h:width=2000:g=2,silenceremove=start_periods=1:start_threshold=-38dB:stop_periods=-1:stop_duration=0.8:stop_threshold=-38dB,apad=pad_dur=0.4,loudnorm=I=-16:TP=-1.0:LRA=11",
        "-ar", "48000", "-ac", "2", str(dest),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return get_duration(dest)


def find_user_recording(sid: str) -> Path | None:
    for ext in AUDIO_EXTS:
        p = USER_REC_DIR / f"{sid}{ext}"
        if p.exists():
            return p
    return None


def fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_vtt(sec: float) -> str:
    return fmt_srt(sec).replace(",", ".")


def main():
    audio_segments = []
    video_segments = []
    srt_lines, vtt_lines = [], ["WEBVTT", ""]
    cursor = 0.0

    # Scene 01 uses pre-enhanced user_intro_enhanced.wav
    intro_wav = PROJ / "audio" / "user_intro_enhanced.wav"
    if not intro_wav.exists():
        raise FileNotFoundError(f"Missing {intro_wav}")

    scene_ids = [f"scene_{i:02d}" for i in range(1, 14)]
    missing = [sid for sid in scene_ids[1:] if find_user_recording(sid) is None]
    if missing:
        raise FileNotFoundError(
            f"Missing user voice recordings in {USER_REC_DIR} for: {', '.join(missing)}"
        )

    for idx, sid in enumerate(scene_ids, start=1):
        if sid == "scene_01":
            wav = intro_wav
            dur = get_duration(wav)
        else:
            raw = find_user_recording(sid)
            wav = ENHANCED_DIR / f"{sid}.wav"
            dur = enhance_audio(raw, wav)

        audio_segments.append(f"file '{wav.as_posix()}'")

        # Match video segment duration to user's actual spoken duration
        seg = SEG_DIR / f"{sid}.mp4"
        motion_png = MOTION_DIR / f"{sid}.png"
        live_webm = LIVE_DIR / f"{sid}.webm"
        if motion_png.exists():
            subprocess.run([
                FFMPEG, "-y", "-loop", "1", "-i", str(motion_png),
                "-t", f"{dur:.3f}", "-vf", "fade=t=in:st=0:d=0.35,format=yuv420p",
                "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "18", str(seg),
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        elif live_webm.exists():
            actual = get_duration(live_webm)
            vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p"
            if actual > 0.5 and actual < dur:
                vf = f"{vf},tpad=stop_mode=clone:stop_duration={(dur - actual + 0.5):.3f}"
            subprocess.run([
                FFMPEG, "-y", "-i", str(live_webm), "-t", f"{dur:.3f}",
                "-vf", vf, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", str(seg),
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        video_segments.append(f"file '{seg.name}'")

        srt_lines.extend([str(idx), f"{fmt_srt(cursor)} --> {fmt_srt(cursor + dur - 0.1)}", SUBTITLE_TEXT[sid], ""])
        vtt_lines.extend([f"{fmt_vtt(cursor)} --> {fmt_vtt(cursor + dur - 0.1)}", SUBTITLE_TEXT[sid], ""])
        cursor += dur
        print(f"Synced {sid}: {dur:.2f}s")

    (SEG_DIR / "concat_video.txt").write_text("\n".join(video_segments), encoding="ascii")
    # Write relative-safe audio concat in ENHANCED_DIR or use filter_complex
    audio_concat = PROJ / "audio" / "concat_user_audio.txt"
    rel_audio = []
    for line in audio_segments:
        p = Path(line.split("'")[1])
        rel_audio.append(f"file '{p.relative_to(PROJ / 'audio').as_posix()}'")
    audio_concat.write_text("\n".join(rel_audio), encoding="ascii")

    full_wav = ROOT / "DataShadow_User_Voiceover.wav"
    subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(audio_concat),
        "-af", "loudnorm=I=-16:TP=-1.0:LRA=11", "-ar", "48000", "-ac", "2", str(full_wav),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    silent_mp4 = SEG_DIR / "video_silent.mp4"
    subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(SEG_DIR / "concat_video.txt"),
        "-c", "copy", str(silent_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    master_mp4 = ROOT / "DataShadow_SpectoV_Final_Demo.mp4"
    subprocess.run([
        FFMPEG, "-y", "-i", str(silent_mp4), "-i", str(full_wav),
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest", str(master_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    (ROOT / "DataShadow_Subtitles.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    (ROOT / "DataShadow_Subtitles.vtt").write_text("\n".join(vtt_lines), encoding="utf-8")
    print(f"Assembled {master_mp4} ({cursor:.2f}s total)")


if __name__ == "__main__":
    main()
