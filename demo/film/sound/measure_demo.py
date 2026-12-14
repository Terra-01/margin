# The demo's mix, measured from its stems (out/demo-voice.wav, out/demo-music.wav from stems.mjs): the voice's and the
# bed's loudness over the spoken parts only (the cues' speech times, joined), and so the gap between them in dB.
#   python3 sound/measure_demo.py [master.mp4]   also the master's integrated loudness and true peak
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(HERE, "..", *a)
cues = json.load(open(P("src/demo/voice-cues.json")))
spans = [l["speaks"] for l in cues["lines"]]
def lufs(f, spans=None):
    af = "ebur128=peak=true"
    if spans:
        sel = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in spans)
        af = f"aselect='{sel}',asetpts=N/SR/TB," + af
    e = subprocess.run(["ffmpeg", "-nostats", "-i", f, "-af", af, "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
v, _ = lufs(P("out/demo-voice.wav"), spans)
m, _ = lufs(P("out/demo-music.wav"), spans)
mg, _ = lufs(P("out/demo-music.wav"))
print(f"over the spoken parts ({sum(b - a for a, b in spans):.1f} s): voice {v:.1f} LUFS, music {m:.1f} LUFS, gap {v - m:.1f} dB")
print(f"music over the whole film: {mg:.1f} LUFS")
if len(sys.argv) > 1:
    i, tp = lufs(sys.argv[1])
    print(f"{os.path.basename(sys.argv[1])}: {i:.1f} LUFS integrated, true peak {tp:.1f} dBTP")
