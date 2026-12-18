# Revision 04 — Verification, asset availability, deviations and build plan

Brief: *DONKOR — Revision 04, Master creative, functional and implementation brief* (17 Dec 2026). It supersedes conflicting instructions in Revisions 01–03.
Branch: `revision-04`, created from `revision-02` @ `6c6c22e` (Revision 03, verified as the latest implementation; working tree clean, in step with origin).
Untouched: `main`, `review`, `prototype-v01` (all `6642e7b`), `revision-02`, the existing preview and ds.velkstudio.com.

## 1. Repository state (verified 2026-12-18)

| Item | State |
|---|---|
| `origin/revision-02` | `6c6c22e` Revision 03 (matches the last report) |
| `main` / `review` / `prototype-v01` | `6642e7b` — unchanged |
| Tests at `6c6c22e` | 311 checks pass (rev03 24, rev02 41, phase01–04, phase05 audit) |
| Product data | `src/content/products.ts`: 1 real asset (jacket-001: approved charcoal-grey rotation) + 7 category placeholders (trench coat, trousers, T-shirt, hoodie, hat, belt, home object). No prices, sizes or stock are real. |

## 2. Asset availability (verified on disk, not assumed)

| Asset named in the brief | Status |
|---|---|
| Film `X8fhT.mp4` | **Present**: original `assets/campaign/originals/campaign-film-02-widescreen.mp4`, served remux without audio |
| `SSQQD.mp4` | Present as `campaign-film-01.mp4` original. Superseded and not served. |
| Jacket rotation (approved) | **Present**: `jacket-001` rotation and frame sequence, unchanged |
| IMG_9849 (side profile) | **Present**: `campaign-photo-01.jpg` |
| IMG_9725 (brown jacket) | **Present**: `campaign-photo-02.jpg`, moving to Archive context |
| `55CB1783-…jpeg` (garage, crossed arms) | **Not received**; slot stays labelled "awaiting" |
| `IMG_0806(2).webp` (white outfit) | **Not received**; slot stays labelled "awaiting" |
| Logo reference `IMG_9837(1).png` | **Not received**. The mark in use is the founder's logo `assets/brand/originals/donkor-logo.jpg` (sha `265443cf…`) via its alpha-mask derivative. It is not changed. |
| Chandelier references `IMG_0044–0048.webp` | **Not received** |
| `DONKOR_Bold_Type_Comparison.png` | **Not received** (reference only in any case) |
| ABC Monument Grotesk webfonts / licence | **Not received**. A labelled fallback is used (§4). |
| Final background artwork | **Pending** (founder). A low-contrast concept proof, labelled, is used instead. |
| Emblem for the chandelier reconstruction | **Pending** (founder) |
| Trousers and all other line-sheet product photography | **Not received**. Labelled placeholders are used. |

## 3. Deviations between the Revision 03 implementation and this brief

| Area | Revision 03 (current) | Revision 04 requirement |
|---|---|---|
| Announcement | Marquee strip | Removed entirely |
| Cursor | Custom cursor, two variants and footer comparison | Retired: native pointer, controls removed |
| Logo | Plane rotation by default; turntable as option | Y-axis upright coin only, 360°, reverse visible, still under reduced motion |
| Navigation | Index (7 entries) · Shop / logo / Bag | Shop (dropdown with departments) · Archive · Information / logo / Bag |
| Review toggles | Ambient, cursor and logo radios in footer | Developer toggles hidden publicly; only an unobtrusive motion stop |
| Footer | Full index list | Contact, information, shipping, returns, privacy, copyright, motion control |
| Typography | Inter Tight, weights 400–700 | Monument Grotesk roles: Black / Bold / Medium / Regular (fallback face labelled) |
| Film | 16:9 sized to the viewport height, nearly full-bleed | Inset with gallery margins, poster first, no overlays |
| Date / time / location box | None | Live America/New_York time; "Atlanta, Georgia" proposed |
| Collection on home | Lineup of 8 products (placeholders included) | Leather jacket + matching trousers only, still, links to RTW |
| Editorial | Horizontal pinned sequence, including the jacket rotation | Real photos, no giant pinned empty sections, no jacket spin injected |
| Homeware section | Provisional category field | Concise Home Supply discovery → Shop › Supply › Home |
| Divisions | Separate `/collection`, `/ready-to-wear`, `/supply` (inquiry form), `/homeware` | Shop › All · Exclusive · Ready-to-wear · Supply/Home; manufacturing is email-only, no form |
| Shop grid | Uniform 3-up squares with float | Per-division layouts (§06 table); filters from real categories |
| Sold-out | Blur, which clears on hover in some states | Blur that stays on hover/focus; plain status; separate "ended" state for unsold 1/1 |
| Product model | category + availability (unknown / available / sold out) | Division, style, collection, edition, authoritative status model, auction config |
| Product pages | One template (rotation for every product, or a placeholder) | Exclusive / RTW / Supply variants; rotation for RTW only |
| Auction | None | Prototype engine (2-min extended close) on labelled test data |
| Archive | Four placeholder tiles | Dense continuous-zoom grid, chronological grouping, brown jacket |
| Background | Grain only | Faint architectural/anatomical concept proof on Chalk (labelled) |

## 4. Decisions taken to proceed (pragmatic; reversible; to be shown to the founder)

