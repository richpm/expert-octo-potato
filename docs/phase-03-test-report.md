# Phase 03 — Product Experience · Test Report

Date: 2026-12-09 · Chromium (Playwright, pre-installed) · production build (`next build` + `next start`).

## Static checks

- `npm run typecheck` — pass
- `npm run lint` — pass (0 warnings)
- `npm run build` — pass; /product/[slug] first-load JS 167 kB (shared 103 kB)

## Automated checks — `scripts/phase03-checks.mjs`

```
PASS  manifest: 120 frames, all distinct source frames
PASS  manifest: angles increase monotonically; |est − target| ≤ 1.5° — max 1.13°
PASS  manifest: timeline covers every source frame
PASS  all 240 frame files served (lg + sm) — 0 missing
PASS  /product/jacket-001: 200 + four sections
PASS  /product/placeholder-02: 200 + four sections
PASS  /product/placeholder-03: 200 + four sections
PASS  /product/placeholder-04: 200 + four sections
PASS  /product/placeholder-05: 200 + four sections
PASS  /product/placeholder-06: 200 + four sections
PASS  /product/placeholder-07: 200 + four sections
PASS  /product/placeholder-08: 200 + four sections
PASS  no product-page overflow @375px
PASS  no product-page overflow @390px
PASS  no product-page overflow @768px
PASS  no product-page overflow @1024px
PASS  no product-page overflow @1440px
PASS  no product-page overflow @1920px
PASS  no console errors on product pages
PASS  rotation: progressive load completes (120/120)
PASS  rotation: approved loading image is high-priority
PASS  auto-rotation runs (motion allowed) — 6→23
PASS  auto-rotation covers the full revolution in ≈10s (approved pace) — 117 distinct frames shown
PASS  pause control stops rotation
PASS  drag rotates the garment — 27→45
PASS  inertia settles without oscillation
PASS  keyboard: Home/Arrow/End step through frames — 0,1,119
PASS  slider announces estimated angle — Approximately 357 degrees (estimated)
PASS  rotation does not advance off-screen
PASS  reduced motion: no auto-rotation
PASS  reduced motion: deconstruction is a static list
PASS  reduced motion: section background changes without a cross-fade — rgb(217, 237, 255)
PASS  A-01 environment: frame-edge seams ≤ 2.5 RGB levels (mean) — top 1.13, bottom 0.87, left 0.49, right 0.35
PASS  @1024: garment band clear of purchase panel — 528 < 700
PASS  @1024: section content clear of purchase panel — 671 ≤ 700
PASS  @1440: garment band clear of purchase panel — 830 < 1107
PASS  @1440: section content clear of purchase panel — 1070 ≤ 1107
PASS  @1920: garment band clear of purchase panel — 1156 < 1584
PASS  @1920: section content clear of purchase panel — 1544 ≤ 1584
PASS  Add to Bag without size asks for a size
PASS  size radio selectable
PASS  demonstration sizes are labelled
PASS  unknown price stays unknown
PASS  size guide opens as a modal with focus inside
PASS  size guide chart is a labelled placeholder (TBC values)
PASS  Escape closes the size guide and returns focus — Size guide
PASS  directory overlays the purchase panel
PASS  placeholder product is not purchasable
PASS  purchase panel never covers the footer
PASS  lens engages on hover
PASS  lens target is labelled as placeholder calibration
PASS  lens: keyboard moves the loupe — 30%→33%
PASS  lens: zoom control
PASS  lens: detail tabs use arrow keys
PASS  material typography: preset switch
PASS  material typography: labelled artistic interpretation + accessible word
PASS  deconstruction pins and scrubs @1440
PASS  background transitions to Glacier in Under the Surface — rgb(217, 237, 255)
PASS  section index navigates and marks the current section — {"top":0,"current":"#information"}
PASS  mobile: compact bottom purchase bar (≤ 96px, docked to bottom) — h=69
PASS  mobile: bar expands (aria-expanded)
PASS  mobile: size targets ≥ 44px
PASS  mobile: deconstruction is a static list
PASS  mobile: rotation stage keeps vertical page scroll (touch-action pan-y)
64/64 checks passed
```

Regression: Phase 01 39/39 · Phase 02 45/45.

## What was built

- **Rotation frames** — 120 angle-selected frames (3° steps) from the approved video; duplicates
  excluded; WebP 910×512 + 640×360; reproducible script; manifest with estimated angles.
- **RotationViewer** — progressive loading (every 8th frame first); auto-rotation at the source's
  own pace; drag with weighted inertia; slider + Pause/Play; off-screen / reduced-motion pause.
- **Product environment (A-01)** — fitted gradient field + side feather; seams ≤ 1.2 RGB levels.
- **Product World** — four sections, background cross-fade, section index, shareable URL per product
  (8 products, same architecture; placeholders on Glacier).
- **Material Lens** (calibration target), **Material Typography** (5 labelled presets, placeholder
  fill), **Deconstructed** (pinned scrubbed reveal ≥1024px; static list otherwise).
- **Floating purchase panel** + **size guide** (native modal dialog: focus trap, Escape, focus return).

## Known issues / limitations

- Colour pipelines differ between browsers: the environment match needs a real-device check
  (Safari/iOS, wide-gamut displays).
- Mobile: the garment appears small (the frame is shown whole, with its empty side bands, to
  avoid cropping). A larger mobile presentation would need a crop decision.
- Add to Bag shows a message only; the bag is connected in Phase 04.
- Only Chromium is installed in this environment; WebKit/Firefox were not tested.
- All material, construction, fit and movement content is placeholder; nothing is invented.

## Missing assets (Phase 03)

Material photography (surface, stitching, hardware, distressing); construction documentation;
fit photography and movement video; garment measurements; price; size run; composition, care and
delivery copy; designer notes; official product name; texture for Material Typography.
