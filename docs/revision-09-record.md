# DONKOR — Revision 09 record

Branch `revision-09` (from `revision-08` @ e740e6d). Private prototype — not production, no live payments, no notification service connected. Decisions D-118 – D-127 (`docs/decision-log.md`).

## Section checklist

| § | Request | Result |
| --- | --- | --- |
| 00 | Preserve; before screenshots | Rev 08 baseline captured before any change (desktop 1440 + iPhone 13, 8 pages; rotation at 0/90/180/270/360°). Logo, 3D coin, navigation architecture, date / time, auction + purchase logic, entrance, Slide Swipe mechanics, product structure unchanged. |
| 01 | Archive restoration (highest priority) | Done on `/archive` itself (D-119): dense grid, chronology groups ("Undated" until dates are verified), filter, every desktop / touch interaction, floating label, details on selection. Sample content clearly labelled. `/archive/test` retired. |
| 02 | Double jacket | Fixed (D-118) on the PDP and homepage flagship; tested at every listed state, including slow load and failure. |
| 03 | Homepage rebalance | Done (D-120): jacket only in the entrance and flagship; new closing exploration; direct shop route kept. |
| 04 | Header / navigation | Reviewed: full-width panel, Accessories reachable, Home Supply absent, date / time kept, hide / return on scroll kept. Added the compact secondary category line inside shopping (D-123). The logo bar was not restyled (approved, D-110). |
| 05 | Entrance | Shorter (420 / 300 svh), less blur (8 / 3 px), smoothed scrub, reverse continuous. No daytime photograph exists to test. Enter shop present throughout. |
| 06 | Slide Swipe | Re-selected for diversity (six garments, six proportions). **Imagery insufficient** — plates stand in; exact shots listed in §09 below. Pin / reverse / swipe / keyboard / skip unchanged. |
| 07 | Typography | One shared heading system for Shop New + Collection; System A kept; ONE comparison System B (`?type=b`). Fonts confirmed loaded via `document.fonts` (tests). |
| 08 | Editorial context | "Against the Grain" used once, small (D-121). No descriptions, materials, construction or locations invented — none are on file. |
| 09 | Photography | No imagery created or altered. Shoot list below. |
| 10 | Shop grid | Continuous hairline grid, 4 / 3 / 2 per row, aligned captions, name · price · availability · Notify me (D-123). |
| 11 | Shopping features | Saved, count, density, floating filter + drawer, Notify Me (D-124, D-125). Notify Me is honest-fail without a backend. |
| 12 | PDP | Save + Notify me row; plate de-duplicated; size guide, add to bag, information groups as before. Rotation only on the jacket. |
| 13 | 1/1 | Exhibition swipe + large entries kept; auction logic unchanged; no Notify / restock on 1/1. |
| 14 | Mobile | No overflow at 320 / 390 / 430 / 768 / 1024 / 1440 / 1920 on nine pages; archive touch gestures; floating filter inside the safe area. |
| 15 | Launch refinements | Bag verified (empty, add, quantity, subtotal, remove, checkout handoff, continue shopping). Customer-facing preview text inventoried below — not hidden. |

## Testing

- `npm run typecheck`, `npm run lint`, `npm run build` — pass.
- `scripts/rev09-checks.mjs` — 100/100 against `npm start` with no notification backend; Notify Me test mode verified separately with `NOTIFY_TEST_MODE=1` (accept, duplicate, consent refusal).
- Full `npm run test:e2e` on the final build: rev09 100/100 · rev08 87/87 · rev05 128/128 · phase03 60/60 · phase04 48/48 · phase05 audit 53/53 (axe WCAG 2.2 AA, Core Web Vitals; `/shop` mobile at slow 4G / 4× CPU: LCP 1.3 s, CLS 0.000, INP 80 ms). Assertions encoding Rev 08 behaviour that Rev 09 deliberately changed were updated (shop category line, unified headings, Notify Me, tile facts, `/archive/test` → `/archive`). Fixed during testing: a no-op filter tap remounted the grid (INP 208 → 80 ms); swipe plate link names (axe); 320px tools-row overflow.
- **Simulated, not physical:** all touch tests use Chromium device emulation (iPhone 13 profile). Only Chromium is installed here — **no WebKit / Safari or Firefox testing was possible**. Real-device checks on iPhone Safari remain required.

## Typography

