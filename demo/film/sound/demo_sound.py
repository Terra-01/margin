# The walkthrough demo's sound, prepared for Remotion (src/demo/demo.tsx plays it):
# 1. Narration take 1 cut into its lines at its natural pauses (silencedetect -40 dB, 0.45 s and longer), each line's
#    text from whisper.cpp (base.en, run locally) as a check. The take is brought to -16 LUFS by plain gain and a
#    limiter (it was recorded at about -37 LUFS), 48 kHz mono. Lines play where the take has them, plus a lead-in, and
#    the decision's lines a little later so its title can land: src/demo/voice-cues.json.
# 2. Music B made long enough for a bed under the walkthrough, cut at bar lines as music.py did (112 BPM, first
#    downbeat 0.006 s, a two-bar pattern): bars 0 to 14, bars 1 to 14 twice more, then bar 15 to the take's end.
#    At the take's own level; Remotion sets its gain and fades.
#   python3 demo_sound.py   (run from demo/film/sound)
import json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(HERE, "..", *a)
TAKE = P("public/sound/demo/narration-1.mp3")
VOICE = P("public/sound/demo/narration-1.wav")
MUSIC = P("public/sound/demo/music-bed.wav")
CUES = P("src/demo/voice-cues.json")
LEAD = 0.6  # the first word starts this far into the film
LATER = {"The choice I care about most.": 0.8}  # this line, and every one after it, plays this much later again

LINES = [  # the take's lines, in order, as spoken (whisper's words, checked by ear against the script)
    "Important information lives in documents: contracts, policies, reports.",
    "Finding one answer usually means reading all of them.",
    "With Margin, you upload your documents and just ask.",
    "Let me show you with three US government reports about AI data centers and water.",
    "That's over 100 pages, full of tables.",
    "I add them, and Margin reads every page.",
    "Many documents were written by someone else, so Margin starts each one with a short summary and a few questions worth asking.",
    "Now I ask in plain words:",
    "How much water do US data centers use?",
    "The answer shows the page it came from.",
    "Open it, and the exact sentence is highlighted.",
    "It works with tables, too.",
    "If the reports don't have the answer, Margin says so, instead of guessing.",
    "Documents get updated.",
    "The older edition of this report says up to 12% of US electricity by 2028.",
    "Once I upload the newer edition, Margin answers only from that one.",
    "And since it doesn't give that number, neither does Margin.",
    "Your documents stay private. Only you can see them, and they're never used to train AI.",
    "When you delete one, it's really gone, even from past answers.",
    "And you get a receipt.",
    "The choice I care about most.",
    "Margin only shows quotes it can prove.",
    "Every quote is checked word for word against its page before you see it.",
    "If nothing can be proven, Margin says it couldn't find an answer.",
    "It might sometimes say \"I don't know\" when a guess was right,",
    "but when people make real decisions, a wrong answer is worse than none.",
]

run = lambda *a: subprocess.run(a, capture_output=True, text=True)
dur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", TAKE).stdout)
sd = run("ffmpeg", "-i", TAKE, "-af", "silencedetect=noise=-40dB:d=0.18", "-f", "null", "-").stderr
s0 = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", sd)]
s1 = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", sd)]
gaps = [(a, b) for a, b in zip(s0, s1) if b - a >= 0.45]
starts = [0.0] + [b for _, b in gaps]
ends = [a for a, _ in gaps] + [min(s0[-1] if s0 and s0[-1] > dur - 1 else dur, dur)]
assert len(starts) == len(LINES), (len(starts), len(LINES))

# The voice at -16 LUFS: gain, then a limiter for the few peaks it would push past -2 dBFS.
loud = run("ffmpeg", "-i", TAKE, "-af", "ebur128", "-f", "null", "-").stderr
gain = -16 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", loud)[-1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TAKE, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.79:level=false", "-ac", "1", "-ar", "48000", VOICE], check=True)

rows, shift = [], LEAD
for i, text in enumerate(LINES):
    shift += LATER.get(text, 0)
    # each line from halfway into the pause before it to halfway into the pause after it, so nothing is clipped
    a = (ends[i - 1] + starts[i]) / 2 if i else 0.0
    b = (ends[i] + starts[i + 1]) / 2 if i + 1 < len(LINES) else dur
    rows.append({"text": text, "from": round(a, 3), "to": round(b, 3), "speech": [round(starts[i], 3), round(ends[i], 3)],
                 "at": round(a + shift, 3), "speaks": [round(starts[i] + shift, 3), round(ends[i] + shift, 3)]})
json.dump({"file": "sound/demo/narration-1.wav", "gainDb": round(gain, 2), "lines": rows}, open(CUES, "w"), indent=1)
for r in rows:
    print(f'{r["speaks"][0]:7.2f} {r["speaks"][1]:7.2f}  {r["text"]}')

# Music B, long enough: bars 0-14, 1-14, 1-14, then 15 to the end (about 101 s).
BAR = 4 * 60 / 112
t = lambda bar: 0.006 + bar * BAR
pieces = [(t(0), t(15)), (t(1), t(15)), (t(1), t(15)), (t(15), 41.0)]
XF = 0.008
filt = "".join(f"[0:a]atrim={max(0, a - XF / 2):.4f}:{b + XF / 2:.4f},asetpts=PTS-STARTPTS[p{i}];" for i, (a, b) in enumerate(pieces))
filt += f"[p0][p1]acrossfade=d={XF}:c1=tri:c2=tri[q1];[q1][p2]acrossfade=d={XF}:c1=tri:c2=tri[q2];[q2][p3]acrossfade=d={XF}:c1=tri:c2=tri[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("public/sound/takes/music-b.mp3"), "-filter_complex", filt, "-map", "[o]", "-ar", "48000", MUSIC], check=True)
mloud = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run("ffmpeg", "-i", MUSIC, "-af", "ebur128", "-f", "null", "-").stderr)[-1])
mdur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", MUSIC).stdout)
cues = json.load(open(CUES)); cues["music"] = {"file": "sound/demo/music-bed.wav", "lufs": mloud, "duration": round(mdur, 3)}
json.dump(cues, open(CUES, "w"), indent=1)
print(f"voice gain {gain:+.1f} dB; music bed {mdur:.1f} s at {mloud:.1f} LUFS")
