import json
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = Path(r"C:\Users\cheth\Downloads\Sharana's Project")
PROJ = ROOT / "DataShadow_Video_Project"
MOTION_DIR = PROJ / "motion"
MOTION_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

TIMING = json.loads((PROJ / "scenes_timing.json").read_text(encoding="utf-8-sig"))
DURATIONS = {item["id"]: float(item["durationSec"]) for item in TIMING}

# Palette
C_NAVY = (16, 24, 32)
C_DARK_CARD = (21, 28, 36)
C_DARK_BORDER = (40, 53, 68)
C_BG = (247, 248, 250)
C_WHITE = (255, 255, 255)
C_RAISED = (241, 244, 247)
C_BORDER = (221, 227, 233)
C_TEXT = (23, 33, 43)
C_SEC = (71, 85, 105)
C_MUTED = (100, 116, 139)
C_TEAL = (8, 127, 117)
C_TEAL_BG = (231, 244, 242)
C_TEAL_BRIGHT = (94, 234, 212)
C_NAVY_TXT = (238, 242, 246)
C_NAVY_SUB = (169, 182, 197)
C_AMBER = (154, 99, 15)
C_AMBER_BG = (254, 247, 230)
C_RED = (180, 35, 24)


def load_font(size, bold=False, mono=False):
    candidates = []
    if mono:
        candidates = ["C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/cour.ttf"]
    elif bold:
        candidates = ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
    else:
        candidates = ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F_HERO = load_font(76, bold=True)
F_TITLE = load_font(46, bold=True)
F_SUB = load_font(30, bold=False)
F_H2 = load_font(28, bold=True)
F_BODY = load_font(22, bold=False)
F_SMALL = load_font(18, bold=False)
F_MONO = load_font(18, bold=True, mono=True)


def draw_rounded(draw, xy, radius, fill, outline=None, width=2):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def wrap_text(draw, text, font, max_w):
    words = text.split()
    lines, cur = [], []
    for w in words:
        test = " ".join(cur + [w])
        if draw.textlength(test, font=font) <= max_w:
            cur.append(w)
        else:
            if cur:
                lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def draw_wrapped(draw, x, y, text, font, fill, max_w, line_gap=8):
    lines = wrap_text(draw, text, font, max_w)
    for ln in lines:
        draw.text((x, y), ln, font=font, fill=fill)
        y += font.size + line_gap
    return y


def make_header(draw, eyebrow, title):
    draw.rectangle([0, 0, 1920, 10], fill=C_TEAL)
    draw.text((90, 48), eyebrow, font=F_MONO, fill=C_TEAL)
    draw.text((90, 86), title, font=F_TITLE, fill=C_TEXT)
    draw.rectangle([90, 158, 1830, 160], fill=C_BORDER)


