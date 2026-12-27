# Texture flicker detector: finds image blocks that shimmer (z-fighting, shadow acne, moire) in a render WITHOUT the 2D
# texts (render with --props '{"noText":true}' so captions and pops do not count). Smooth motion has a small second
# time-difference; a flickering texel flips sign frame after frame. For each 16x16 block we count sign-alternating
# second differences above a threshold inside each shot (cuts excluded), report the worst blocks and save crops.
# usage: python3 scripts/flicker_qa.py video.mp4 outdir shots.json
import json, os, subprocess, sys
import numpy as np

src, out, shots_p = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
W, H, B = 270, 480, 16
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", src, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
shots = json.load(open(shots_p))["shots"]
gh, gw = H // B, W // B
rows = []
for s in shots:
    a, b = s["a"] + 2, min(s["b"] - 2, len(fr))
    if b - a < 6: continue
    seg = fr[a:b]
    d2 = seg[2:] - 2 * seg[1:-1] + seg[:-2]                       # second difference in time
    blk = d2[:, : gh * B, : gw * B].reshape(len(d2), gh, B, gw, B)
    e = np.abs(blk).mean(axis=(2, 4))                                # block energy per frame
    sgn = np.sign(blk.mean(axis=(2, 4)))
    alt = (sgn[1:] * sgn[:-1] < 0) & (e[1:] > 2.5) & (e[:-1] > 2.5)  # strong and flipping sign: shimmer
    g = np.abs(seg[1:] - seg[:-1]).mean(axis=(1, 2))                  # whole-frame change: a camera cut inside the shot
    cut = g > 4 * np.median(g) + 1.0
    bad = np.zeros(len(alt), bool)
    for c in np.where(cut)[0]: bad[max(0, c - 3): c + 2] = True
    alt[bad] = False
    # sustained shimmer only: the longest run of consecutive flips per block (animations flip once or twice)
    run = np.zeros(alt.shape[1:], int); best = np.zeros(alt.shape[1:], int)
    for f in range(len(alt)):
        run = np.where(alt[f], run + 1, 0); best = np.maximum(best, run)
    for (y, x) in zip(*np.where(best >= 4)):
        r = run * 0
        k = a + 1 + int(np.argmax(np.abs(e[:, y, x])))
        rows.append((float(best[y, x]), s["id"], k, int(x), int(y)))
rows.sort(reverse=True)
print(f"FLICKER blocks over threshold: {len(rows)}")
for r in rows[:25]:
    print(f"  shot {r[1]:2d}  frame {r[2]:5d}  block x{r[3]:2d} y{r[4]:2d}  longest flicker run {r[0]:.0f} frames")
for i, (sc, sid, k, x, y) in enumerate(rows[:12]):
    x0, y0 = max(0, x * B - 48), max(0, y * B - 48)
    crop = np.concatenate([fr[k + j, y0:y0 + 112, x0:x0 + 112] for j in (-1, 0, 1)], axis=1).astype(np.uint8)
    hdr = f"P5 {crop.shape[1]} {crop.shape[0]} 255\n".encode()
    open(os.path.join(out, f"flicker_{i:02d}_shot{sid}_f{k}.pgm"), "wb").write(hdr + crop.tobytes())
