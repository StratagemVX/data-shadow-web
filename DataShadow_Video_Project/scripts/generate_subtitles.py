import json
import os

ROOT = os.getcwd()
TIMELINE_JSON = os.path.join(ROOT, "DataShadow_Video_Project", "audio", "edited_timeline.json")
SRT_PATH = os.path.join(ROOT, "DataShadow_Subtitles.srt")
VTT_PATH = os.path.join(ROOT, "DataShadow_Subtitles.vtt")
OFFSET = 3.50  # Opening title duration

# Clean technical corrections for subtitles (matching exact spoken meaning & terms)
TEXT_FIXES = {
    0: "Hello everyone, I am Sharanagouda B, and today I am presenting my project DataShadow Web,",
    1: "Zero-Trust Personal Data Architecture, developed under the Web Development track.",
    12: "DataShadow asks a simple question: does the server really need this data at all?",
    13: "Proposed solution: DataShadow reverses the usual way websites work.",
    19: "The frontend uses React, TypeScript, and Vite.",
    28: "The home page explains the trust boundary right away.",
    29: "You can inspect classification rules, adjust privacy policies, and open the Privacy Lab.",
    30: "In Privacy Lab, you can see what stays on your device and what crosses the network.",
    47: "Here private income and savings stay on your device.",
    48: "The server only receives a 158-byte request for public regional numbers.",
    49: "Then browser-side reconstruction combines both parts locally to compute your savings target.",
    57: "We do not trust a request just because it comes from our own frontend.",
    58: "The backend checks every request with Zod, hashes optional passwords with scrypt, and blocks private caching.",
    59: "Automated tests verify that raw personal fields never leak in compute requests.",
    60: "On our security page, we clearly separate verified controls from planned audits without claiming perfect security.",
    62: "A full 13-field profile is 491 bytes in UTF-8.",
    67: "Because our privacy, policy, and computation engines are built as reusable TypeScript packages, teams can integrate them into other web apps.",
    68: "In future, this architecture can support educational portals, finance tools, healthcare forms, and SaaS platforms through a developer SDK.",
    69: "DataShadow shifts the question from how to protect collected data to why we collect it in the first place.",
}

def fmt_srt(sec):
    ms = int(round(sec * 1000))
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"

def fmt_vtt(sec):
    return fmt_srt(sec).replace(",", ".")

with open(TIMELINE_JSON, encoding="utf-8") as f:
    data = json.load(f)

srt_lines = []
vtt_lines = ["WEBVTT", ""]

for idx, seg in enumerate(data["segments"], start=1):
    t0 = seg["new_start"] + OFFSET
    t1 = seg["new_end"] + OFFSET
    txt = TEXT_FIXES.get(seg["orig_id"], seg["text"])
    srt_lines.append(f"{idx}\n{fmt_srt(t0)} --> {fmt_srt(t1)}\n{txt}\n")
    vtt_lines.append(f"{idx}\n{fmt_vtt(t0)} --> {fmt_vtt(t1)}\n{txt}\n")

with open(SRT_PATH, "w", encoding="utf-8") as f:
    f.write("\n".join(srt_lines))

with open(VTT_PATH, "w", encoding="utf-8") as f:
    f.write("\n".join(vtt_lines))

print(f"Generated {len(data['segments'])} subtitle cues -> {SRT_PATH} & {VTT_PATH}")