| Role | System A (site) | System B (comparison, `?type=b`) |
| --- | --- | --- |
| Main headings | Saira 125 % / 700, caps | Archivo 125 % / 800, caps |
| Section titles, plates | Marcellus 400, mixed case | Archivo 100 % / 300, mixed case |
| Product names | Saira 112 % / 500 | Archivo 100 % / 500 |
| Navigation, body, prices | Archivo | Archivo |

All three are SIL OFL, bundled locally. Licensed Eurostile / Cenzo Flare / GT America are still not supplied. B answers "are three families needed?" — it removes two font files (≈ 127 KB).

## §09 Photography shoot list

| Garment | Photograph required | Orientation | Site section | Composition |
| --- | --- | --- | --- | --- |
| Spaghetti button-down shirt | Full-length look, worn | Portrait 2:3 | Slide Swipe 1; PDP alternate | Daylight, whole figure, garment centred, plain ground |
| Waxed all-over print denim | Environmental, worn | Landscape 3:2 | Slide Swipe 2; Collection | Wide, daylight, figure small in a real location, print legible |
| Number 3 wool sweater (1/1) | Isolated product still | Square 1:1 | Slide Swipe 3; 1/1 exhibition; grid | Whole garment on Chalk-coloured ground, even light |
| Wool shimmer scarf | Accessory, worn | Portrait 4:5 | Slide Swipe 4; Accessories | Close, shoulders up, shimmer visible in daylight |
| Alpaca wool hoodie | Material detail | Landscape 5:4 | Slide Swipe 5 | Macro of the alpaca surface and a seam |
| Baby ringer tee | Silhouette | Portrait 2:3 | Slide Swipe 6 | Figure against a light wall, hard daylight shadow |
| All 16 unphotographed products | Isolated still + on-model alternate | Square 1:1 (+ 4:5 alternate) | Shop grid, PDP | Whole garment, uniform ground and light, matched scale of framing |
| Four 1/1 pieces | Editorial photograph | Portrait 4:5 | 1/1 exhibition entries | One per piece, distinct location |
| Leather jacket | Daylight / lighter campaign frame | Landscape 16:9 | Entrance (test vs garage) | Same set-up as the garage film, daytime |
| Archive | Original archive photographs | Any | `/archive` | With verified date and location for each |

## Notify Me — requirements to connect

1. Choose a provider (Shopify "back in stock" app or Klaviyo back-in-stock flows).
2. Supply credentials as Vercel environment variables (never committed), and implement `deliver()` in `src/app/api/notify/route.ts`, keyed by product + variant.
3. Use double opt-in, availability-only consent (wording in `NotifyMe.tsx`), and deletion after the message.
4. Publish the privacy policy (Information → Privacy is "To be confirmed").
5. Map products to Shopify variants. Sizes must be verified first, since the current sizes are demonstration data.

## Customer-facing preview text (required before launch)

- "Working name" on product pages: official names are needed.
- "demonstration sizes" and "(demonstration)" in the PDP, bag and checkout: verified sizes are needed.
- "Price to be confirmed" on all products: prices are needed.
- "Test data" and auction test figures on 1/1 pieces: real auction terms are needed.
- "Prototype · no payment is taken": the bag note stays until checkout is real.
- "Private preview — sample … not archival history": the Archive sample needs real archive photographs.
- "© 2026 DONKOR · Private preview" in the footer.
- Information rows reading "To be confirmed": contact, shipping, returns, privacy and terms need verified policies.

## Prioritised launch checklist

**Required before launch**
1. Product data: official names, prices, verified sizes with measurements, materials, care and inventory (Shopify).
2. Shopify checkout handoff connected, replacing the prototype checkout. Payments stay with Shopify only.
3. Policies: privacy, terms, shipping and returns, plus contact details.
4. Product photography for the 16 plated products, at minimum the isolated stills.
5. Notify Me provider connected, or the feature hidden until it is.
6. Real auction terms for the 1/1 pieces, or the auction prototype disabled.
7. Real-device Safari testing on iOS and macOS.
8. Licensed fonts, or a decision to keep the OFL preview families (A or B).
9. Remove the preview disclosures listed above once the data exists.

**Important creative**
1. Slide Swipe photography (the shoot list above).
2. Archive photographs with verified metadata, replacing the sample.
3. Typography decision: A or B.
4. Against the Grain scope and an approved collection name.
5. A daylight entrance frame, if wanted.

**Optional post-launch**
1. Customer accounts, so saved items sync across devices.
2. Size and colour filters, once the data exists.
3. Analytics, to verify the mobile-traffic assumption (D-107).
