# The demo's board (gate 2): every still in refs/demo, small, three across, with its time, title and the line said over
# it, from src/demo/stills.json.  python3 board.py refs/demo
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
stills = [s for s in json.load(open(os.path.join(here, "src/demo/stills.json"))) if os.path.exists(os.path.join(out, s["id"] + ".png"))]
COLS, TW, TH, GAP, CAP = 3, 600, 338, 30, 92
rows = (len(stills) + COLS - 1) // COLS
board = Image.new("RGB", (COLS * TW + (COLS + 1) * GAP, rows * (TH + CAP + GAP) + GAP), (243, 241, 234))
d = ImageDraw.Draw(board)
font = lambda size: ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", size)
f1, f2 = font(17), font(15)
def wrap(text, f, width):
    lines, line = [], ""
    for w in text.split():
        t = (line + " " + w).strip()
        if d.textlength(t, font=f) > width and line: lines.append(line); line = w
        else: line = t
    return lines + ([line] if line else [])
for i, s in enumerate(stills):
    x, y = GAP + (i % COLS) * (TW + GAP), GAP + (i // COLS) * (TH + CAP + GAP)
    im = Image.open(os.path.join(out, s["id"] + ".png")).convert("RGB").resize((TW, TH), Image.LANCZOS)
    board.paste(im, (x, y))
    d.rectangle([x - 1, y - 1, x + TW, y + TH], outline=(220, 217, 208))
    m, sec = divmod(s["s"], 60)
    d.text((x, y + TH + 10), f'{s["id"]} · {int(m)}:{sec:04.1f} · {s["title"]}', font=f1, fill=(28, 26, 21))
    for k, l in enumerate(wrap(f'“{s["voice"]}”', f2, TW)[:3] if s["voice"] else []):
        d.text((x, y + TH + 34 + k * 19), l, font=f2, fill=(98, 94, 84))
board.save(os.path.join(out, "board.png"))
print(os.path.join(out, "board.png"))
