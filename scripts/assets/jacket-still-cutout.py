#!/usr/bin/env python3
"""
Jacket-001 still on a transparent ground — technical derivative (Rev 05 §09, D-087).

Why: Revision 05 asks for uniform Chalk product containers. The approved
still (frame 1 of the approved rotation, D-028) carries the video's baked
light-blue product environment. This removes ONLY that ground, so the
unaltered garment can sit on Chalk. The original video and every served
rotation frame are untouched; the rotation viewer keeps its A-01 environment.

Method (no AI, no generation, no colour grading):
  1. Decode frame 1 of the original .mov losslessly (ffmpeg → PNG).
  2. Model the smooth background with a 2-D quadratic fitted to pixels that
     are unambiguously ground (blue-tinted and bright).
  3. Alpha from colour distance to that model (soft ramp), the garment
     silhouette's interior holes filled so light details (zips, lining)
     stay fully opaque.
  4. Edge pixels un-mixed from the known background
     F = (C − (1 − a)·B) / a — removes blue fringe without recolouring
     the garment (interior pixels, a = 1, are not edited).
  5. Trimmed to the garment bounds + margin; saved as WebP q92 colour with
     lossless alpha (same quality as the served rotation frames, D-046).

Usage:
  ffmpeg -i assets/products/jacket-001/originals/jacket-001-rotation-approved.mov -frames:v 1 <tmp>/f001.png
  python3 scripts/assets/jacket-still-cutout.py <tmp>/f001.png
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public/media/products/jacket-001/jacket-001-still-cutout.webp")

C = np.asarray(Image.open(sys.argv[1]).convert("RGB"), dtype=np.float64)
h, w, _ = C.shape
R, G, B = C[..., 0], C[..., 1], C[..., 2]
lum = C.mean(axis=2)
ground = ((B - R) > 35) & (lum > 170)

yy, xx = np.mgrid[0:h, 0:w]
x, y = xx / w, yy / h
basis = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], axis=-1)
A = basis[ground]
bg = np.empty_like(C)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, C[..., c][ground], rcond=None)
    bg[..., c] = basis @ coef

d = np.linalg.norm(C - bg, axis=2)
T0, T1 = 14.0, 42.0
alpha = np.clip((d - T0) / (T1 - T0), 0, 1)

# Silhouette: largest connected solid region, holes filled → fully opaque.
solid = alpha > 0.5
lab, n = ndimage.label(solid)
sizes = ndimage.sum(solid, lab, range(1, n + 1))
main = lab == (1 + int(np.argmax(sizes)))
filled = ndimage.binary_fill_holes(main)
interior = ndimage.binary_erosion(filled, iterations=2)
alpha[interior] = 1.0
# Drop specks outside the garment.
near = ndimage.binary_dilation(filled, iterations=3)
alpha[~near] = 0.0

# Un-mix edge pixels from the known background.
a = alpha[..., None]
F = C.copy()
edge = (alpha > 0) & (alpha < 1)
F[edge] = (C[edge] - (1 - a[edge]) * bg[edge]) / np.maximum(a[edge], 1e-3)
F = np.clip(F, 0, 255)

rgba = np.dstack([F, alpha * 255]).round().astype(np.uint8)
ys, xs = np.where(alpha > 0)
m = 8
box = (max(xs.min() - m, 0), max(ys.min() - m, 0), min(xs.max() + m + 1, w), min(ys.max() + m + 1, h))
img = Image.fromarray(rgba, "RGBA").crop(box)
img.save(OUT, "WEBP", quality=92, alpha_quality=100, method=6)
print(OUT, img.size, "box", box, "interior px not edited (q92 encode):", int(interior.sum()))
