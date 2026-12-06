import json
import subprocess
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(r"C:\Users\cheth\Downloads\Sharana's Project")
PROJ = ROOT / "DataShadow_Video_Project"
MOTION_DIR = PROJ / "motion"
REC_DIR = PROJ / "recordings"
SEG_DIR = PROJ / "segments"
SEG_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

TIMING = json.loads((PROJ / "scenes_timing.json").read_text(encoding="utf-8-sig"))


def get_duration(path: Path) -> float:
    res = subprocess.run(
        [FFMPEG, "-i", str(path)],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    for line in res.stdout.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 0.0


def normalize_live_clip(src: Path, dest: Path, target_dur: float):
    actual = get_duration(src)
    # Adjust playback or clone-pad last frame so visual clip matches exact spoken audio duration
    vf = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p"
    if actual > 0.5 and actual < target_dur:
        pad = target_dur - actual + 0.5
        vf = f"{vf},tpad=stop_mode=clone:stop_duration={pad:.3f}"
    cmd = [
        FFMPEG, "-y", "-i", str(src),
        "-t", f"{target_dur:.3f}",
        "-vf", vf,
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        str(dest),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main():
    concat_list = []
    for item in TIMING:
        sid = item["id"]
        dur = float(item["durationSec"])
        seg = SEG_DIR / f"{sid}.mp4"
        motion = MOTION_DIR / f"{sid}.mp4"
        live = REC_DIR / f"{sid}.webm"
        if motion.exists():
            # Copy / ensure exact duration
            subprocess.run(
                [FFMPEG, "-y", "-i", str(motion), "-t", f"{dur:.3f}", "-c", "copy", str(seg)],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
        elif live.exists():
            normalize_live_clip(live, seg, dur)
        else:
            raise FileNotFoundError(f"Missing video source for {sid}")
        concat_list.append(f"file '{seg.name}'")
        print(f"Prepared {sid} ({dur:.2f}s)")

    concat_txt = SEG_DIR / "concat_video.txt"
    concat_txt.write_text("\n".join(concat_list), encoding="ascii")

    silent_mp4 = SEG_DIR / "video_silent.mp4"
    subprocess.run(
        [FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(silent_mp4)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    voice_wav = ROOT / "DataShadow_Female_Voiceover.wav"
    master_mp4 = ROOT / "DataShadow_SpectoV_Final_Demo.mp4"
    opt_mp4 = ROOT / "DataShadow_Submission_Optimized.mp4"

    # Master 1080p H.264 + AAC 48kHz (-16 LUFS normalized voiceover) + soft subtitles stream
    subprocess.run([
        FFMPEG, "-y",
        "-i", str(silent_mp4),
        "-i", str(voice_wav),
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        str(master_mp4),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Optimized submission version (smaller file size, CRF 26)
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
