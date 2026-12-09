# Phase 01 — Foundation: Test Report

Updated after D-015 (DONKOR Blue #0066ED) and D-016 (small-text rule).

Date: 2026-12-09 · Production build (`next build` + `next start`) · Chromium (Playwright)

- `npm run typecheck`: pass
- `npm run lint`: pass (0 warnings)
- `npm run build`: pass — shared first-load JS 103 kB

## Browser checks (`npm run test:e2e`)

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

- Safari, Firefox, Edge, iOS Safari, Android Chrome on real devices (Chromium only here).
- Screen readers (VoiceOver, NVDA).
- Core Web Vitals on a mid-range phone / throttled network.
- Smooth-scroll feel and cursor weight — judgement calls that need founder review on a real desktop.
