# Phase 05 — Refinement · Test Report

Date: 2026-12-10 · Chromium (Playwright) · production build.

## Audit — `scripts/phase05-audit.mjs`

```
PASS  axe WCAG 2.2 AA: / @1440
PASS  axe WCAG 2.2 AA: /collection @1440
PASS  axe WCAG 2.2 AA: /shop @1440
PASS  axe WCAG 2.2 AA: /product/jacket-001 @1440
PASS  axe WCAG 2.2 AA: /product/placeholder-02 @1440
PASS  axe WCAG 2.2 AA: /objects @1440
PASS  axe WCAG 2.2 AA: /design-studies @1440
PASS  axe WCAG 2.2 AA: /design-studies/in-development @1440
PASS  axe WCAG 2.2 AA: /design-studies/experiments @1440
PASS  axe WCAG 2.2 AA: /archive @1440
PASS  axe WCAG 2.2 AA: /information @1440
PASS  axe WCAG 2.2 AA: /checkout @1440
PASS  axe WCAG 2.2 AA: /foundation @1440
PASS  axe WCAG 2.2 AA: directory open
PASS  axe WCAG 2.2 AA: bag open
PASS  axe WCAG 2.2 AA: size guide open
PASS  axe WCAG 2.2 AA: checkout with errors
PASS  axe WCAG 2.2 AA: / @390
PASS  axe WCAG 2.2 AA: /collection @390
PASS  axe WCAG 2.2 AA: /shop @390
PASS  axe WCAG 2.2 AA: /product/jacket-001 @390
PASS  axe WCAG 2.2 AA: /product/placeholder-02 @390
PASS  axe WCAG 2.2 AA: /objects @390
PASS  axe WCAG 2.2 AA: /design-studies @390
PASS  axe WCAG 2.2 AA: /design-studies/in-development @390
PASS  axe WCAG 2.2 AA: /design-studies/experiments @390
PASS  axe WCAG 2.2 AA: /archive @390
PASS  axe WCAG 2.2 AA: /information @390
PASS  axe WCAG 2.2 AA: /checkout @390
PASS  axe WCAG 2.2 AA: /foundation @390
PASS  keyboard: visible focus indicator on every tab stop (/) — 0/60 without ring
PASS  keyboard: visible focus indicator on every tab stop (/product/jacket-001) — 0/60 without ring
PASS  keyboard: visible focus indicator on every tab stop (/checkout) — 0/60 without ring
PASS  keyboard: visible focus indicator on every tab stop (/design-studies) — 0/60 without ring
PASS  material typography fits its stage on every product (375, 1440)
PASS  vitals / desktop: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 104 · CLS 0.000 · INP 40
PASS  vitals /collection desktop: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 144 · CLS 0.000 · INP 48
PASS  vitals /shop desktop: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 128 · CLS 0.000 · INP 48
PASS  vitals /product/jacket-001 desktop: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 156 · CLS 0.001 · INP 80
PASS  vitals /design-studies/in-development desktop: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 108 · CLS 0.004 · INP 48
PASS  vitals /checkout desktop: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 64 · CLS 0.000 · INP 32
PASS  vitals / mobile (slow 4G, 4× CPU): LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 864 · CLS 0.001 · INP 56
PASS  vitals /collection mobile (slow 4G, 4× CPU): LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 1632 · CLS 0.004 · INP 72
PASS  vitals /shop mobile (slow 4G, 4× CPU): LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 1564 · CLS 0.003 · INP 48
PASS  vitals /product/jacket-001 mobile (slow 4G, 4× CPU): LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 1396 · CLS 0.002 · INP 56
PASS  vitals /design-studies/in-development mobile (slow 4G, 4× CPU): LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 824 · CLS 0.001 · INP 48
PASS  vitals /checkout mobile (slow 4G, 4× CPU): LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms — LCP 784 · CLS 0.065 · INP 40
PASS  no horizontal overflow @375px on all 13 routes
PASS  no horizontal overflow @390px on all 13 routes
PASS  no horizontal overflow @768px on all 13 routes
PASS  no horizontal overflow @1024px on all 13 routes
PASS  no horizontal overflow @1440px on all 13 routes
PASS  no horizontal overflow @1920px on all 13 routes
53/53 checks passed
```

Web Vitals are lab measurements: desktop unthrottled; mobile = 390×844 @3×, 150 ms RTT,
1.6 Mbps, 4× CPU slowdown, cache disabled. INP is measured from real interactions in the run
(directory toggle, first in-page button, scroll). Field data will differ.

## Full regression

| Suite | Result |
|---|---|
| Phase 01 — foundation | 39/39 |
| Phase 02 — DONKOR World | 45/45 |
| Phase 03 — Product Experience | 64/64 |
| Phase 04 — Design Studies & Commerce | 46/46 |
| Phase 05 — audit | 53/53 |

typecheck · lint (0 warnings) · build — pass.

## Changes in Phase 05

- CLS: transform pinning under Lenis + fine pointer (D-046).
- LCP: lighter served poster, same approved frame (D-046).
- Material Typography fit-to-width (D-047).
- axe-core dev dependency + audit script; test:e2e runs all suites.

## Browser compatibility

Only Chromium is installed in this environment. Not tested: Safari/WebKit (macOS, iOS), Firefox,
Samsung Internet, real touch devices. Features relied on and their support: native `<dialog>`
(all current browsers), CSS `mask-image` (prefixed for WebKit — included), `color-mix()`,
`inert`, `100svh/dvh`, `aspect-ratio`, WebP. Manual check recommended before approval,
especially the A-01 colour match in Safari.

## Known issues

- Colour-pipeline differences may make the environment seam visible on some displays (A-01).
- Mobile rotation is small because the frame is shown whole (no crop decision made).
- Prices/sizes/stock unconfirmed → bag and checkout totals read "To be confirmed".
- Logo moving light and sound not implemented (D-048).
