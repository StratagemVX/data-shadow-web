import json

with open("DataShadow_Video_Project/audio/original_transcript.json", encoding="utf-8") as f:
    d = json.load(f)

segs = d["segments"]
print("Total duration:", d["duration"])
total_speech = sum(s["end"] - s["start"] for s in segs)
print("Sum of segment spans:", round(total_speech, 2))

gap_sum = 0.0
prev_end = 0.0
for s in segs:
    g = s["start"] - prev_end
    if g > 0.35:
        print(f"  gap {prev_end:6.2f} -> {s['start']:6.2f} ({g:.2f}s) | seg {s['id']:2d}: {s['text'][:55]}")
        gap_sum += max(0.0, g - 0.25)
    prev_end = s["end"]

tail = d["duration"] - prev_end
print(f"  tail {prev_end:6.2f} -> {d['duration']:6.2f} ({tail:.2f}s)")
print("Recoverable inter-segment silence (leaving 0.25s):", round(gap_sum + max(0.0, tail - 0.2), 2))
print("\n--- ALL 71 SEGMENTS ---")
for s in segs:
    dur = s["end"] - s["start"]
    print(f"{s['id']:2d} [{s['start']:6.2f} - {s['end']:6.2f}] ({dur:5.2f}s): {s['text']}")
