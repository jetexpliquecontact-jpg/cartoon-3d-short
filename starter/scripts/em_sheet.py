"""planches de contrôle d'un aperçu : 3 images par plan (début, milieu, fin) — python3 scripts/em_sheet.py <video.mp4> <dossier>"""
import json, subprocess, sys, os
from PIL import Image, ImageDraw
vid, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
shots = json.load(open("shorts/euromillions/shots.json"))
shots = shots["shots"] if isinstance(shots, dict) else shots
cells = []
for s in shots:
    a, b = s["a"], s["b"]
    for k, f in enumerate((a + 3, (a + b) // 2, b - 3)):
        p = f"{out}/s{s['id']}_{k}.jpg"
        if not os.path.exists(p):
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{f / 30 + 0.001:.3f}", "-i", vid, "-frames:v", "1", "-vf", "scale=240:-1", p])
        cells.append((p, f"{s['id']} · {f}"))
W, H, per = 240, 427, 18
for n in range(0, len(cells), per):
    sh = Image.new("RGB", (W * 9, H * 2), "white"); d = ImageDraw.Draw(sh)
    for i, (p, lab) in enumerate(cells[n:n + per]):
        x, y = (i % 9) * W, (i // 9) * H
        if os.path.exists(p): sh.paste(Image.open(p).resize((W, H)), (x, y))
        d.rectangle([x, y, x + 90, y + 16], fill="black"); d.text((x + 4, y + 2), lab, fill="yellow")
    sh.save(f"{out}/sheet_{n // per:02d}.jpg", quality=82)
print(len(cells), "images")
