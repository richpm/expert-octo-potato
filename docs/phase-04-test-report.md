# Phase 04 — Design Studies & Commerce · Test Report

Date: 2026-12-09 · Chromium (Playwright) · production build.

## Static checks

- typecheck, lint (0 warnings), build — pass

## Automated checks — `scripts/phase04-checks.mjs`

```
PASS  /design-studies: 200 with one h1
PASS  /design-studies/in-development: 200 with one h1
PASS  /design-studies/experiments: 200 with one h1
PASS  /archive: 200 with one h1
PASS  /objects: 200 with one h1
PASS  /information: 200 with one h1
PASS  /checkout: 200 with one h1
PASS  no overflow @375px (Phase 04 routes)
PASS  no overflow @390px (Phase 04 routes)
PASS  no overflow @768px (Phase 04 routes)
PASS  no overflow @1024px (Phase 04 routes)
PASS  no overflow @1440px (Phase 04 routes)
PASS  no overflow @1920px (Phase 04 routes)
PASS  no console errors
PASS  every editorial entry is a labelled placeholder (no invented work) — 15 entries
PASS  Archive reachable from footer, directory, Design Studies and divisions — 1,1,1,1
PASS  Objects lists only object products — object
PASS  bag starts empty
PASS  floating confirmation after Add to Bag
PASS  header count updates
PASS  confirmation does not steal focus
PASS  same size increments; new size adds a line
PASS  bag persists across visits (localStorage)
PASS  bag opens as a modal dialog with focus inside
PASS  bag panel is Glacier Blue and docked right — rgb(217, 237, 255) right=1440
PASS  bag lists two lines
PASS  quantity increases
PASS  quantity decreases
PASS  subtotal stays 'To be confirmed' without a confirmed price
PASS  remove deletes a line
PASS  Escape closes the bag and returns focus to the Bag button
PASS  directory Bag entry opens the bag
PASS  'Continue exploring' keeps the visitor on the page
PASS  checkout with empty bag shows empty state
PASS  bag → checkout
PASS  checkout uses native scroll (Lenis off)
PASS  checkout clearly labelled as prototype
PASS  market: United States · USD · English
PASS  no payment fields exist
PASS  validation: error summary focused, fields marked invalid — {"focused":true,"invalid":6,"links":6}
PASS  confirmation states no order was placed
PASS  bag cleared after completion; nothing else stored
PASS  mobile: add to bag from the bottom panel
PASS  mobile: bag panel uses the full width — 390px
PASS  mobile: bag closes when continuing to checkout
PASS  mobile: checkout fits
46/46 checks passed
```

Regression: Phase 01 39/39 · Phase 02 45/45 · Phase 03 64/64.

## What was built

- **Bag** (`src/lib/bag/store.ts`, `src/components/bag/`): local persistent store, floating
  confirmation, sliding Glacier Blue dialog, header + directory access, quantity/remove/subtotal.
- **Checkout** (`/checkout`, `src/components/checkout/`): prototype banner, US/USD/English market
  config, commerce-adapter seam, no payment fields, accessible validation, confirmation that no
  order was placed; bag emptied, form discarded.
- **Design Studies** overview, **In Development**, **Experiments**, **The Archive** — reusable
  editorial grid (`src/components/editorial/`), all entries labelled placeholders.
- **Objects** — proportional catalogue filtered to objects. **Information** — approved phrases,
  service info "to be confirmed", prototype/data statements.
- Directory and header Bag controls are now functional; obsolete PageStub removed.

## Known issues / limitations

- Prices are unconfirmed, so bag subtotal and checkout totals read "To be confirmed".
- Only the jacket is purchasable; all other products are placeholders.
- Editorial pages contain no real work until founder-approved content is supplied.

## Missing assets / information

Prices; size runs; delivery, returns, care, contact, terms and privacy copy; Design Studies,
Archive and Experiments content (images, dates, descriptions); object products.
