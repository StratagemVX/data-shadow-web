import os
import subprocess
import imageio_ffmpeg

ROOT = os.getcwd()
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
MOTION_DIR = os.path.join(ROOT, "DataShadow_Video_Project", "motion")
REC_DIR = os.path.join(ROOT, "DataShadow_Video_Project", "recordings")
SEG_DIR = os.path.join(ROOT, "DataShadow_Video_Project", "segments_final")
os.makedirs(SEG_DIR, exist_ok=True)

AUDIO_WAV = os.path.join(ROOT, "DataShadow_Final_Original_Voice.wav")
SRT_PATH = os.path.join(ROOT, "DataShadow_Subtitles.srt")
OUT_MP4 = os.path.join(ROOT, "DataShadow_Web_Demo_Video_Final.mp4")

# Exact timeline (sum = 292.000s = 04:52.00)
TIMELINE = [
    ("01_opening", os.path.join(MOTION_DIR, "diag_01_opening.mp4"), 3.50),
    ("02_home_intro", os.path.join(REC_DIR, "clip_01_home_intro.webm"), 12.60),
    ("03_problem", os.path.join(MOTION_DIR, "diag_02_problem.mp4"), 27.96),
    ("04_architecture", os.path.join(MOTION_DIR, "diag_03_architecture.mp4"), 22.06),
    ("05_arch_class", os.path.join(REC_DIR, "clip_02_arch_class.webm"), 34.78),
    ("06_walkthrough", os.path.join(REC_DIR, "clip_03_walkthrough.webm"), 18.66),
    ("07_lab_local", os.path.join(REC_DIR, "clip_04_lab_local.webm"), 22.32),
    ("08_lab_remote", os.path.join(REC_DIR, "clip_05_lab_remote.webm"), 23.42),
    ("09_lab_hybrid", os.path.join(REC_DIR, "clip_06_lab_hybrid.webm"), 19.76),
    ("10_offline_blocked", os.path.join(REC_DIR, "clip_07_offline_blocked.webm"), 16.28),
    ("11_security", os.path.join(REC_DIR, "clip_08_security.webm"), 27.20),
    ("12_metrics", os.path.join(MOTION_DIR, "diag_04_metrics.mp4"), 26.02),
    ("13_docs_finale", os.path.join(REC_DIR, "clip_09_docs_finale.webm"), 31.90),
    ("14_closing", os.path.join(MOTION_DIR, "diag_05_closing.mp4"), 5.54),
]

concat_list = os.path.join(SEG_DIR, "concat.txt")
with open(concat_list, "w", encoding="utf-8") as cf:
    for name, src, dur in TIMELINE:
        dst = os.path.join(SEG_DIR, f"{name}.mp4")
        if not os.path.exists(dst) or os.path.getsize(dst) < 1000:
            vf = f"scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,tpad=stop_mode=clone:stop_duration=10,trim=duration={dur:.3f},setpts=PTS-STARTPTS"
            cmd = [
                FFMPEG, "-y",
                "-i", src,
                "-an",
                "-vf", vf,
                "-c:v", "libx264",
                "-pix_fmt", "yuv420p",
                "-crf", "16",
                "-preset", "fast",
                dst,
            ]
            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            print(f"Prepared {name}.mp4 ({dur:.2f}s)")
        cf.write(f"file '{name}.mp4'\n")

# Concatenate video-only master
video_only = os.path.join(SEG_DIR, "video_only.mp4")
subprocess.run([
    FFMPEG, "-y",
    "-f", "concat", "-safe", "0",
    "-i", concat_list,
    "-c", "copy",
    video_only,
], check=True)
print("Concatenated video_only.mp4")

# Use relative SRT path from ROOT to avoid apostrophe/colon escaping issues
sub_filter = (
    "subtitles=DataShadow_Subtitles.srt:force_style='"
    "FontName=Segoe UI,FontSize=14,PrimaryColour=&H00FFFFFF,"
    "BackColour=&H26201810,BorderStyle=4,Outline=0,Shadow=0,MarginV=18,Alignment=2'"
)

# Mux delayed original voice + burn in crisp subtitles
cmd_final = [
    FFMPEG, "-y",
    "-i", video_only,
    "-i", AUDIO_WAV,
    "-vf", sub_filter,
    "-af", "adelay=3500|3500,apad=whole_dur=292.000",
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-crf", "18",
    "-preset", "medium",
    "-profile:v", "high",
    "-level", "4.1",
    "-movflags", "+faststart",
    "-c:a", "aac",
    "-b:a", "192k",
    "-ar", "48000",
    "-t", "292.000",
    OUT_MP4,
]
print("Rendering final MP4:", OUT_MP4)
subprocess.run(cmd_final, check=True)
print("DONE! Final video rendered:", OUT_MP4, os.path.getsize(OUT_MP4))