def render_clip_from_png(png_path, mp4_path, dur):
    # Subtle smooth fade-in and exact 1920x1080 30fps H.264 clip
    cmd = [
        FFMPEG, "-y", "-loop", "1", "-i", str(png_path),
        "-t", f"{dur:.3f}",
        "-vf", "fade=t=in:st=0:d=0.35,format=yuv420p",
        "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        str(mp4_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def scene_01():
    img = Image.new("RGB", (1920, 1080), C_NAVY)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1920, 10], fill=C_TEAL)
    draw_rounded(d, [90, 110, 620, 162], 8, (22, 38, 46), outline=C_TEAL, width=2)
    d.text((114, 124), "SPECTOV SNH'26 · WEB DEVELOPMENT · SNH-WD-03", font=F_MONO, fill=C_TEAL_BRIGHT)

    d.text((90, 220), "DataShadow Web", font=F_HERO, fill=C_NAVY_TXT)
    d.text((90, 320), "Zero-Trust Personal Data Architecture", font=load_font(38), fill=C_TEAL_BRIGHT)
    d.text((90, 405), "Process privately. Share only what is necessary.", font=F_H2, fill=C_NAVY_SUB)

    draw_rounded(d, [90, 540, 1040, 880], 12, C_DARK_CARD, outline=C_DARK_BORDER, width=2)
    meta = [
        ("Project Title", "DataShadow Web: Zero-Trust Personal Data Architecture"),
        ("Challenge ID", "SNH-WD-03 (Web Development Track)"),
        ("Core Principle", "Browser-first computation with explicit server minimization"),
        ("Participant", "Sharanagouda B (B.E. ECE, Final Year)"),
    ]
    for i, (k, v) in enumerate(meta):
        yy = 578 + i * 74
        d.text((130, yy), k, font=F_MONO, fill=C_TEAL_BRIGHT)
        d.text((380, yy - 2), v, font=F_BODY, fill=C_NAVY_TXT)
        if i < 3:
            d.line([(130, yy + 48), (1000, yy + 48)], fill=C_DARK_BORDER, width=1)

    # Right browser boundary visual
    draw_rounded(d, [1130, 180, 1830, 670], 14, (19, 32, 41), outline=C_TEAL, width=3)
    d.text((1170, 210), "TB-1: USER DEVICE (BROWSER BOUNDARY)", font=F_MONO, fill=C_TEAL_BRIGHT)
    for i, (t, s) in enumerate([
        ("1. Local Field Classifier", "Assigns P0–P4 sensitivity tiers in browser"),
        ("2. Policy & Web Worker", "Executes eligible logic at 0 B egress"),
        ("3. Allowlist Minimizer", "Strips P2–P4 before any network crossing"),
    ]):
        by = 265 + i * 125
        draw_rounded(d, [1170, by, 1790, by + 98], 10, (27, 41, 52), outline=(44, 69, 82), width=2)
        d.text((1198, by + 18), t, font=F_H2, fill=C_NAVY_TXT)
        d.text((1198, by + 56), s, font=F_SMALL, fill=C_NAVY_SUB)

    d.text((1395, 692), "↓  P0 / P1 derived only", font=F_MONO, fill=C_TEAL_BRIGHT)
    draw_rounded(d, [1130, 740, 1830, 910], 14, C_DARK_CARD, outline=C_DARK_BORDER, width=2)
    d.text((1170, 770), "TB-3/4: API SERVER & POSTGRESQL", font=F_MONO, fill=C_NAVY_SUB)
    d.text((1170, 815), "Zod .strict() validation · Zero raw PII tables", font=F_BODY, fill=C_NAVY_TXT)

    png = MOTION_DIR / "scene_01.png"
    img.save(png)
    # Also save thumbnail from Scene 01
    img.save(ROOT / "DataShadow_Video_Thumbnail.png")
    render_clip_from_png(png, MOTION_DIR / "scene_01.mp4", 22.9)


def scene_02():
    img = Image.new("RGB", (1920, 1080), C_BG)
    d = ImageDraw.Draw(img)
    make_header(d, "PROBLEM & REAL-WORLD CONTEXT", "The problem is unnecessary data collection.")

    # Illustrative Conventional Architecture
    draw_rounded(d, [90, 210, 1830, 520], 14, C_AMBER_BG, outline=C_AMBER, width=2)
    d.text((130, 240), "Illustrative Conventional Centralized Architecture (Age Eligibility Check)", font=F_H2, fill=C_AMBER)
    steps_a = [
        ("Complete Profile (13 fields)", "Name, Email, Phone, Exact DOB,\nAddress, Income, Savings, ID"),
        ("Network Crossing", "Transmits full personal profile\neven for simple checks"),
        ("Central Server", "Processes & stores raw PII;\nincreases breach blast radius"),
        ("Result Returned", "Depends on constant\nserver connectivity"),
    ]
    for i, (t, s) in enumerate(steps_a):
        sx = 130 + i * 430
        draw_rounded(d, [sx, 310, sx + 360, 480], 10, C_WHITE, outline=C_BORDER, width=2)
        d.text((sx + 24, 332), t, font=F_BODY, fill=C_TEXT)
        d.text((sx + 24, 380), s, font=F_SMALL, fill=C_SEC)
        if i < 3:
            d.text((sx + 382, 376), "→", font=F_TITLE, fill=C_AMBER)

    # Contrast Panel
    draw_rounded(d, [90, 565, 1830, 960], 14, C_TEAL_BG, outline=C_TEAL, width=3)
    d.text((130, 595), "DataShadow Browser-First Question: Does the server need this data at all?", font=F_H2, fill=C_TEAL)
    steps_b = [
        ("Browser Memory Only", "Full profile stays on-device;\nnever sent for local checks"),
        ("P0–P4 Classifier", "Deterministic local rules;\nunknown fields default to P3"),
        ("Local Worker (0 B)", "Age eligibility runs on-device\nwith 0 B outbound payload"),
        ("Minimized Egress", "Only approved P0/P1 fields\ncross when server is needed"),
    ]
    for i, (t, s) in enumerate(steps_b):
        sx = 130 + i * 430
        draw_rounded(d, [sx, 675, sx + 360, 860], 10, C_WHITE, outline=C_TEAL, width=2)
        d.text((sx + 24, 698), t, font=F_BODY, fill=C_TEAL)
        d.text((sx + 24, 748), s, font=F_SMALL, fill=C_TEXT)
        if i < 3:
            d.text((sx + 382, 744), "→", font=F_TITLE, fill=C_TEAL)

    d.text((130, 900), "Note: Architectural reduction complements transport/storage security and reduces unnecessary server exposure.", font=F_SMALL, fill=C_SEC)
    png = MOTION_DIR / "scene_02.png"
    img.save(png)
    render_clip_from_png(png, MOTION_DIR / "scene_02.mp4", DURATIONS["scene_02"])


