#!/usr/bin/env python3
"""
Jacket-001 rotation on a transparent ground — technical derivative (Rev 07 §03/§05, D-100).

Why: Revision 07 removes the large blue product backgrounds and opens the
homepage with the isolated jacket, rotating, which then becomes the anchor
of the campaign photograph. The approved rotation carries the video's baked
light-blue ground, so this removes ONLY that ground, frame by frame, with
exactly the method already approved for the catalogue still (D-087,
scripts/assets/jacket-still-cutout.py). The original .mov and the served
A-01 frames (rotation/lg, rotation/sm) are untouched and stay in the repo.

Method (no AI, no generation, no colour grading — per frame; Rev 08 D-116
also clears ground seen through enclosed gaps):
  1. Decode the approved .mov losslessly (ffmpeg → PNG); use the same 120
     source frames as the manifest (src/content/rotation/jacket-001.json).
  2. Fit a 2-D quadratic to unambiguous ground pixels (blue-tinted, bright).
  3. Alpha from colour distance to that model (soft ramp); the largest solid
     region's holes filled, so light details (zips, lining) stay opaque.
  4. Edge pixels un-mixed from the known background, F = (C − (1 − a)·B) / a.
     Interior pixels (a = 1) are not edited.
  5. Full 910×512 frame kept (no crop), so geometry matches the manifest.
     lg: WebP q92 + lossless alpha. sm: 640×360, premultiplied Lanczos
     downscale (no edge halo), q88.

Usage:
  ffmpeg -i assets/products/jacket-001/originals/jacket-001-rotation-approved.mov -vsync 0 <tmp>/f%03d.png
  python3 scripts/assets/rotation-cutout.py <tmp>
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public/media/products/jacket-001/rotation-cutout")
MANIFEST = json.load(open(os.path.join(ROOT, "src/content/rotation/jacket-001.json")))
src = sys.argv[1]
only = set(int(a) for a in sys.argv[2:])  # optional: indices to (re)process

T0, T1 = 14.0, 42.0


def cutout(C):
    h, w, _ = C.shape
    R, B = C[..., 0], C[..., 2]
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
    alpha = np.clip((d - T0) / (T1 - T0), 0, 1)
    solid = alpha > 0.5
    lab, n = ndimage.label(solid)
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    main = lab == (1 + int(np.argmax(sizes)))
    filled = ndimage.binary_fill_holes(main)
    # Rev 08 (D-116): an enclosed hole that is predominantly the measured
    # blue ground (seen through a gap between sleeve and body) is ground,
    # not garment — it keeps its soft background alpha instead of being
    # forced opaque. Light garment details (zip pulls, lining) are grey, not
    # blue-tinted, and stay opaque.
    holes = filled & ~main
    hl, hn = ndimage.label(holes)
    groundlike = (d < T1) & ((B - R) > 20)
    for k in range(1, hn + 1):
        comp = hl == k
        area = int(comp.sum())
        if area >= 40 and groundlike[comp].mean() > 0.7:
            filled[comp] = False
    interior = ndimage.binary_erosion(filled, iterations=2)
    alpha[interior] = 1.0
    near = ndimage.binary_dilation(filled, iterations=3)
    alpha[~near] = 0.0
    a = alpha[..., None]
    F = C.copy()
    edge = (alpha > 0) & (alpha < 1)
    F[edge] = (C[edge] - (1 - a[edge]) * bg[edge]) / np.maximum(a[edge], 1e-3)
    F = np.clip(F, 0, 255)
    F[alpha == 0] = 0  # no hidden blue in transparent pixels
    return F, alpha


def premul_resize(F, alpha, size):
    pm = np.dstack([F * alpha[..., None], alpha * 255]).astype(np.float32)
    chans = [Image.fromarray(pm[..., i], "F").resize(size, Image.LANCZOS) for i in range(4)]
    arr = np.dstack([np.asarray(c) for c in chans])
    a = np.clip(arr[..., 3], 0, 255)
    rgb = np.where(a[..., None] > 0.5, arr[..., :3] / np.maximum(a[..., None] / 255, 1e-3), 0)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a]).round().astype(np.uint8), "RGBA")


os.makedirs(f"{OUT}/lg", exist_ok=True)
os.makedirs(f"{OUT}/sm", exist_ok=True)
for i, p in enumerate(MANIFEST["frames"]):
    if only and i not in only:
        continue
    C = np.asarray(Image.open(f"{src}/f{p['frame']:03d}.png").convert("RGB"), dtype=np.float64)
    F, alpha = cutout(C)
    rgba = Image.fromarray(np.dstack([F, alpha * 255]).round().astype(np.uint8), "RGBA")
    rgba.save(f"{OUT}/lg/{i:03d}.webp", "WEBP", quality=92, alpha_quality=100, method=6)
    premul_resize(F, alpha, tuple(MANIFEST["sizes"]["sm"])).save(
        f"{OUT}/sm/{i:03d}.webp", "WEBP", quality=88, alpha_quality=100, method=6)
    print(i, p["frame"], "opaque px", int((alpha == 1).sum()), flush=True)
