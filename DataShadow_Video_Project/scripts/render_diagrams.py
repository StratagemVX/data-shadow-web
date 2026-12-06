import math
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = os.getcwd()
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
MOTION_DIR = os.path.join(ROOT, "DataShadow_Video_Project", "motion")
os.makedirs(MOTION_DIR, exist_ok=True)

W, H = 1920, 1080
FPS = 30

# Design system colors
CHARCOAL = (16, 24, 32)
TEXT_DARK = (23, 33, 43)
TEAL = (8, 127, 117)
TEAL_LIGHT = (20, 184, 166)
TEAL_BG = (230, 244, 242)
BG_LIGHT = (247, 248, 250)
WHITE = (255, 255, 255)
SLATE = (100, 116, 139)
BORDER = (220, 226, 234)
RED_SOFT = (220, 38, 38)
RED_BG = (254, 242, 242)
AMBER = (217, 119, 6)

def get_font(size, bold=False, mono=False):
    candidates = []
    if mono:
        candidates = ["C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf"]
    elif bold:
        candidates = ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
    else:
        candidates = ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3

def stream_video(out_path, duration_sec, render_frame_fn):
    total_frames = int(round(duration_sec * FPS))
    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{W}x{H}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "16",
        "-preset", "medium",
        out_path,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for f_idx in range(total_frames):
        t = f_idx / FPS
        img = render_frame_fn(t, duration_sec)
        proc.stdin.write(img.tobytes())
    proc.stdin.close()
    proc.wait()
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg failed for {out_path}")
    print("Rendered diagram:", out_path)

def draw_rounded_box(draw, xy, radius, fill, outline=None, width=2):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)

