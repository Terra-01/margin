# Cuts voice 2 into the film's six lines, as film 4's voice/cut.py did (read only, adapted): each line from 0.04 s
# before its first sound to 0.12 s after its last; inside a line, pauses longer than 0.2 s are cut to 0.2 s; the take
# brought to −16 LUFS and limited; 48 kHz mono.  python3 cut.py -> ../public/sound/voice/line-N.wav and lines.json
# The take's runs of speech (silencedetect −45 dB, 0.12 s) group into the six lines by the script. Each line's anchor
# word is found in the take from whisper.cpp's word times (base.en, run locally) checked against the finer pauses
# (silencedetect −32 dB, 0.04 s), and mapped through the cut, so the picture can be put under it.
import json, re, subprocess, os
TAKE = "../public/sound/takes/voice-2.mp3"
OUT = "../public/sound/voice"
PAUSE = 0.2
os.makedirs(OUT, exist_ok=True)
LINES = [  # text, its runs (indexes into the take's runs of speech), the anchor word and where it starts in the take
    ("Three government reports on AI and water. A hundred and ten pages.", (0, 1), "pages", 4.70),
    ("It reads every page, and writes you the short version.", (2, 2), "short", 7.89),
    ("Ask in your own words. The answer comes from the reports, nothing else.", (3, 5), "The answer", 11.12),
    ("Every answer shows the page, with the exact words marked.", (6, 7), "marked", 17.28),
    ("And when the reports don't say, it tells you, instead of guessing.", (8, 10), "instead", 20.76),
    ("That's four. What will you ask first?", (11, 12), None, None),
]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", TAKE], capture_output=True, text=True).stdout)
loud = subprocess.run(["ffmpeg", "-i", TAKE, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
gain = -16 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", loud)[-1])
sd = subprocess.run(["ffmpeg", "-i", TAKE, "-af", "silencedetect=noise=-45dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
s0 = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", sd)]
s1 = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", sd)]
sil = list(zip(s0, s1 + [dur] * (len(s0) - len(s1))))
inner = [s for s in sil if s[0] > 0.05 and s[1] < dur - 0.05]
# the take starts speaking at 0.152 s (the first word's onset, −32 dB); it ends in silence
start = 0.152
end = next((a for a, b in sil if b >= dur - 0.05), dur)
runs = list(zip([start] + [b for _, b in inner], [a for a, _ in inner] + [end]))
assert len(runs) == 13, runs
rows = []
for n, (text, (i, j), word, wt) in enumerate(LINES):
    a = max(runs[i][0] - 0.04, (runs[i - 1][1] + runs[i][0]) / 2 if i else 0)
    b = min(runs[j][1] + 0.12, (runs[j][1] + runs[j + 1][0]) / 2 if j + 1 < len(runs) else dur)
    pieces = [[runs[k][0], runs[k][1]] for k in range(i, j + 1)]
    pieces[0][0], pieces[-1][1] = a, b
    filt, parts, removed, anchor = "", [], 0.0, None
    for m, (x, y) in enumerate(pieces):
        nx = pieces[m + 1][0] if m + 1 < len(pieces) else y
        gap = min(nx - y, PAUSE)
        if word and anchor is None and x - 0.001 <= wt < (nx if m + 1 < len(pieces) else y + 1):
            anchor = min(wt, y + gap) - a - removed  # a word in a pause that was shortened starts where the pause now ends
        removed += (nx - y) - gap
        filt += f"[0:a]atrim={x:.3f}:{y + gap:.3f},asetpts=PTS-STARTPTS[p{m}];"
        parts.append(f"[p{m}]")
    filt += "".join(parts) + f"concat=n={len(parts)}:v=0:a=1,volume={gain:.2f}dB,alimiter=limit=0.75:level=false," \
            "afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse[o]"
    f = os.path.join(OUT, f"line-{n}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TAKE, "-filter_complex", filt, "-map", "[o]", "-ac", "1", "-ar", "48000", f], check=True)
    ln = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    rows.append({"text": text, "file": os.path.basename(f), "len": round(ln, 3), "anchor": word, "anchorAt": round(anchor, 3) if anchor is not None else None})
    print(f"{n} {a:6.2f}-{b:6.2f} -> {ln:4.2f} s  anchor {word!r} at +{anchor if anchor is None else round(anchor, 2)}  {text}")
json.dump(rows, open(os.path.join(OUT, "lines.json"), "w"), indent=1)
print(f"gain {gain:+.1f} dB")
