# DataShadow Web — Final Video Verification Report

**Final Video:** `DataShadow_Web_Demo_Video_Final.mp4` (`44,091,346` bytes)  
**Final Narration:** `DataShadow_Final_Original_Voice.wav`  
**Project:** DataShadow Web: Zero-Trust Personal Data Architecture (`SNH-WD-03`)  
**Participant:** Sharanagouda B | **Track:** Web Development (SpectoV SNH'26)

---

## 1. Technical Stream Verification (FFmpeg Inspection)

| Property | Required | Verified Output | Status |
|---|---|---|---|
| Duration | `<= 05:00` (`04:50–05:00` preferred) | `00:04:52.00` (`292.00 s`, `8,760` frames) | **PASS** |
| Resolution | `1920 × 1080` (`16:9`) | `1920 × 1080` (`yuv420p`, progressive) | **PASS** |
| Frame Rate | `30 FPS` | `30 fps` (`30 tbr`) | **PASS** |
| Video Codec | `H.264` | `h264 (High)`, `avc1`, `1016.8 kb/s`, `+faststart` | **PASS** |
| Audio Codec | `AAC` | `aac (LC)`, `182 kb/s` | **PASS** |
| Audio Sample Rate | `48 kHz` | `48,000 Hz`, stereo | **PASS** |
| Audio Loudness | `~ -16 LUFS`, `< -1 dBTP` | `-16.67 LUFS`, `-1.93 dBFS` peak | **PASS** |

---

## 2. First Review — Audio & Synchronization QA

- **Original Voice Preserved:** `100%` of spoken narration comes from Sharanagouda B's original `Audio .mp4` recording at `1.00×` natural speed and pitch. Zero synthetic voice generation or voice cloning used.
- **Natural Transitions:** Long silent gaps (`>0.38 s`) tightened to `0.16–0.28 s` with `20 ms` cosine fade-in/out; zero clicks, pops, or mid-sentence truncations.
- **Noise & Clarity:** Gentle `75 Hz` high-pass filter, `noisereduce` (`prop_decrease=0.58`), `+1.5 dB` @ `3.2 kHz` presence EQ, and `2.0:1` soft-knee compression produce clear, natural speech without metallic artifacts.
- **Subtitle Synchronization:** `58` subtitle cues in `DataShadow_Subtitles.srt` and `DataShadow_Subtitles.vtt` match the edited narration timeline (`+3.50 s` opening offset) with accurate technical terminology (`TypeScript`, `Vite`, `Zod`, `scrypt`, `P0–P4`).

---

## 3. Second Review — Technical & Visual Quality QA

- **Live Website Footage:** Recorded directly from `http://127.0.0.1:5173/` across `/`, `/lab`, `/architecture`, `/classifications`, `/policies`, `/offline`, `/security`, and `/docs`.
- **Verified Privacy Lab Metrics:**
  - Hypothetical 13-field full-profile baseline: `491 B` UTF-8
  - Scenario A (Local Eligibility): `0 B` (`100.0%` UTF-8 reduction)
  - Scenario B (Minimized Remote Recommendations): `187 B` (`61.9%` UTF-8 reduction)
  - Scenario C (Hybrid Reserve Estimate): `158 B` (`67.8%` UTF-8 reduction)
  - Policy Guard (Blocked Raw Profile Sync): `BLOCKED` at `0 B`
- **Honest Qualifications:** Explicitly distinguishes request-body UTF-8 minimization from formal *k*-anonymity and total static-asset traffic, and separates verified controls from planned audits on `/security`.
- **Visual Frame Inspection:** Inspected extracted frames across the timeline (`frame_002s.png` through `frame_289s.png`). Caught and fixed an initial low-opacity subtitle box (`BackColour`) by re-rendering with an opaque dark charcoal pill (`#101820` @ `14px`) for crisp legibility without obstructing UI controls.

---

## 4. Complete Deliverables Checklist

1. `DataShadow_Web_Demo_Video_Final.mp4` (`44.09 MB`, `04:52.00`)
2. `DataShadow_Final_Original_Voice.wav` (`48 kHz` stereo, `282.960 s`)
3. `DataShadow_Original_Audio_Transcript.md` (71 timestamped original segments)
4. `DataShadow_Final_Edited_Transcript.md` (58 retained segments with video & narration timestamps)
5. `DataShadow_Audio_Edit_Report.md` (complete edit & loudness report)
6. `DataShadow_Audio_Visual_Synchronization.md` (full audio-to-visual sync matrix)
7. `DataShadow_Subtitles.srt`
8. `DataShadow_Subtitles.vtt`
9. `DataShadow_Video_Thumbnail.png` (`1920×1080`)
10. `DataShadow_Video_Project/` (scripts, backup audio, recordings, motion diagrams, QA frames)
11. `VIDEO_VERIFICATION_REPORT.md`
12. `MEDIA_ATTRIBUTIONS.md`