def scene_03():
    img = Image.new("RGB", (1920, 1080), C_BG)
    d = ImageDraw.Draw(img)
    make_header(d, "INTRODUCING THE SOLUTION", "Classify. Decide. Minimize. Compute. Reconstruct.")

    stages = [
        ("1. Classify", "Browser assigns P0–P4 tiers.\nUnknown inputs default to P3.", C_TEAL_BG, C_TEAL),
        ("2. Decide", "Policy engine selects Local,\nRemote, Hybrid, or Blocked.", C_WHITE, C_BORDER),
        ("3. Minimize", "Allowlist strips P2–P4 before\nany outbound API request.", C_AMBER_BG, C_AMBER),
        ("4. Compute", "Web Worker runs local logic;\nFastify handles P0/P1 queries.", C_WHITE, C_BORDER),
        ("5. Reconstruct", "Browser merges server output\nwith local personal context.", C_TEAL_BG, C_TEAL),
    ]
    for i, (st, sb, bg, brd) in enumerate(stages):
        sx = 90 + i * 355
        draw_rounded(d, [sx, 260, sx + 320, 620], 14, bg, outline=brd, width=3)
        d.text((sx + 28, 300), st, font=F_H2, fill=C_TEXT)
        draw_wrapped(d, sx + 28, 370, sb, F_BODY, C_SEC, 264, 10)
        if i < 4:
            d.text((sx + 328, 415), "→", font=F_TITLE, fill=C_TEAL)

    draw_rounded(d, [90, 690, 1830, 940], 14, C_WHITE, outline=C_BORDER, width=2)
    d.text((130, 725), "Core Architectural Guarantee", font=F_H2, fill=C_TEXT)
    draw_wrapped(
        d, 130, 780,
        "Raw personal identifiers (name, email, phone, street address, exact DOB, private finances, and credentials) remain inside browser memory. Server endpoints accept only explicit P0/P1 allowlisted representations validated by Zod .strict().",
        F_BODY, C_SEC, 1660, 10,
    )
    png = MOTION_DIR / "scene_03.png"
    img.save(png)
    render_clip_from_png(png, MOTION_DIR / "scene_03.mp4", DURATIONS["scene_03"])


