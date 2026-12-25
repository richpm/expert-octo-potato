# DONKOR — PROJECT INSTRUCTIONS

## Project Identity

DONKOR is an experimental luxury design house.

Never describe DONKOR as streetwear.

Core philosophy:

* Experimental Design & Supply.
* Against the Grain.
* In Plain Sight.
* Ordinary Things Out of Place.

These are internal creative themes (Creative Revision 02 §03, §06). Never display them on the website as headlines, lists or promotional statements. "Less is more, but simple is not enough" is also internal only.

## Sources of Truth

Read and respect:

* Master Creative Brief — `docs/creative-brief.md`
* Technical Development Brief — `docs/technical-brief.md` (+ `docs/technical-brief-amendments.md`)
* Founder-approved assets — `docs/asset-manifest.md`
* Recorded founder decisions — `docs/decision-log.md`
* Creative Revision 02 (current, approved) — `docs/creative-revision-02.md` · plan `docs/revision-02-plan.md`

The founder's latest explicit decision supersedes previous proposals.

## Creative Authority

The founder retains final creative authority.

Do not independently change approved:

* Typography.
* Colors.
* Logos.
* Garment designs.
* Visual compositions.
* Motion direction.
* Product presentation.
* Navigation concepts.

Suggest improvements before implementing changes outside the approved scope.

Do not confuse creative exploration with final approval.

## Asset Integrity

Never regenerate, redesign, recolor or overwrite approved visual assets.

Preserve original files.

Technical derivatives must preserve the approved appearance.

Never invent garment construction, materials, measurements, prices or inventory.

Use clearly identified placeholders for missing information.

Do not create unauthorized DONKOR logos or monograms.

## Development Discipline

Work on one approved phase at a time.

Do not implement unrelated features.

Do not rewrite working components unnecessarily.

Keep code modular, documented and maintainable.

Avoid unnecessary dependencies.

Test changes before presenting them.

Maintain a decision log and asset manifest.

## Motion & Functionality

Movement must feel weighted, precise and controlled.

Avoid excessive bounce and decorative animation.

Artistic presentation must not obstruct navigation, product information or purchasing.

Respect reduced-motion preferences and accessibility requirements.

## Production Protection

This is an independent prototype.

Never modify the existing live DONKOR website.

Never connect live payment systems, publish the prototype or change production infrastructure without explicit authorization.

Do not commit credentials or private information.

## Approval Protocol

Before beginning a new phase, obtain founder approval.

After completing a phase:

* Present the working result.
* Explain what changed.
* Identify missing assets.
* Report known issues.
* Document test results.
* Create a Git checkpoint.
* Stop and await approval.

When uncertain about a creative decision, ask rather than invent.

## Guiding Principle

DONKOR does not explain its philosophy. It demonstrates it.

The garments are the art.
The website is the exhibition.
The customer is free to explore.

---

## Working notes for this codebase (technical, non-creative)

