# Music B, cut at bar lines to the film (gate 5). Measured by onset analysis (sound/README in the report): 112.00 BPM,
# no drift over the 41 s take, first downbeat at 0.006 s; its bars alternate in a two-bar pattern, and bar 17 is where it
# resolves (a last chord that decays to silence by about 40.5 s).
# The film is 82 beats (v3). Its end card starts on beat 76 (bar 19), so two bars are added in the middle: bars 13 and
# 14 are played twice (the two-bar unit, so the pattern is kept), which puts the take's own resolve under the end card.
#   python3 music.py  -> ../public/sound/music.wav (48 kHz stereo, the take's own level)
import subprocess
TAKE = "../public/sound/takes/music-b.mp3"
OUT = "../public/sound/music.wav"
BEAT = 60 / 112
BAR = 4 * BEAT
D0 = 0.006  # the first downbeat
TOTAL = 82 * BEAT  # the film
t = lambda bar: D0 + bar * BAR
# pieces: bars 0 to 15 (end of bar 14), bars 13 to 14 again, then bar 15 to the end of the take
pieces = [(t(0), t(15)), (t(13), t(15)), (t(15), 41.0)]
XF = 0.008  # a few ms of crossfade at each bar line, so no click
filt = ""
for i, (a, b) in enumerate(pieces):
    filt += f"[0:a]atrim={max(0, a - XF / 2):.4f}:{b + XF / 2:.4f},asetpts=PTS-STARTPTS[p{i}];"
filt += f"[p0][p1]acrossfade=d={XF}:c1=tri:c2=tri[q];[q][p2]acrossfade=d={XF}:c1=tri:c2=tri,"
filt += f"atrim=0:{TOTAL:.4f},afade=t=out:st={TOTAL - 0.4:.4f}:d=0.4[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TAKE, "-filter_complex", filt, "-map", "[o]", "-ar", "48000", OUT], check=True)
d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", OUT], capture_output=True, text=True).stdout)
print(f"{OUT}: {d:.3f} s (film {TOTAL:.3f} s); the resolve (take's bar 17) now at {t(19) - D0 / 1:.3f} s = beat 76")
