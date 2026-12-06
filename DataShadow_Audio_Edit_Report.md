# DataShadow Web — Audio Editing Verification Report

**Participant:** Sharanagouda B  
**Project:** DataShadow Web: Zero-Trust Personal Data Architecture (`SNH-WD-03`)  
**Source Audio:** `Audio .mp4` (`media_1796478693923_be36fd65.mp4`)  
**Backup Audio:** `DataShadow_Video_Project/audio/original_backup.wav` (48,000 Hz Stereo, 16-bit PCM)  
**Final Enhanced Narration:** `DataShadow_Final_Original_Voice.wav` (48,000 Hz Stereo, 16-bit PCM)

---

## 1. Duration & Loudness Summary

| Metric | Value | Notes |
|---|---:|---|
| Original Audio Duration | `380.139 s` (`06:20.14`) | Unmodified source backup preserved |
| Final Narration Duration | `282.960 s` (`04:42.96`) | Pure edited original voice |
| Total Audio Removed | `97.179 s` (`01:37.18`) | Silence + transitions + repetitions |
| Speech Tempo Adjustment | `1.00x` (None) | Original pitch & speaking cadence preserved |
| Opening Title Duration | `3.500 s` | `00:00.00 – 00:03.50` |
| Closing Card Duration | `5.540 s` | `04:46.46 – 04:52.00` |
| **Final Video Duration** | **`292.000 s` (`04:52.00`)** | Strictly within `04:50–05:00` target |
| Integrated Loudness | `-16.67 LUFS` | Target: approx. `-16 LUFS` |
| True Peak Level | `-1.93 dBFS` | Target: below `-1 dBTP` |

---

## 2. Breakdown of Removed Material (`97.179 s`)

- **Inter-segment & internal silences:** ~`48.84 s` (long gaps > `0.38 s` tightened to natural `0.16 s – 0.28 s` breaths/pauses with `20 ms` cosine fades).
- **Pure transitional phrases (`9.76 s`):**
  - `#6` (`35.08 – 38.90`, `3.82 s`): *"Let's understand the problem and how DataShadow solves it."*
  - `#18` (`99.24 – 101.52`, `2.28 s`): *"Let us look at how the system is built."*
  - `#27` (`143.80 – 145.72`, `1.92 s`): *"Now let us look at the live website."*
  - `#61` (`311.26 – 313.78`, `2.52 s`): *"Let us look at measured results."*
- **Redundant summaries & repeated statements (`38.58 s`):**
  - `#2–#5` (`13.02 – 34.60`, `20.78 s`): High-level intro summary immediately restated in concrete detail in `#7–#17`.
  - `#40` (`201.46 – 205.24`, `3.78 s`): *"Instead of sending all the information, we send only what is needed."* (Repeats `#17`; `#41` immediately details stripped fields).
  - `#46` (`229.34 – 235.08`, `5.74 s`): *"Part of the calculation stays in the browser and part uses public server values."* (Immediately detailed in `#47–#49`).
  - `#50` (`253.22 – 255.14`, `1.92 s`): *"The server never sees your income."* (Repeats `#47`).
  - `#55` (`274.22 – 278.02`, `3.80 s`): *"Your privacy rules still hold even offline."* (Repeats `#52–#54`).
  - `#56` (`278.84 – 281.84`, `3.00 s`): *"DataShadow follows a zero-trust design."* (Repeats `#1`; `#57` immediately explains it).

---

## 3. Audio Processing Chain (Reproducible)

Executed via `DataShadow_Video_Project/scripts/edit_enhance_audio.py`:
1. **75 Hz 4th-order Butterworth high-pass filter** (`sosfiltfilt`) to remove low-frequency hum/rumble.
2. **Gentle stationary noise reduction** (`noisereduce`, `prop_decrease=0.58`, profiled from silent gap `39.1–41.2 s`) to preserve natural vocal timbre without metallic artifacts.
3. **Gentle presence EQ** (`+1.5 dB` peaking filter at `3.2 kHz`, `Q=0.9`) for speech clarity.
4. **Light soft-knee compression** (`-18 dBFS` threshold, `2.0:1` ratio).
5. **20 ms cosine fade-in/out** on all segment boundaries and `15 ms` fades on internal pause trims.
6. **ITU-R BS.1770 loudness normalization** (`pyloudnorm`) to `-16.67 LUFS` with soft peak limiting (`-1.93 dBFS`).

---

## 4. Essential Technical Content Retained

All core technical explanations, qualifications, and demonstrations were preserved in full:
- Personal & project introduction (`#0–#1`)
- Concrete age-check over-collection problem & breach risk (`#7–#12`)
- Browser-first solution & 3-way policy routing (`#13–#17`)
- Frontend stack (React, TypeScript, Vite), P0–P4 classification, default `P3`, Web Workers, Fastify + Zod, PostgreSQL/PGlite, browser reconstruction (`#19–#26`)
- Live website & Privacy Lab walkthrough (`#28–#31`)
- Scenario A: Local age eligibility (`0 B` network evidence) (`#32–#37`)
- Scenario B: Minimized remote recommendations (`187 B`) (`#38–#44`)
- Scenario C: Hybrid computation & browser-side reconstruction (`158 B`) (`#45–#49`)
- Offline resilience & `0 B` blocked raw profile export (`#51–#54`)
- Zero-trust security controls (Zod, scrypt, no private caching, automated privacy tests, verified vs. planned controls) (`#57–#60`)
- Verified UTF-8 payload measurements (`491 B`, `0 B / 100%`, `187 B / 61.9%`, `158 B / 67.8%`) and anonymity qualification (`#62–#66`)
- Reusable TypeScript packages, future SDK scope, and closing thesis (`#67–#70`)