- **Typography fallback.** Monument Grotesk is not available and tester fonts are not extracted. Inter Tight (OFL, already self-hosted, variable 100–900) is mapped to the four roles: Black 900, Bold 700, Medium 500, Regular 400. It is named "Private-preview fallback — not the approved face" in the code, the docs and the Information page's preview notice. Swapping in licensed files is a one-line `src` change in `src/app/fonts.ts`.
- **Product identity.** The approved charcoal-grey jacket rotation is the leather jacket's rotation (it was already treated that way in the photography brief). The line-sheet descriptors are used as *working names*; official names, SKUs, prices, sizes and editions stay `null` and render as "To be confirmed". The canonical URL is `/product/<slug>`, and the old `jacket-001` URL redirects.
- **Historical prices** ($159 hoodie, $150 Number 3, $120 shorts) are recorded as historical notes in the data and never displayed as current.
- **Auctions.** The 1/1 pieces carry *test* auction configurations, marked `test: true` and labelled on screen "Test data — not a live auction". The logic lives in a pure engine (`src/lib/auction`). Bids are local only: no payment data and no server.
- **Studio location.** "Atlanta, Georgia" is shown with America/New_York time, recorded as proposed and pending confirmation. The visitor's location is never used.
- **Routes.** `/shop`, `/shop/exclusive`, `/shop/ready-to-wear`, `/shop/supply/home`, `/product/[slug]`, `/archive`, `/information`. Old division routes redirect.
- **Branch / header alignment / breakpoints** follow the brief's suggestion (Shop · Archive · Information on the left, centred mark, Bag on the right), to be shown before any public use.

## 5. Open founder inputs (blocking final state, not this prototype)

Final background artwork; chandelier asset, emblem and timing; Monument Grotesk licence and files; any logo change; studio location confirmation; product data (official names, SKUs, prices, sizes, photos, editions, composition, care); auction settings (opening, increment, duration per piece); manufacturing email address; shipping, returns and privacy policy text; Shopify auction feasibility decision; preview workflow.

## 6. Build plan and checkpoints

1. **Foundation**: palette check, type roles + fallback, remove announcement and cursor, Y-axis logo, compact header with Shop dropdown, compact footer with motion stop, product model + statuses, routes and redirects.
2. **Homepage**: background proof, inset film, date/time/location box, collection still (jacket + trousers), editorial (real photos), Home Supply discovery. The chandelier stays a separate checkpoint: the existing proof of concept is preserved at `/prototype/chandelier`, and a written art-direction proof plan is recorded. No new chandelier/emblem artwork is invented.
3. **Shop and product pages**: unified catalogue, division layouts, real-category filters, blur rules, product page variants.
4. **Auction and Archive prototypes**; a note on Shopify/auction provider research (no sign-up, no cost).
5. **Integration review**: full test run, vitals, desktop/mobile captures, push to `revision-04` only.

## 7. Result (2026-12-18)

Implemented on `revision-04`: phases 1–4 above, plus the integration review. Decisions are recorded as D-073 to D-079.

### Tests (production build, Chromium, `npm start`)

| Check | Result |
|---|---|
| typecheck / lint / build | pass |
| `rev04-checks` (new) | 100/100 |
| `phase03-checks` (product world, rotation, panel, close-up) | 60/60 |
| `phase04-checks` (bag, checkout, archive reach, redirects) | 48/48 |
| `phase05-audit` (axe WCAG 2.2 AA incl. Shop menu / bag / size guide / checkout errors, keyboard, overflow 375–1920 on 13 routes, vitals) | 53/53 |

Vitals (lab):
- Desktop LCP is at most 108 ms.
- Mobile at slow 4G with 4× CPU: `/` 1584 ms, `/shop` 1252 ms, `/product/leather-jacket` 1444 ms.
- CLS is at most 0.003 and INP at most 72 ms everywhere.

Retired suites (`scripts/retired/`) covered behaviour this brief replaced.

### Known limitations

- Auctions are a front-end demonstration on test data (clock and state live in the browser session). This is **not** an auction system: no server validation, no payment, no notifications.
- The typeface is a fallback. The background is a concept proof. Most product media are labelled placeholders, and the Archive is mostly placeholders.
- Only Chromium was exercised. Safari/Firefox and real touch devices are still to be checked in the protected preview.
- Mobile header: Archive and Information sit in the menu panel (pragmatic choice, to be shown).
- The reverse of the coin shows the mark mirrored, as a physical coin would. Confirm this reading of "reverse visible".
- Payment not recovered within 24 hours: the listing stays closed and blurred until manually relisted or removed (D-080). Relisting and removal are manual founder actions; the prototype has no admin for them.

### Platform notes (no service connected, nothing purchased)

Shopify remains the long-term platform. Before any binding service, compare three routes:
1. A Shopify auction app from the App Store.
2. A dedicated auction provider integrated with Shopify.
3. A custom implementation: Shopify for catalogue and checkout, plus a small server for bids with server time, and a payment provider's verified payment method and off-session charge.

Each must support per-piece opening/increment/duration, the 2-minute extended close, verified payment before bidding, hidden bidder identity and count, the 24-hour recovery rule without second-place charging, and transactional notifications only.

Costs, plan requirements and terms were **not verified** from this environment, because the network allowlist blocks vendor sites. They need checking directly, with professional (legal/payments) review before launch.
