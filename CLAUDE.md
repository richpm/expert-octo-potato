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
- Brand palette (authoritative, Revision 05 §03, D-083; use restricted by Rev 07 D-099 — blue only for active states / focus, purchase controls black or Chalk, neutrals White · grey ink #66655F · grey mist #9A9995 · rules #D8D7D0/#2A2A2A): Phantom Black #000000 · DONKOR Blue #0066ED (highlights, active states, purchasing controls) · Burgundy #6B303B (complementary; homepage studio strip) · Chalk #F1F0EA (product containers) · Industrial Silver #B5B5B5 (supporting). Glacier Blue is REMOVED. Homepage and Shop grounds are Phantom Black. The jacket video's product environment colour is product-specific and independent of this palette (A-01).
- DONKOR Blue + small text: Chalk on #0066ED is 4.46:1, Black on #0066ED 4.12:1 — use blue only for large text (≥24px, or ≥18.66px bold), non-text UI and surfaces. Never put small functional text on, or in, DONKOR Blue.
- Typography (Revision 07 §02, D-098): Archivo Variable (SIL OFL, bundled locally `src/fonts/preview/archivo-latin-wdth-wght.woff2`, axes wdth 62–125 / wght 100–900) is the PREVIEW face — final commercial selection open (Monument Grotesk licence still not supplied; Inter Tight unused). Roles via tokens `--wd-*` / `--fw-*`: `.t-display` 125 %/800 uppercase · `.t-section` 118 %/700 · `.t-name` 106 %/560 · navigation/controls 112 %/600 tracked uppercase · body 100 %/400–500. Never extract tester fonts; never commit unlicensed fonts.
- Language (Revision 02 §06): Collection (not Assembly), product name (not "The Artwork"), Home (not Objects); no "Under the Surface", no standalone Materials section, no Design Studies, no "Experimental Design & Supply". Do not invent names, descriptions, statements or slogans.
- Navigation (D-081, Rev 05): ONE thin translucent black bar — Shop · Archive · Information … Bag (n) — hides on scroll down, returns on scroll up; no departmental menus on pages. Shop dropdown (closes on selection): All · Exclusive (1/1, Limited) · Ready-to-wear (Collections, Accessories) — Rev 06 D-096. Home Supply is withheld from the homepage, dropdown and Shop All (route/records kept; `supplyDepartment`). No Standalone garments. Logo = independent fixed 3D metal coin (`src/components/brand/MetalCoin.tsx`, D-082). Homepage only: thin Burgundy strip (date · time, America/New_York; no location — D-096). Bag = dark translucent right drawer (D-086). Footer: one thin band — Contact, Information, Shipping, Returns, Privacy, ©, motion stop.
- Products (D-075): one record per product in `src/content/products.ts` (line sheet); status model in `src/lib/products/types.ts`. Never invent names, prices, sizes, editions or dates — `null` renders "To be confirmed". Shop views in `src/content/shopViews.ts`. Auctions (D-077) are a browser prototype on labelled test data — not commerce.
- Homepage (Rev 07, D-101–D-105): `HomeLanding` (isolated transparent-ground rotation turned by scroll → aligned campaign photograph reveal → hold; scenes + alignment in `src/content/landing.ts`; Enter shop throughout) → `HomeSlideSwipe` (supplied editorial photos only; pinned only with ≥ 3) → Shop New → Collection (typographic index for unphotographed garments) → `FlagshipShop` (#flagship, shared inline PurchasePanel). The jacket appears exactly twice on the homepage. Archive = zoom/pan canvas (D-095), supplied material only.
- Branches: Revision 07 work is on `revision-07` (from `revision-06` @ 22a625c). Preserve `main`, `review`, `prototype-v01`, `revision-02`, `revision-04`, `revision-05` and `revision-06`. No merge, no public deployment, no new paid services without founder approval.
- Tokens: `src/styles/tokens.css` (CSS) mirrored in `src/lib/tokens.ts` (JS). Change both together.
- Motion: one clock — GSAP ticker drives Lenis (`src/lib/motion/MotionProvider.tsx`). Lenis is off for reduced motion and on `/checkout`. Scrollable panels need `data-lenis-prevent`.
- Cursor: the custom cursor is retired (Rev 04 §04) — native pointer only. `data-surface` = `chalk | black | blue | media | media-dark` (descriptive; header tone sampling retired in Rev 05).
- Background: paper grain on Chalk grounds only; the homepage background artwork is a CONCEPT PROOF (Chalk strokes on black, `public/media/texture/background-proof-chalk.svg`, D-084) — never over photographs or film, never on Shop.
- Image sizing (D-090): composition-led, never physical garment scale — consistent gaps, no overlap, balanced proportions, whole garment visible (no unnecessary crop). Physical-scale / proportional-catalogue direction is withdrawn.
- Product imagery (D-087): uniform Chalk squares (`ProductStill`); `product.stills` = isolated still + authentic on-model alternate (hover / swipe, available RTW only). Sold out blurs and sharpens on hover; closed auctions stay blurred.
- Placeholders (Rev 07 §10, D-104): never customer-facing. Unphotographed products use the typographic index (`IndexList`) or plate (`data-exhibit-plate`); `hasPhotography()` decides. `<Placeholder>` remains for internal/dev surfaces only.
- Originals live read-only in `assets/**/originals/`; served copies/derivatives in `public/media/`. Record every file in `docs/asset-manifest.md`.
- Checks: `npm run typecheck && npm run lint && npm run build`, then `npm start` and `npm run test:e2e` (rev07, rev05, phase03, phase04, phase05 audit; superseded suites in `scripts/retired/`).