# 1. Opening Title (3.50s)
def render_opening(t, dur):
    img = Image.new("RGB", (W, H), CHARCOAL)
    draw = ImageDraw.Draw(img)
    fade = ease_out(t / 0.8)
    fade_out = 1.0 if t < dur - 0.5 else max(0.0, (dur - t) / 0.5)
    alpha = fade * fade_out

    def c(rgb):
        return tuple(int(CHARCOAL[i] + (rgb[i] - CHARCOAL[i]) * alpha) for i in range(3))

    # Top accent bar
    bar_w = int(140 * ease_out(t / 0.7))
    draw.rectangle([W // 2 - bar_w // 2, 310, W // 2 + bar_w // 2, 316], fill=c(TEAL_LIGHT))

    f_title = get_font(84, bold=True)
    f_sub = get_font(38, bold=False)
    f_tag = get_font(26, bold=True)
    f_meta = get_font(24, bold=False)

    draw.text((W // 2, 390), "DATASHADOW WEB", font=f_title, fill=c(WHITE), anchor="mm")
    draw.text((W // 2, 475), "Zero-Trust Personal Data Architecture", font=f_sub, fill=c(TEAL_LIGHT), anchor="mm")
    draw.text((W // 2, 560), "PROFESSIONAL PROJECT DEMONSTRATION", font=f_tag, fill=c(SLATE), anchor="mm")

    draw_rounded_box(draw, [W // 2 - 420, 635, W // 2 + 420, 755], 14, fill=c((24, 34, 46)), outline=c(TEAL), width=2)
    draw.text((W // 2, 675), "SpectoV SNH'26  •  Web Development Track  •  Project ID: SNH-WD-03", font=f_meta, fill=c(WHITE), anchor="mm")
    draw.text((W // 2, 718), "Participant: Sharanagouda B", font=get_font(26, bold=True), fill=c(TEAL_LIGHT), anchor="mm")
    return img

# 2. Problem vs DataShadow Comparison (27.96s)
def render_problem(t, dur):
    img = Image.new("RGB", (W, H), BG_LIGHT)
    draw = ImageDraw.Draw(img)

    # Header
    draw.rectangle([0, 0, W, 110], fill=WHITE)
    draw.line([0, 110, W, 110], fill=BORDER, width=2)
    draw.text((90, 55), "THE OVER-COLLECTION PROBLEM", font=get_font(30, bold=True), fill=TEAL, anchor="lm")
    draw.text((W - 90, 55), "DataShadow Web  •  Problem Context", font=get_font(22), fill=SLATE, anchor="rm")

    # Left Card: Conventional Centralized Website
    p_left = ease_out((t - 0.5) / 1.0)
    if p_left > 0.02:
        draw_rounded_box(draw, [90, 170, 910, 960], 20, fill=WHITE, outline=BORDER, width=2)
        draw.rectangle([90, 170, 910, 245], fill=RED_BG)
        draw.text((130, 208), "Conventional Centralized Design", font=get_font(28, bold=True), fill=RED_SOFT, anchor="lm")

        fields = [
            ("Full Name", "P2 · Direct Identifier"),
            ("Exact Birth Date", "P3 · Sensitive Personal"),
            ("Email Address", "P2 · Contact Identifier"),
            ("Phone Number", "P2 · Contact Identifier"),
            ("Home Address & City", "P3 · Location Data"),
        ]
        for idx, (fname, fmeta) in enumerate(fields):
            fp = ease_out((t - (2.5 + idx * 0.9)) / 0.6)
            if fp > 0.02:
                y = 290 + idx * 82
                draw_rounded_box(draw, [130, y, 870, y + 64], 10, fill=(249, 250, 251), outline=(235, 220, 220), width=2)
                draw.text((155, y + 32), fname, font=get_font(23, bold=True), fill=TEXT_DARK, anchor="lm")
                draw.text((845, y + 32), fmeta, font=get_font(19), fill=RED_SOFT, anchor="rm")

        if t > 8.5:
            draw_rounded_box(draw, [130, 735, 870, 920], 14, fill=RED_BG, outline=RED_SOFT, width=2)
            draw.text((500, 785), "491 B Full Profile Sent for a Simple Age Check", font=get_font(25, bold=True), fill=RED_SOFT, anchor="mm")
            draw.text((500, 835), "• Unnecessary personal data exposure", font=get_font(22), fill=TEXT_DARK, anchor="mm")
            draw.text((500, 875), "• Larger blast radius if server is breached", font=get_font(22), fill=TEXT_DARK, anchor="mm")

    # Right Card: DataShadow Architecture
    if t > 14.0:
        draw_rounded_box(draw, [1010, 170, 1830, 960], 20, fill=WHITE, outline=TEAL, width=3)
        draw.rectangle([1010, 170, 1830, 245], fill=TEAL_BG)
        draw.text((1050, 208), "DataShadow Browser-First Approach", font=get_font(28, bold=True), fill=TEAL, anchor="lm")

        draw.text((1420, 325), "\"Does the server really need", font=get_font(34, bold=True), fill=TEXT_DARK, anchor="mm")
        draw.text((1420, 375), "this data at all?\"", font=get_font(34, bold=True), fill=TEAL, anchor="mm")

        if t > 18.0:
            draw_rounded_box(draw, [1060, 445, 1780, 600], 14, fill=TEAL_BG, outline=TEAL, width=2)
            draw.text((1420, 492), "Browser Trust Boundary (TB-1)", font=get_font(26, bold=True), fill=TEAL, anchor="mm")
            draw.text((1420, 542), "Age eligibility computed locally in Web Worker", font=get_font(22), fill=TEXT_DARK, anchor="mm")

        if t > 21.5:
            draw_rounded_box(draw, [1060, 650, 1780, 880], 14, fill=CHARCOAL, outline=TEAL_LIGHT, width=2)
            draw.text((1420, 720), "0 B", font=get_font(68, bold=True, mono=True), fill=TEAL_LIGHT, anchor="mm")
            draw.text((1420, 790), "Computation Payload Transmitted", font=get_font(24, bold=True), fill=WHITE, anchor="mm")
            draw.text((1420, 832), "Sensitive profile fields never leave the device", font=get_font(20), fill=SLATE, anchor="mm")

    return img

# 3. Technical Architecture Diagram (22.06s)
def render_architecture(t, dur):
    img = Image.new("RGB", (W, H), BG_LIGHT)
    draw = ImageDraw.Draw(img)

    draw.rectangle([0, 0, W, 110], fill=WHITE)
    draw.line([0, 110, W, 110], fill=BORDER, width=2)
    draw.text((90, 55), "ZERO-TRUST PERSONAL DATA ARCHITECTURE", font=get_font(30, bold=True), fill=TEAL, anchor="lm")
    draw.text((W - 90, 55), "Verified Implementation Flow", font=get_font(22), fill=SLATE, anchor="rm")

    # Zone 1: Browser Boundary (TB-1)
    draw_rounded_box(draw, [70, 150, 1080, 990], 20, fill=WHITE, outline=TEAL, width=3)
    draw.text((110, 195), "BROWSER TRUST BOUNDARY (TB-1)  •  React + TypeScript + Vite", font=get_font(24, bold=True), fill=TEAL, anchor="lm")

    # Step 1: Classifier
    hi_cls = 4.5 <= t <= 9.5
    draw_rounded_box(draw, [110, 245, 530, 410], 14, fill=TEAL_BG if hi_cls else BG_LIGHT, outline=TEAL if hi_cls else BORDER, width=3 if hi_cls else 2)
    draw.text((320, 290), "1. Sensitive-Data Classifier", font=get_font(24, bold=True), fill=TEXT_DARK, anchor="mm")
    draw.text((320, 335), "Assigns P0–P4 sensitivity tiers", font=get_font(20), fill=SLATE, anchor="mm")
    draw.text((320, 368), "Unknown fields default to P3", font=get_font(20, bold=True), fill=TEAL, anchor="mm")

    # Step 2: Policy Engine
    hi_pol = 8.0 <= t <= 14.0
    draw_rounded_box(draw, [590, 245, 1040, 410], 14, fill=TEAL_BG if hi_pol else BG_LIGHT, outline=TEAL if hi_pol else BORDER, width=3 if hi_pol else 2)
    draw.text((815, 290), "2. Privacy Policy Engine", font=get_font(24, bold=True), fill=TEXT_DARK, anchor="mm")
    draw.text((815, 335), "Evaluates sensitivity, consent & offline state", font=get_font(19), fill=SLATE, anchor="mm")
    draw.text((815, 368), "Routes: LOCAL / REMOTE / HYBRID / BLOCKED", font=get_font(19, bold=True), fill=TEAL, anchor="mm")

    # Arrow 1 -> 2
    draw.line([530, 327, 590, 327], fill=TEAL, width=4)

    # Three execution paths
    hi_loc = 12.0 <= t <= 17.5
    draw_rounded_box(draw, [110, 465, 530, 665], 14, fill=TEAL_BG if hi_loc else BG_LIGHT, outline=TEAL if hi_loc else BORDER, width=3 if hi_loc else 2)
    draw.text((320, 510), "LOCAL EXECUTION (0 B)", font=get_font(23, bold=True), fill=TEAL, anchor="mm")
    draw.text((320, 555), "Web Worker runs math off main thread", font=get_font(20), fill=TEXT_DARK, anchor="mm")
    draw.text((320, 595), "Works offline • Zero outbound payload", font=get_font(19), fill=SLATE, anchor="mm")

    hi_min = 14.0 <= t <= 22.1
    draw_rounded_box(draw, [590, 465, 1040, 665], 14, fill=TEAL_BG if hi_min else BG_LIGHT, outline=TEAL if hi_min else BORDER, width=3 if hi_min else 2)
    draw.text((815, 510), "ALLOWLIST MINIMIZATION", font=get_font(23, bold=True), fill=TEAL, anchor="mm")
    draw.text((815, 555), "Strips P2–P4 identifiers & private finances", font=get_font(20), fill=TEXT_DARK, anchor="mm")
    draw.text((815, 595), "Emits only approved P0/P1 JSON (158–187 B)", font=get_font(19), fill=SLATE, anchor="mm")

    # Browser Reconstruction
    draw_rounded_box(draw, [110, 725, 1040, 940], 14, fill=CHARCOAL, outline=TEAL_LIGHT, width=2)
    draw.text((575, 780), "BROWSER-SIDE RECONSTRUCTION (Inside TB-1)", font=get_font(25, bold=True), fill=TEAL_LIGHT, anchor="mm")
    draw.text((575, 830), "Combines public server reference values with locally retained private inputs", font=get_font(21), fill=WHITE, anchor="mm")
    draw.text((575, 875), "Generates Privacy Receipt & Decision Timeline", font=get_font(20), fill=SLATE, anchor="mm")

    # Network Boundary
    draw.line([1145, 150, 1145, 990], fill=AMBER, width=4)
    draw_rounded_box(draw, [1095, 495, 1195, 635], 10, fill=CHARCOAL, outline=AMBER, width=2)
    draw.text((1145, 545), "P0/P1", font=get_font(20, bold=True, mono=True), fill=AMBER, anchor="mm")
    draw.text((1145, 585), "ONLY", font=get_font(20, bold=True, mono=True), fill=WHITE, anchor="mm")

    # Zone 2: Server Boundary (TB-2)
    draw_rounded_box(draw, [1215, 150, 1850, 990], 20, fill=WHITE, outline=BORDER, width=2)
    draw.text((1255, 195), "SERVER BOUNDARY (TB-2)", font=get_font(24, bold=True), fill=TEXT_DARK, anchor="lm")

    draw_rounded_box(draw, [1255, 255, 1810, 510], 14, fill=BG_LIGHT, outline=BORDER, width=2)
    draw.text((1532, 310), "Fastify 5 API + Zod .strict()", font=get_font(25, bold=True), fill=TEXT_DARK, anchor="mm")
    draw.text((1532, 360), "Independent server-side validation", font=get_font(20), fill=SLATE, anchor="mm")
    draw.text((1532, 400), "Rejects unknown or raw personal keys", font=get_font(20), fill=SLATE, anchor="mm")
    draw.text((1532, 440), "scrypt password hashing • no-store headers", font=get_font(19), fill=TEAL, anchor="mm")

    draw_rounded_box(draw, [1255, 575, 1810, 940], 14, fill=BG_LIGHT, outline=BORDER, width=2)
    draw.text((1532, 635), "PostgreSQL / PGlite Storage", font=get_font(25, bold=True), fill=TEXT_DARK, anchor="mm")
    draw.text((1532, 690), "• Privacy policy definitions", font=get_font(21), fill=TEXT_DARK, anchor="mm")
    draw.text((1532, 735), "• Public resource catalog & regional indices", font=get_font(21), fill=TEXT_DARK, anchor="mm")
    draw.text((1532, 780), "• Sanitized metadata logs (no raw PII)", font=get_font(21), fill=TEXT_DARK, anchor="mm")
    draw_rounded_box(draw, [1300, 835, 1765, 905], 10, fill=TEAL_BG, outline=TEAL, width=2)
    draw.text((1532, 870), "Zero raw_personal_profiles table", font=get_font(21, bold=True), fill=TEAL, anchor="mm")

    return img

# 4. Measurable Results Chart (26.02s)
def render_metrics(t, dur):
    img = Image.new("RGB", (W, H), BG_LIGHT)
    draw = ImageDraw.Draw(img)

    draw.rectangle([0, 0, W, 110], fill=WHITE)
    draw.line([0, 110, W, 110], fill=BORDER, width=2)
    draw.text((90, 55), "MEASURED UTF-8 COMPUTATION PAYLOADS", font=get_font(30, bold=True), fill=TEAL, anchor="lm")
    draw.text((W - 90, 55), "Verified Against Live Privacy Lab", font=get_font(22), fill=SLATE, anchor="rm")

    draw_rounded_box(draw, [90, 155, 1830, 800], 20, fill=WHITE, outline=BORDER, width=2)

    bars = [
        ("Full 13-Field Profile Baseline (Hypothetical)", 491, "491 B", "Baseline (0% reduction)", SLATE, 0.5),
        ("Scenario A · Local Age & Residency Eligibility", 0, "0 B", "100.0% UTF-8 reduction", TEAL, 5.5),
        ("Scenario B · Minimized Remote Recommendations", 187, "187 B", "61.9% UTF-8 reduction", TEAL_LIGHT, 10.0),
        ("Scenario C · Hybrid Private Reserve Estimate", 158, "158 B", "67.8% UTF-8 reduction", (15, 118, 110), 15.0),
    ]

    max_w = 960
    for idx, (label, val, byte_str, red_str, col, start_t) in enumerate(bars):
        y = 210 + idx * 140
        p = ease_out((t - start_t) / 1.2)
        draw.text((140, y), label, font=get_font(24, bold=True), fill=TEXT_DARK, anchor="lm")
        # Track background
        draw_rounded_box(draw, [140, y + 25, 140 + max_w, y + 75], 10, fill=BG_LIGHT, outline=BORDER, width=1)
        bw = max(14 if val == 0 else int((val / 491.0) * max_w * p), 14)
        if p > 0.02:
            draw_rounded_box(draw, [140, y + 25, 140 + bw, y + 75], 10, fill=col)
            draw.text((1140, y + 50), byte_str, font=get_font(34, bold=True, mono=True), fill=col, anchor="lm")
            draw.text((1340, y + 50), red_str, font=get_font(24, bold=True), fill=TEXT_DARK, anchor="lm")

    # Qualification banner
    qp = ease_out((t - 19.5) / 1.0)
    if qp > 0.02:
        draw_rounded_box(draw, [90, 840, 1830, 985], 16, fill=CHARCOAL, outline=TEAL, width=2)
        draw.text((140, 888), "Measurement Scope & Qualification", font=get_font(24, bold=True), fill=TEAL_LIGHT, anchor="lm")
        draw.text((140, 936), "UTF-8 byte reduction quantifies minimized computation request-body size vs. a 13-field baseline; it does not claim formal k-anonymity or zero static asset traffic.", font=get_font(21), fill=WHITE, anchor="lm")

    return img

# 5. Closing Card (5.54s)
def render_closing(t, dur):
    img = Image.new("RGB", (W, H), CHARCOAL)
    draw = ImageDraw.Draw(img)
    fade = ease_out(t / 0.8)

    def c(rgb):
        return tuple(int(CHARCOAL[i] + (rgb[i] - CHARCOAL[i]) * fade) for i in range(3))

    draw.rectangle([W // 2 - 70, 320, W // 2 + 70, 326], fill=c(TEAL_LIGHT))
    draw.text((W // 2, 400), "DATASHADOW WEB", font=get_font(76, bold=True), fill=c(WHITE), anchor="mm")
    draw.text((W // 2, 485), "Process Locally.  Share Minimally.  Make Privacy Visible.", font=get_font(34, bold=False), fill=c(TEAL_LIGHT), anchor="mm")
    draw_rounded_box(draw, [W // 2 - 440, 575, W // 2 + 440, 695], 14, fill=c((24, 34, 46)), outline=c(TEAL), width=2)
    draw.text((W // 2, 615), "Sharanagouda B  •  Project ID: SNH-WD-03", font=get_font(26, bold=True), fill=c(WHITE), anchor="mm")
    draw.text((W // 2, 658), "Web Development Track  •  SpectoV SNH'26", font=get_font(23), fill=c(SLATE), anchor="mm")
    return img

def render_thumbnail():
    img = Image.new("RGB", (W, H), CHARCOAL)
    draw = ImageDraw.Draw(img)
    draw.rectangle([90, 120, 230, 128], fill=TEAL_LIGHT)
    draw.text((90, 210), "DATASHADOW WEB", font=get_font(86, bold=True), fill=WHITE, anchor="lm")
    draw.text((90, 300), "Zero-Trust Personal Data Architecture", font=get_font(42), fill=TEAL_LIGHT, anchor="lm")
    draw.text((90, 370), "Process Locally. Share Minimally. Make Privacy Visible.", font=get_font(28), fill=SLATE, anchor="lm")

    cards = [
        ("0 B", "Local Computation", "100% Reduction"),
        ("187 B", "Minimized Remote", "61.9% Reduction"),
        ("158 B", "Hybrid Estimate", "67.8% Reduction"),
    ]
    for i, (big, title, sub) in enumerate(cards):
        x0 = 90 + i * 590
        draw_rounded_box(draw, [x0, 470, x0 + 540, 740], 18, fill=(24, 34, 46), outline=TEAL, width=3)
        draw.text((x0 + 45, 550), big, font=get_font(72, bold=True, mono=True), fill=TEAL_LIGHT, anchor="lm")
        draw.text((x0 + 45, 635), title, font=get_font(28, bold=True), fill=WHITE, anchor="lm")
        draw.text((x0 + 45, 680), sub, font=get_font(22), fill=SLATE, anchor="lm")

    draw_rounded_box(draw, [90, 820, 1830, 940], 14, fill=(20, 29, 38), outline=BORDER, width=1)
    draw.text((130, 880), "SpectoV SNH'26  •  Web Development Track  •  Project ID: SNH-WD-03  •  Sharanagouda B", font=get_font(26, bold=True), fill=WHITE, anchor="lm")
    out = os.path.join(ROOT, "DataShadow_Video_Thumbnail.png")
    img.save(out)
    print("Saved thumbnail:", out)

if __name__ == "__main__":
    render_thumbnail()
    stream_video(os.path.join(MOTION_DIR, "diag_01_opening.mp4"), 3.50, render_opening)
    stream_video(os.path.join(MOTION_DIR, "diag_02_problem.mp4"), 27.96, render_problem)
    stream_video(os.path.join(MOTION_DIR, "diag_03_architecture.mp4"), 22.06, render_architecture)
    stream_video(os.path.join(MOTION_DIR, "diag_04_metrics.mp4"), 26.02, render_metrics)
    stream_video(os.path.join(MOTION_DIR, "diag_05_closing.mp4"), 5.54, render_closing)
    print("ALL DIAGRAMS RENDERED!")
