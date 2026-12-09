# Phase 02 — The DONKOR World: Test Report

Date: 2026-12-09 · Production build (`next build` + `next start`) · Chromium (Playwright)

- `npm run typecheck`: pass
- `npm run lint`: pass
- `npm run build`: pass — shared first-load JS 103 kB

## Phase 02 checks (`scripts/phase02-checks.mjs`)

```
PASS  product route /product/jacket-001
PASS  product route /product/placeholder-02
PASS  product route /product/placeholder-03
PASS  product route /product/placeholder-04
PASS  product route /product/placeholder-05
PASS  product route /product/placeholder-06
PASS  product route /product/placeholder-07
PASS  product route /product/placeholder-08
PASS  no page overflow @375px (/, /shop, /collection, product)
PASS  no page overflow @390px (/, /shop, /collection, product)
PASS  no page overflow @768px (/, /shop, /collection, product)
PASS  no page overflow @1024px (/, /shop, /collection, product)
PASS  no page overflow @1440px (/, /shop, /collection, product)
PASS  no page overflow @1920px (/, /shop, /collection, product)
PASS  no console errors
PASS  unknown product slug → 404
PASS  @1440: every placeholder keeps its real aspect ratio
PASS  @1440: jacket frame keeps the video's own aspect ratio (uncropped)
PASS  @1440: one shared physical scale (trench/hat height = 118/16) — 7.38
PASS  @1440: trousers/T-shirt height = 104/72 — 1.44
PASS  @1440: jacket garment (not video frame) on the same scale (68 vs 118 cm) — 0.560
PASS  @1440: belt drawn at true length (120 cm × 4px/cm) — 480px
PASS  @1440: sold-out demo is blurred and clearly labelled
PASS  @1440: every placeholder labelled, demo measurements flagged
PASS  @375: every placeholder keeps its real aspect ratio
PASS  @375: jacket frame keeps the video's own aspect ratio (uncropped)
PASS  @375: belt clamped to usable minimum, aspect still 30:1 — 300×10.0
PASS  @375: sold-out demo is blurred and clearly labelled
PASS  @375: every placeholder labelled, demo measurements flagged
PASS  homepage: no rotation video loaded on initial entry — 0 requests
PASS  Assembly: temporary jacket rotation plays when in view — 1 playing
PASS  Assembly: jacket entry tagged temporary · garment only
PASS  Assembly: eight entries
PASS  Assembly: focus selects the figure and announces it — 03 / 08 — Placeholder · Trousers
PASS  Assembly: surrounding figures respond (dim) — 7 dimmed
PASS  Assembly: Enter opens the product page
PASS  Assembly: pause control stops rotation (WCAG 2.2.2)
PASS  homepage: at most 2 videos play simultaneously — max 1
PASS  reduced motion: no automatic rotation
PASS  reduced motion: no pinned horizontal sequence
PASS  reduced motion: visitor can start rotation explicitly
PASS  reduced motion: homepage has no pinned sequence
PASS  touch: first tap selects (no navigation) — 02 / 08 — Placeholder · Trench coat
PASS  touch: second tap opens the product
PASS  touch: lineup is a horizontal swipe row

45/45 Phase 02 checks passed
```

## Phase 01 regression (`scripts/phase01-checks.mjs`)

```
PASS  route / — status 200, h1=1
PASS  route /collection — status 200, h1=1
PASS  route /shop — status 200, h1=1
PASS  route /product/jacket-001 — status 200, h1=1
PASS  route /objects — status 200, h1=1
PASS  route /design-studies — status 200, h1=1
PASS  route /design-studies/in-development — status 200, h1=1
PASS  route /design-studies/experiments — status 200, h1=1
PASS  route /archive — status 200, h1=1
PASS  route /information — status 200, h1=1
PASS  route /checkout — status 200, h1=1
PASS  route /foundation — status 200, h1=1
PASS  no horizontal overflow @375px
PASS  no horizontal overflow @390px
PASS  no horizontal overflow @768px
PASS  no horizontal overflow @1024px
PASS  no horizontal overflow @1440px
PASS  no horizontal overflow @1920px
PASS  no console errors
PASS  unknown route returns 404
PASS  default: directory opens with focus inside — focused "01CollectionThe Assembly"
PASS  default: page behind directory is inert
PASS  default: ArrowDown moves focus — → "02ShopCatalogue"
PASS  default: Escape closes and returns focus to toggle
PASS  default: directory link navigates
PASS  smooth scroll (Lenis) active by default
PASS  reduced-motion: directory opens with focus inside — focused "01CollectionThe Assembly"
PASS  reduced-motion: page behind directory is inert
PASS  reduced-motion: ArrowDown moves focus — → "02ShopCatalogue"
PASS  reduced-motion: Escape closes and returns focus to toggle
PASS  reduced-motion: directory link navigates
PASS  reduced motion: Lenis disabled
PASS  checkout: Lenis disabled (native scroll)
PASS  touch device: custom cursor disabled
PASS  desktop: custom cursor enabled
PASS  cursor hidden over text input, native text cursor shown — visible=false, cursor=text
PASS  cursor surface rule (glacier/blue/media) — {"glacier":"glacier","blue":"blue","media":"media"}
PASS  contextual cursor state (inspect)
PASS  no small text in/on DONKOR Blue

39/39 checks passed
```

## Not yet tested

- Safari / Firefox / Edge / real iOS and Android devices (Chromium only).
- Screen readers.
- Core Web Vitals on a mid-range phone / throttled network.
- Motion feel (scroll weight, selection response) — founder review on a real desktop.