def scene_04():
    img = Image.new("RGB", (1920, 1080), C_BG)
    d = ImageDraw.Draw(img)
    make_header(d, "TECHNICAL ARCHITECTURE", "Four Explicit Trust Boundaries (TB-1 through TB-4/5)")

    # TB-1 Browser Boundary
    draw_rounded(d, [90, 200, 1830, 560], 14, C_WHITE, outline=C_TEAL, width=3)
    d.text((125, 222), "TB-1: USER DEVICE (BROWSER BOUNDARY) — React 19 · TypeScript · Vite · Web Workers · Service Worker", font=F_MONO, fill=C_TEAL)
    b_boxes = [
        ("P0–P4 Classifier", "Deterministic field rules\n(unknown -> P3)"),
        ("Operation Registry", "5 operations: local,\nremote, hybrid, blocked"),
        ("Policy Engine", "Evaluates sensitivity,\nconsent & connectivity"),
        ("Web Worker", "Runs local calculations\nat 0 B outbound egress"),
        ("Browser Reconstruction", "Merges server response\nwith local context"),
    ]
    for i, (bt, bs) in enumerate(b_boxes):
        bx = 125 + i * 340
        draw_rounded(d, [bx, 285, bx + 310, 520], 10, C_TEAL_BG if i in (0, 3, 4) else C_RAISED, outline=C_TEAL if i in (0, 3, 4) else C_BORDER, width=2)
        d.text((bx + 20, 315), bt, font=F_BODY, fill=C_TEXT)
        d.text((bx + 20, 368), bs, font=F_SMALL, fill=C_SEC)

    # TB-2 Network Crossing
    draw_rounded(d, [90, 595, 1830, 675], 10, C_AMBER_BG, outline=C_AMBER, width=2)
    d.text((125, 622), "TB-2: NETWORK BOUNDARY — Allowlist-minimized P0/P1 JSON only · HTTPS in production (local HTTP in dev) · Explicit CORS & Rate Limit", font=F_MONO, fill=C_AMBER)

    # TB-3 & TB-4/5
    draw_rounded(d, [90, 710, 940, 975], 14, C_WHITE, outline=C_BORDER, width=2)
    d.text((125, 735), "TB-3: BACKEND API (Node.js 22 + Fastify 5)", font=F_MONO, fill=C_TEXT)
    draw_wrapped(d, 125, 782, "Zod .strict() schemas reject unknown or unminimized fields (HTTP 400). Purpose-limited compute handlers, scrypt (N=32768) + HMAC-SHA-256 sessions, and timing-safe X-CSRF-Token.", F_BODY, C_SEC, 780, 8)

    draw_rounded(d, [980, 710, 1830, 975], 14, C_WHITE, outline=C_BORDER, width=2)
    d.text((1015, 735), "TB-4/5: POSTGRESQL STORAGE (PGlite verified locally)", font=F_MONO, fill=C_TEXT)
    draw_wrapped(d, 1015, 782, "Stores policies, operation definitions, public resource catalog, regional coefficients, and sanitized execution metadata (byte counts + latency). No raw_personal_profiles table exists.", F_BODY, C_SEC, 780, 8)

    png = MOTION_DIR / "scene_04.png"
    img.save(png)
    render_clip_from_png(png, MOTION_DIR / "scene_04.mp4", DURATIONS["scene_04"])


def scene_11():
    img = Image.new("RGB", (1920, 1080), C_BG)
    d = ImageDraw.Draw(img)
    make_header(d, "MEASURABLE IMPACT", "Verified UTF-8 Computation Payload Reduction")

    draw_rounded(d, [90, 200, 1830, 840], 14, C_WHITE, outline=C_BORDER, width=2)
    d.text((130, 232), "Measured Computation Request-Body Size vs. Hypothetical 491 B Full-Profile Baseline", font=F_H2, fill=C_TEXT)
    d.text((130, 278), "Quantifies reduced UTF-8 computation payload size in synthetic Scenario A–C runs (not formal anonymity or total static asset traffic).", font=F_SMALL, fill=C_SEC)

    bars = [
        ("Hypothetical Full Profile (13 fields, not sent)", 491, "100% baseline", C_MUTED),
        ("Scenario B · Minimized Remote Recommendations", 187, "61.9% reduction", C_AMBER),
        ("Scenario C · Hybrid Reserve Benchmark Estimate", 158, "67.8% reduction", C_TEAL),
        ("Scenario A · Local Eligibility (Web Worker)", 0, "100.0% reduction", C_TEAL),
    ]
    max_w = 1580
    for i, (lbl, val, pct, col) in enumerate(bars):
        by = 350 + i * 115
        d.text((130, by), lbl, font=F_BODY, fill=C_TEXT)
        val_str = f"{val} B  ·  {pct}"
        tw = d.textlength(val_str, font=F_MONO)
        d.text((1710 - tw, by + 4), val_str, font=F_MONO, fill=col)
        draw_rounded(d, [130, by + 42, 130 + max_w, by + 84], 8, C_RAISED, outline=C_BORDER, width=1)
        fw = max(16, int((val / 491.0) * max_w)) if val > 0 else 16
        draw_rounded(d, [130, by + 42, 130 + fw, by + 84], 8, col, outline=None)

    draw_rounded(d, [90, 875, 1830, 995], 12, C_TEAL_BG, outline=C_TEAL, width=2)
    d.text((130, 915), "All measurements verified via Playwright network interception and Vitest privacy-boundary suites (0 prohibited P2–P4 fields transmitted).", font=F_BODY, fill=C_TEXT)

    png = MOTION_DIR / "scene_11.png"
    img.save(png)
    render_clip_from_png(png, MOTION_DIR / "scene_11.mp4", DURATIONS["scene_11"])


