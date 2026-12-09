# Demonstration Values (not actual product data)

Used only until actual DONKOR measurements are supplied. Every value below is
displayed with the label "demonstration values". They are **generic flat-lay
dimensions for the category**, not measurements of any DONKOR product.

| Entry | Category | W × H (cm) | Notes |
|---|---|---|---|
| 01 · jacket-001 | Jacket | 58 × 68 | Real asset (temporary rotation). Actual measurements not yet supplied. |
| 02 · placeholder-02 | Trench coat | 60 × 118 | Placeholder — no product |
| 03 · placeholder-03 | Trousers | 40 × 104 | Placeholder — no product |
| 04 · placeholder-04 | T-shirt | 54 × 72 | Placeholder — no product |
| 05 · placeholder-05 | Hoodie | 64 × 70 | Placeholder — demonstrates **sold-out** treatment |
| 06 · placeholder-06 | Hat | 30 × 16 | Placeholder — no product |
| 07 · placeholder-07 | Belt | 120 × 4 | Placeholder — displayed laid flat, horizontal |
| 08 · placeholder-08 | Physical object | 24 × 36 | Placeholder — no product |

Prices: none (all "Price to be confirmed"). Stock: jacket "to be confirmed";
placeholders show "Available — demonstration" or "Sold out — demonstration".

To replace: edit `src/content/products.ts`, set `measurements.source: "actual"`,
and record the source in `docs/asset-manifest.md`.

## Proportional display rules (D-021)

- One shared physical scale for all products (`--cm`, px per cm): 375px → 1.25 ·
  768px → 2.3 · 1024px → 3.07 · ≥1334px → 4.
- Each frame keeps the product's real aspect ratio (W/H).
- Usability limits scale the whole frame (aspect preserved): long side ≥ 72px,
  short side ≥ 10px; long side ≤ min(34rem, 62vh); width ≤ the row.
- Video media: the frame is the video's own (uncropped) frame, scaled so the
  garment's measured extent (86.3% of frame height in the poster frame)
  matches the physical scale.
