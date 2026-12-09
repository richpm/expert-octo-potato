#!/usr/bin/env python3
"""
Jacket-001 rotation frames — reproducible technical derivative (D-029).

Source: assets/products/jacket-001/originals/jacket-001-rotation-approved.mov (read-only).
Nothing is regenerated, recoloured, cropped or filtered. Frames are decoded
exactly as the video plays, de-duplicated, and a subset is selected by
estimated rotation angle. Served copies are WebP (lossy, high quality) at the
original 910x512 and a 640x360 mobile set (uniform downscale, same framing).

Usage:
  ffmpeg -i assets/products/jacket-001/originals/jacket-001-rotation-approved.mov \
         -vsync 0 <tmp>/f%03d.png
  python3 scripts/assets/extract-rotation-frames.py <tmp>

Angle method (estimate — the video carries no angle metadata):
  * duplicates: a frame is dropped when its mean abs. luminance difference
    to the previously kept frame is < 1.0 (24 fps content in a 30 fps stream);
  * anchors identified visually: front = frame 1 (0°), right profile ≈ 95 (90°),
    back ≈ 155 (180°), left profile ≈ 221 (270°), loop back to front (360°);
  * inside each quarter, angle is distributed in proportion to cumulative
    frame-to-frame motion;
  * 120 targets every 3°; nearest unique frame chosen for each.
"""
import json, sys, os
import numpy as np
from PIL import Image

src = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public/media/products/jacket-001/rotation")
MANIFEST = os.path.join(ROOT, "src/content/rotation/jacket-001.json")
N = len([f for f in os.listdir(src) if f.endswith(".png")])
load = lambda i: Image.open(f"{src}/f{i:03d}.png").convert("RGB")
L = np.stack([np.asarray(load(i).convert("L"), dtype=np.float32) for i in range(1, N + 1)])

uniq = [1]
for k in range(2, N + 1):
    if np.abs(L[k - 1] - L[uniq[-1] - 1]).mean() >= 1.0:
        uniq.append(k)
motion = [np.abs(L[uniq[j + 1] - 1] - L[uniq[j] - 1]).mean() for j in range(len(uniq) - 1)]
cum = np.concatenate([[0], np.cumsum(motion)])
cum_end = cum[-1] + np.abs(L[0] - L[N - 1]).mean()
idx = {u: j for j, u in enumerate(uniq)}
near = lambda f: min(uniq, key=lambda u: abs(u - f))
anchors = [(1, 0), (near(95), 90), (near(155), 180), (near(222), 270), (None, 360)]
ang = {}
for (fa, aa), (fb, ab) in zip(anchors[:-1], anchors[1:]):
    ca = cum[idx[fa]]
    cb = cum[idx[fb]] if fb else cum_end
    for u in uniq:
        if u >= fa and (fb is None or u < fb):
            ang[u] = aa + (ab - aa) * (cum[idx[u]] - ca) / (cb - ca)

STEP = 3.0
picks = []
for t in np.arange(0, 360, STEP):
    u = min(uniq, key=lambda x: min(abs(ang[x] - t), 360 - abs(ang[x] - t)))
    picks.append({"deg": float(t), "frame": u, "estDeg": round(float(ang[u]), 2)})
# Timeline: for every source frame (30 fps), the pick that best represents it.
# Auto-rotation follows this, so it keeps the approved video's speed profile.
src_angle, last = [], 1
for f in range(1, N + 1):
    if f in ang:
        last = f
    src_angle.append(ang[last])
def nearest_pick(a):
    return min(range(len(picks)), key=lambda i: min(abs(picks[i]["deg"] - a), 360 - abs(picks[i]["deg"] - a)))
timeline = [nearest_pick(a) for a in src_angle]

assert len({p["frame"] for p in picks}) == len(picks), "duplicate frame selected"

os.makedirs(f"{OUT}/lg", exist_ok=True)
os.makedirs(f"{OUT}/sm", exist_ok=True)
psnr = []
for i, p in enumerate(picks):
    im = load(p["frame"])
    lg, sm = f"{OUT}/lg/{i:03d}.webp", f"{OUT}/sm/{i:03d}.webp"
    im.save(lg, "WEBP", quality=92, method=6)
    im.resize((640, 360), Image.LANCZOS).save(sm, "WEBP", quality=88, method=6)
    a = np.asarray(im, dtype=np.float64)
    b = np.asarray(Image.open(lg).convert("RGB"), dtype=np.float64)
    psnr.append(10 * np.log10(255 ** 2 / ((a - b) ** 2).mean()))

os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
json.dump({
    "source": "assets/products/jacket-001/originals/jacket-001-rotation-approved.mov",
    "sourceFrames": N, "uniqueFrames": len(uniq), "stepDeg": STEP,
    "anglesAreEstimates": True,
    "sizes": {"lg": [910, 512], "sm": [640, 360]},
    "path": "/media/products/jacket-001/rotation/{size}/{index}.webp",
    "fps": 30,
    "timeline": timeline,
    "frames": picks,
}, open(MANIFEST, "w"), indent=1)
print(f"unique {len(uniq)}  picks {len(picks)}  PSNR lg min {min(psnr):.2f} dB mean {np.mean(psnr):.2f} dB")
