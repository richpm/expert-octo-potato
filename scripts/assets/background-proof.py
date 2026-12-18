"""
Background artwork — CONCEPT PROOF (Rev 04 §03). NOT the final artwork.

One continuous, extremely faint composition: pointed vault ribs springing
from two column lines and crossing — architectural, with an anatomical
echo (not literal). Original geometry generated here (no clip art, no tracing,
no labels, grids or noise). Deterministic: re-running yields the same file.
Output: public/media/texture/background-proof.svg (black strokes, Chalk
grounds) and background-proof-chalk.svg (Chalk strokes for the Rev 05
predominantly black homepage — same geometry). Stroke only; opacity is set
in CSS so the visibility can be tuned without regenerating.
"""
import math
import random

W, H = 1440, 5200
CX = W / 2
rnd = random.Random(4)  # fixed seed → identical output
paths = []

def f(v):
    return f"{v:.1f}"

# Pointed vault ribs springing from the two column lines and crossing past
# the centre — architecture first; the repetition only echoes a rib cage.
# Spacing and rise drift slowly so no two bays repeat exactly.
y = 260
i = 0
while y < H - 300:
    rise = 340 + 140 * math.sin(i / 3.1) + rnd.uniform(-25, 25)
    over = 120 + 60 * math.cos(i / 2.3)
    for side in (-1, 1):
        x0 = CX - side * (CX - 150)  # spring from a column
        xe = CX + side * over       # cross past the centre
        paths.append(
            f'<path d="M{f(x0)} {f(y + rise)} C{f(x0)} {f(y + rise * 0.25)} {f(CX - side * 120)} {f(y)} {f(xe)} {f(y + rise * 0.35)}"/>'
        )
    # A sparse transverse rib every third bay.
    if i % 3 == 1:
        paths.append(f'<path d="M150 {f(y + rise)} Q{f(CX)} {f(y + rise * 0.55)} {W - 150} {f(y + rise)}"/>')
    y += 230 + 90 * math.sin(i / 4.7)
    i += 1

# Two column lines with occasional capitals (architecture).
for cx in (150, W - 150):
    paths.append(f'<path d="M{cx} 0 L{cx} {H}"/>')
    for yy in range(600, H, 1300):
        paths.append(f'<path d="M{cx-40} {yy} L{cx+40} {yy} M{cx-28} {yy+14} L{cx+28} {yy+14}"/>')

def write(path, stroke, width):
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMin slice" '
        f'fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" vector-effect="non-scaling-stroke">'
        "<!-- DONKOR background CONCEPT PROOF (Revision 04/05). Not final artwork. -->"
        + "".join(paths)
        + "</svg>\n"
    )
    open(path, "w").write(svg)
    print(path, len(paths), "paths,", len(svg), "bytes")


write("public/media/texture/background-proof.svg", "#000", "1")
write("public/media/texture/background-proof-chalk.svg", "#F1F0EA", "1.2")
