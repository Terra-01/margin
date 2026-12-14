# Places the six cut lines against the picture (v3), each so its anchor word lands on the beat where the picture shows
# what it names, and writes ../public/sound/voice/voice.json: each line's start and end (s), and the read's loudness
# 30 times a second (for captions later); also voice-track.wav, the lines placed on one track, for measuring.
#   python3 place.py
import json, math, struct, subprocess
D = "../public/sound/voice"
BEAT = 60 / 112
TOTAL = 82 * BEAT
# where each line's anchor lands (beats on the v3 picture; src/film.tsx): 110 lands (open, beat 9); the summary lead
# starts typing (point 01 lands on 14, +3); the answer's lead lands (02 on 28, +5); the highlight reaches "17 billion"
# (03 on 42, +6); "I couldn't find this in your documents." lands (04 on 56, +3.5); the close's line half a beat in (68.5)
ANCHOR_BEAT = [9, 17, 33, 48, 59.5, 68.5]
rows = json.load(open(f"{D}/lines.json"))
AT = [round(b * BEAT - (r["anchorAt"] or 0), 3) for b, r in zip(ANCHOR_BEAT, rows)]
ins = sum([["-i", f"{D}/{r['file']}"] for r in rows], [])
mix = "".join(f"[{i}:a]adelay={int(round(at * 1000))}|{int(round(at * 1000))}[d{i}];" for i, at in enumerate(AT))
mix += "".join(f"[d{i}]" for i in range(len(AT))) + f"amix=inputs={len(AT)}:normalize=0,apad,atrim=0:{TOTAL:.4f}[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", mix, "-map", "[o]", "-ac", "1", "-ar", "48000", f"{D}/voice-track.wav"], check=True)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{D}/voice-track.wav", "-ac", "1", "-ar", "12000", "-f", "s16le", "-"], capture_output=True).stdout
x = struct.unpack(f"<{len(raw) // 2}h", raw)
hop = 400  # 30 a second
lv = [math.sqrt(sum(v * v for v in x[i:i + hop]) / hop) for i in range(0, len(x) - hop + 1, hop)]
top = sorted(lv)[int(len(lv) * 0.97)] or 1
level = [round(min(1, v / top), 3) for v in lv]
lines = [{"text": r["text"], "file": r["file"], "at": at, "end": round(at + r["len"], 3), "anchor": r["anchor"],
          "anchorAt": round(at + r["anchorAt"], 3) if r["anchorAt"] is not None else None, "anchorBeat": b}
         for at, r, b in zip(AT, rows, ANCHOR_BEAT)]
for a, b in zip(lines, lines[1:]):
    assert a["end"] <= b["at"], (a, b)
json.dump({"fps": 30, "total": round(TOTAL, 3), "lines": lines, "level": level}, open(f"{D}/voice.json", "w"), indent=1)
for l in lines:
    print(f'{l["at"]:6.2f}-{l["end"]:6.2f}  anchor {l["anchor"]!r} at {l["anchorAt"]} (beat {l["anchorBeat"]} = {l["anchorBeat"] * BEAT:.3f} s)  {l["text"]}')
