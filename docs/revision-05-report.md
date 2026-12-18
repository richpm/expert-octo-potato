# Revision 05 — implementation report

Branch `revision-05` (from `revision-04` @ 6bfda1a). Founder brief: "DONKOR — REVISION 05",
2026-12-18, implemented without reapproval as instructed. The reference package (ZIP, 15 visual
references, master-brief file) was **not available**; nothing from it is used.
Decisions: `docs/decision-log.md` D-081 – D-089. Assets: `docs/asset-manifest.md` (Revision 05 assets).

## What changed

| Area | Revision 05 |
| --- | --- |
| Palette | Glacier Blue removed everywhere; Burgundy #6B303B added; homepage and Shop grounds Phantom Black; DONKOR Blue on SHOP NEW, active states, bag count, Add to Bag and Checkout. |
| Type | Compact heavyweight scale (h1 ≤ 44px, monument ≤ 60px), uppercase Black headings; Inter Tight still the labelled private-preview fallback for Monument Grotesk. |
| Header | One thin translucent black bar (Shop · Archive · Information … Bag), hides on scroll down / returns on scroll up; dropdown closes on selection; Supply → Home Supply; Standalone garments removed; Shop pages lose their departmental menu. |
| Logo | Independent fixed 3D metal coin built from the approved mark (21 stacked layers, satin silver faces, gunmetal edge), turning about Y with a visible thick edge and mirrored reverse. |
| Strip | Homepage only: thin centred Burgundy strip — date · live time · Atlanta, GA (America/New_York, provisional). |
| Homepage | Unframed edge-to-edge X8fhT film (4:5 centred crop on mobile) → SHOP NEW → authentic photography row → Collection row → concise Home Supply → one-line footer. Background proof in Chalk strokes at 0.11 on black. |
| Shop | All 4/row (2 mobile) · Exclusive 1/row grouped 1/1 → Limited · RTW featured row + 2/row · Home Supply 4/row, no prices. Uniform Chalk squares. |
| Photography | Jacket isolated on Chalk (technical cutout of the approved still) with hover / focus cross-fade to the authentic on-model photograph; swipe on touch. Sold out sharpens on hover; closed auctions stay blurred. |
| Bag | Dark translucent blurred right drawer (≈ 1/3 desktop, 88vw mobile), thumbnails, quantity, remove, subtotal + blue Checkout pinned at the bottom, Continue shopping, Close; scroll preserved. |
| Archive | Floating location tag on hover / focus / tap — verified metadata only (none supplied, so none shown). |

## Tests (production build, Chromium)

`npm run typecheck` ✓ · `npm run lint` ✓ · `npm run build` ✓ · `npm run test:e2e`:

| Suite | Result |
| --- | --- |
| `scripts/rev05-checks.mjs` (new; replaces rev04, retired) | 141 / 141 |
| `scripts/phase03-checks.mjs` | 60 / 60 |
| `scripts/phase04-checks.mjs` (bag assertions updated to Rev 05) | 48 / 48 |
| `scripts/phase05-audit.mjs` (axe WCAG 2.2 AA, keyboard, overflow, vitals) | 53 / 53 |

Visual review: desktop 1440 × 900 and iPhone 13 screenshots of home, Shop (all views), product page,
open menu, bag drawer and the coin at 8 rotation angles (`review-05/`, not committed).

## Known limitations

- **Logo** is a CSS construction from the 800px mask: edge-on, the stacked layers read as fine
  ridges, and the silver is a CSS gradient, not a rendered material. A production master
  (vector, or a rendered transparent 3D sequence) is needed for the final object.
- **Fonts:** licensed ABC Monument Grotesk not supplied — Inter Tight fallback.
- **Background artwork** remains a concept proof.
- **Photography:** only the leather jacket has real imagery; every other product shows a labelled placeholder. The jacket's Chalk still is a technical cutout, temporary until isolated product photography arrives.
- **Archive location tags** render nothing until verified locations are supplied.
- **Sold-out sharpen-on-hover** is verified by test on a simulated sold-out tile: no product in the line sheet is currently sold out.
- **Commerce:** prices, sizes, stock and terms are unconfirmed; checkout and auctions are prototypes on labelled test data — no payment processing.
- **Chandelier** deferred (proof of concept kept at `/prototype/chandelier`, not integrated).