def scene_12():
    img = Image.new("RGB", (1920, 1080), C_BG)
    d = ImageDraw.Draw(img)
    make_header(d, "SCALABILITY & REAL-WORLD APPLICATIONS", "Modular TypeScript Workspace Packages")

    pkgs = [
        ("@datashadow/privacy-engine", "Deterministic P0–P4 classifier, UTF-8 byte counter, and allowlist minimizer."),
        ("@datashadow/policy-engine", "Rule evaluator for sensitivity caps, user consent, and offline deferral."),
        ("@datashadow/computation-engine", "Operation registry, local Web Worker execution, and browser reconstruction."),
        ("@datashadow/contracts", "Shared Zod .strict() request/response schemas and TypeScript contracts."),
    ]
    for i, (pt, ps) in enumerate(pkgs):
        px = 90 + (i % 2) * 885
        py = 210 + (i // 2) * 195
        draw_rounded(d, [px, py, px + 855, py + 170], 12, C_WHITE, outline=C_BORDER, width=2)
        d.rectangle([px, py, px + 10, py + 170], fill=C_TEAL)
        d.text((px + 34, py + 28), pt, font=F_MONO, fill=C_TEAL)
        draw_wrapped(d, px + 34, py + 74, ps, F_BODY, C_SEC, 790, 8)

    draw_rounded(d, [90, 620, 1830, 960], 14, C_WHITE, outline=C_BORDER, width=2)
    d.text((130, 650), "Future Integration Domains (Planned Roadmap — Not Yet Deployed Commercially)", font=F_H2, fill=C_TEXT)
    domains = [
        ("Education", "Local student eligibility checks without centralizing full identity records."),
        ("Financial Software", "On-device budgeting & reserve projections using public benchmark coefficients."),
        ("Healthcare Intake", "Pre-screening workflows that strip direct identifiers before catalog lookups."),
        ("Enterprise SaaS", "Configurable privacy-policy SDK and auditable Privacy Receipts for forms."),
    ]
    for i, (dt, ds) in enumerate(domains):
        dx = 130 + i * 425
        draw_rounded(d, [dx, 715, dx + 395, 920], 10, C_RAISED, outline=C_BORDER, width=1)
        d.text((dx + 22, 740), dt, font=F_BODY, fill=C_TEAL)
        draw_wrapped(d, dx + 22, 788, ds, F_SMALL, C_SEC, 350, 6)

    png = MOTION_DIR / "scene_12.png"
    img.save(png)
    render_clip_from_png(png, MOTION_DIR / "scene_12.mp4", DURATIONS["scene_12"])


def scene_13():
    img = Image.new("RGB", (1920, 1080), C_NAVY)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1920, 10], fill=C_TEAL)

    draw_rounded(d, [640, 160, 1280, 212], 8, (22, 38, 46), outline=C_TEAL, width=2)
    d.text((710, 174), "SPECTOV SNH'26 · PROJECT SNH-WD-03", font=F_MONO, fill=C_TEAL_BRIGHT)

    d.text((620, 280), "DataShadow Web", font=F_HERO, fill=C_NAVY_TXT)
    d.text((735, 390), "Privacy made visible.", font=load_font(42), fill=C_TEAL_BRIGHT)
    d.text((635, 470), "Process locally. Share minimally. Verify the result.", font=F_H2, fill=C_NAVY_SUB)

    draw_rounded(d, [380, 600, 1540, 840], 12, C_DARK_CARD, outline=C_DARK_BORDER, width=2)
    d.text((430, 645), "Source Repository", font=F_MONO, fill=C_TEAL_BRIGHT)
    d.text((740, 642), "https://github.com/StratagemVX/data-shadow-web", font=F_BODY, fill=C_NAVY_TXT)
    d.line([(430, 712), (1490, 712)], fill=C_DARK_BORDER, width=1)
    d.text((430, 745), "Live Demo", font=F_MONO, fill=C_TEAL_BRIGHT)
    d.text((740, 742), "http://127.0.0.1:5173/lab  (Synthetic demonstration data only)", font=F_BODY, fill=C_NAVY_TXT)

    d.text((875, 920), "Thank you.", font=F_H2, fill=C_NAVY_TXT)

    png = MOTION_DIR / "scene_13.png"
    img.save(png)
    render_clip_from_png(png, MOTION_DIR / "scene_13.mp4", DURATIONS["scene_13"])


if __name__ == "__main__":
    scene_01()
    scene_02()
    scene_03()
    scene_04()
    scene_11()
    scene_12()
    scene_13()
    print("Rendered all 7 motion-graphic scenes and thumbnail.")