- Stack: Next.js 15 (App Router) · React 19 · TypeScript · CSS Modules · GSAP + ScrollTrigger · Lenis.
- Brand palette (authoritative, Revision 05 §03, D-083; Rev 08 re-adds Glacier Blue #D9EDFF as a token — selection highlight only; use restricted by Rev 07 D-099 — blue only for active states / focus, purchase controls black or Chalk, neutrals White · grey ink #66655F · grey mist #9A9995 · rules #D8D7D0/#2A2A2A): Phantom Black #000000 · DONKOR Blue #0066ED · Burgundy #6B303B (no current use — the homepage strip was removed in Rev 08) · Chalk #F1F0EA (product containers) · Industrial Silver #B5B5B5 (supporting). Homepage and Shop grounds are Phantom Black. The jacket video's product environment colour is product-specific and independent of this palette (A-01).
- DONKOR Blue + small text: Chalk on #0066ED is 4.46:1, Black on #0066ED 4.12:1 — use blue only for large text (≥24px, or ≥18.66px bold), non-text UI and surfaces. Never put small functional text on, or in, DONKOR Blue.
- Typography (Revision 08 Stage 01, D-109): three SIL OFL PREVIEW families bundled locally in `src/fonts/preview/` (originals + OFL in `assets/fonts/`) — **Saira** variable (wdth 50–125, wght 100–900) for Eurostile: `--font-heading`, `.t-display` 125 %/700 uppercase, product names 112 %/500 mixed case; **Marcellus** 400 for Cenzo Flare: `--font-editorial-display`, `.t-section` mixed case, `font-synthesis: none`; **Archivo** (normal width) for GT America: navigation 13 px/500 tracked uppercase, body 400. No text below 12 px. Final commercial selection open (Eurostile / Cenzo Flare / GT America not licensed). Never extract tester fonts; never commit unlicensed fonts.
- Language (Revision 02 §06): Collection (not Assembly), product name (not "The Artwork"), Home (not Objects); no "Under the Surface", no standalone Materials section, no Design Studies, no "Experimental Design & Supply". Do not invent names, descriptions, statements or slogans.
- Navigation (D-081, Rev 05; Rev 08 D-110): ONE thin translucent black bar — Shop · Archive · Information … Bag (n) — hides on scroll down, returns on scroll up. Shop opens a FULL-WIDTH solid black editorial panel (closes on selection / Escape / outside): All · Exclusive (1/1, Limited) · Ready-to-wear (Collections, Accessories). Home Supply is withheld from the homepage, menu and Shop All (route/records kept; `supplyDepartment`). Logo = independent fixed 3D metal coin (`src/components/brand/MetalCoin.tsx`, D-082), floating free, never boxed. Homepage only: monochrome date · time (America/New_York, no location) in the bar — the Burgundy strip is removed. Bag = dark translucent right drawer (D-086). Footer: one thin band — Contact, Information, Shipping, Returns, Privacy, ©, motion stop.
- Products (D-075): one record per product in `src/content/products.ts` (line sheet); status model in `src/lib/products/types.ts`. Never invent names, prices, sizes, editions or dates — `null` renders "To be confirmed". Shop views in `src/content/shopViews.ts`. Auctions (D-077) are a browser prototype on labelled test data — not commerce.
- Homepage (Rev 08, D-111–D-113): `HomeLanding` (isolated transparent-ground rotation turned by scroll → camera push onto the collar → depth-of-field meeting with the approved film's close-up frame → the film's own pull-back to the garage photograph → hold; data in `src/content/landing.ts`, frames in `public/media/campaign/landing/`; Enter shop throughout) → `HomeSlideSwipe` (approved photographs + unaltered film stills; never the discontinued brown jacket; pinned with ≥ 3) → Shop New → Collection (shared `Catalogue` grid, `controls={false}`) → `FlagshipShop` (#flagship, shared inline PurchasePanel). The jacket product appears exactly twice on the homepage. Archive = zoom/pan canvas (D-095), supplied material only; `/archive/test` is a noindex interaction test.
- Revision 09 (D-118–D-127, `docs/revision-09-record.md`): RotationViewer poster hidden after the first canvas frame (one jacket); Archive restored on `/archive` (dense grid, labelled private-preview sample `ARCHIVE_PREVIEW_SAMPLE` in `src/content/archive.ts`, `/archive/test` retired; `data-location-tag` = verified locations only, `data-archive-label` = sample provenance); homepage: leather set only in the entrance + flagship, Slide Swipe = six other garments as plates until photographed, closing `HomeExplore` ("Against the Grain" once, D-121); hairline Shop grid + `ShopNav` secondary line; saved items (`src/lib/shop/saved.ts`, `/saved`), facets (`src/lib/shop/facets.ts` — data-backed only), density, floating filter, Notify Me (`/api/notify` 503 unless `NOTIFY_TEST_MODE=1`; never a false success); typography comparison `?type=b` (Archivo only).
- Branches: Revision 09 work is on `revision-09` (from `revision-08` @ e740e6d); Revision 08 on `revision-08` (from `revision-07` @ 7e20ecc). Preserve `main`, `review`, `prototype-v01`, `revision-02`, `revision-04`, `revision-05`, `revision-06`, `revision-07` and `revision-08`. No merge, no public deployment, no new paid services without founder approval.
- Tokens: `src/styles/tokens.css` (CSS) mirrored in `src/lib/tokens.ts` (JS). Change both together.
- Motion: one clock — GSAP ticker drives Lenis (`src/lib/motion/MotionProvider.tsx`). Lenis is off for reduced motion and on `/checkout`. Scrollable panels need `data-lenis-prevent`.
- Cursor: the custom cursor is retired (Rev 04 §04) — native pointer only. `data-surface` = `chalk | black | blue | media | media-dark` (descriptive; header tone sampling retired in Rev 05).
- Background: paper grain on Chalk grounds only; the homepage background artwork is a CONCEPT PROOF (Chalk strokes on black, `public/media/texture/background-proof-chalk.svg`, D-084) — never over photographs or film, never on Shop.
- Image sizing (D-090): composition-led, never physical garment scale — consistent gaps, no overlap, balanced proportions, whole garment visible (no unnecessary crop). Physical-scale / proportional-catalogue direction is withdrawn.
- Product imagery (D-087): uniform Chalk squares (`ProductStill`); `product.stills` = isolated still + authentic on-model alternate (hover / swipe, available RTW only). Sold out blurs and sharpens on hover; closed auctions stay blurred.
- Placeholders (Rev 08 D-112): never customer-facing. Every product sits in the ONE Shop grid (4 / 3 / 2 per row); unphotographed products show a typographic plate in the same Chalk square (`ProductStill`, `data-still="plate"`); `hasPhotography()` decides. Grid / Index toggle (index = optional view). `?preview=layout` (private, session) labels plates "photography required"; `?preview=off` clears. Sale state: `saleState(p)` (D-114). Auction labels: `AuctionPhaseLabel` reads the auction store (D-115). `<Placeholder>` remains for internal/dev surfaces only.
- Originals live read-only in `assets/**/originals/`; served copies/derivatives in `public/media/`. Record every file in `docs/asset-manifest.md`.
- Checks: `npm run typecheck && npm run lint && npm run build`, then `npm start` and `npm run test:e2e` (rev09, rev08, rev05, phase03, phase04, phase05 audit; superseded suites in `scripts/retired/`).
