# Creative Revision 02 — Review Document

Branch `revision-02` · Phase checkpoints:
- `8a94014` docs and plan
- `6656bf2` Phase 01
- `d790389` Phase 02
- `74cb6dc` Phase 03
- Phase 04: this commit

`main`, `prototype-v01` and the existing Vercel deployment are untouched. Nothing has been deployed or made public.

## 1. Completed changes

### Phase 01 — Visual Foundation

- **Palette.** Phantom Black #000000 replaces Carbon. Graphite has been removed. Tokens are updated in both `tokens.css` and `tokens.ts` (D-056).
- **Typography.** There is now one primary family: Inter Tight, the documented substitute for Neue Haas Grotesk (D-057).
  - Headlines are bold and tight, at a moderate size.
  - Product names use a confident weight (600).
  - There is no italic serif and no monospace annotation.
- **Language.**
  - "Experimental Design & Supply" is removed from the footer and titles. The homepage title is "DONKOR"; other pages use "X — DONKOR".
  - The internal themes are removed everywhere, including Information.
  - Assembly → Collection; Objects → Home.
  - "The Artwork", "Under the Surface" and the Materials section are gone.
- **Header.**
  - Layout: Index · Shop (left), logo (centre), Bag (n) (right).
  - Transparent, with no solid background.
  - Each item samples the surface behind it and switches between Phantom Black and Chalk. Over DONKOR Blue, small labels get a tight Chalk chip.
  - Hides on scroll down and returns on scroll up (D-060).
- **Announcement strip.**
  - Thin, seamless loop at constant speed.
  - Pause button; holds still on hover and focus; static under reduced motion; moves with the header.
  - Wording is temporary and factual (D-061).
- **Transparent Index.**
  - Items: Collection, Shop, Home, Archive, Information.
  - Appears over the page with no overlay, blur, darkening or scroll lock, and staggered entry.
  - Each entry adapts to what is behind it, with a knockout in the surface colour so page text never collides with it.
  - Closes on Escape, outside click or focus leaving it.
- **Design Studies** (In Development and Experiments) removed. `/design-studies*` redirects to `/archive`; the code is preserved in Git and `prototype-v01`.
- **Home.** `/home` replaces `/objects`, which redirects to it.
- **Logo.** The mark is unchanged and rendered through a single swappable `<Logo/>` component. See §4 for the reversed mark (D-059).

### Phase 02 — Page Composition

- **Homepage.** Full-screen campaign → sideways editorial juxtaposition → collection discovery. The only heading is "Collection". Shop is reachable from the header, the campaign and the collection (D-062).
- **Collection.**
  - Models stay stationary; only the selected model rotates.
  - Touch: tap to rotate, tap again to open.
  - An enlarged texture appears behind a selected model only when an authentic asset exists (D-063).
- **Shop.**
  - Proportional floor kept; floor rule and index numbers removed.
  - Captions show name and price, plus Sold out or Temporary where they apply.
  - Sold-out blur kept (D-064).
- **Product page.** A continuous spread (D-065):
  - The product name is the title.
  - 360° rotation unchanged.
  - Spread: on-body, alternative angles, material close-up with an integrated magnifier, construction detail.
  - Information: Product Details · Size & Fit · Shipping & Returns.
  - Desktop floating panel and mobile expandable bar unchanged.
- **Home and Archive.** Title plus content only: the Home catalogue and the Archive portfolio grid. Placeholders are labelled.
- **Bag and checkout.** Restyled through the new tokens and type. Behaviour is unchanged.

### Phase 03 — Motion and Interaction (D-066–D-068)

- **Ambient.**
  - Slow campaign drift and the announcement strip.
  - A site-wide "Pause ambient motion" control in the footer (persisted).
- **Reactive.**
  - Progressive reveals on the product spread.
  - Close-up magnifier, which works with mouse, touch tap and keyboard arrows.
  - Rotation on selection.
- **Transitional.**
  - A Glacier Blue panel lifts away on page navigation (not on first load; none under reduced motion).
  - Header hides and returns.
- **Cursor comparison.** The baseline inverted cursor is the default. An adaptive variant is selectable in the footer ("Cursor (review)") or with `?cursor=adaptive`. Touch devices are unaffected.
- **Chandelier.** A proof of concept at `/prototype/chandelier`, also linked from `/foundation`. The approach assessment is in `docs/chandelier-assessment.md`.

## 2. Preserved functionality

- **Jacket rotation.** Approved frames, pace, drag, inertia, keyboard and pause, all unchanged.
- **A-01 environment.**
- **Bag.** Add, quantity, remove, subtotal, localStorage persistence and accessible dialog.
- **Checkout.** Simulated; no payment details collected; no order placed.
- **Platform behaviour.**
  - Lenis on a single GSAP clock, off on `/checkout` and under reduced motion.
  - Reduced-motion alternatives throughout.
  - Native cursor over inputs.
  - noindex everywhere.

## 3. Temporary assets and placeholders

| Item | Where | Status |
|---|---|---|
| Inter Tight | All text | Substitute for Neue Haas Grotesk (licence pending) |
| Announcement wording | `src/content/announcement.ts` | Factual and temporary |
| Campaign film / photography | Homepage | Labelled placeholder |
| Juxtaposition artwork (portrait, object in context, environment, garment detail) | Homepage | Labelled placeholders |
| Model assets (male and female) | Collection | Labelled placeholders. Jacket is a temporary garment-only rotation. |
| On-body, angles, construction photography | Product spread | Labelled placeholders |
| Material close-up | Product spread | Rotation frame 000 stands in, labelled "Temporary" |
| Home artwork and products | `/home` | One labelled placeholder |
| Archive entries | `/archive` | Labelled placeholders, no names or dates |
| Chandelier geometry and reconstruction target | `/prototype/chandelier` | Neutral temporary geometry; not a design, not a symbol |
| Logo mask derivative | `public/media/brand/derivatives/` | Technical derivative of the approved logo (manifest) |

## 4. Unresolved creative decisions (founder)

1. **Reversed logo (D-059).** Over Phantom Black content (the campaign slot, the footer edge, the chandelier), the header shows the existing mark in Chalk. Without this the mark disappears on black. Approve, or specify an alternative.
2. **Announcement wording**, and whether DONKOR Blue should be used beyond the separator mark.
   - Small text cannot sit on Blue.
   - A Blue strip would need text at 18.66px bold or larger.
3. **Cursor.** Baseline or adaptive (D-067).
4. **Campaign imagery**, the homepage juxtaposition artwork, and whether the campaign is dark (the current assumption) or light. This decides the header tone over the opening.
5. **Chandelier.**
   - Design and reconstruction symbol.
   - Placement within the homepage (not placed yet).
   - Production approach (image sequence recommended).
6. **Index knockout.** When the Index opens over text, each entry sits on a tight chip in the surface colour. Confirm this is acceptable as the "subtle contrast assistance" of §10.
7. **Licensed typeface** files, plus the final logo and wordmark.
8. **Home page composition.** Left open per §17.

## 5. Technical limitations

- Only Chromium has been tested, including mobile emulation of iPhone 13 and touch. **Untested:**
  - Safari / WebKit, which matters most for the logo mask and the `-webkit-mask` fallback.
  - Firefox.
  - Real iOS and Android devices.
- The header adapts its tone from `data-surface` regions, not from pixel analysis.
  - Future campaign imagery must mark dark footage `data-surface="media-dark"`.
  - Mixed-luminance images resolve to a single tone per item.
- When a page is too short for the footer to reach the top, the header never shows the light tone there. This is by design.
- The chandelier is canvas 2D for timing and performance only. It is not representative of final visual quality.
- Vercel cannot be reached from this environment. Deployment protection for revision previews is unconfirmed, so nothing has been deployed (see §7).

## 6. Test and performance results (production build, Chromium)

- `npm run typecheck`, `npm run lint` (0 warnings) and `npm run build`: pass.
- Test suites:
  - Revision 02 checks: 21/21
  - Phase 01: 38/38
  - Phase 02: 46/46
  - Phase 03: 61/61
  - Phase 04: 46/46
  - Phase 05 audit: 49/49. This covers axe WCAG 2.2 AA on every route at 1440 and 390 plus the open states, visible focus, and no overflow from 375 to 1920.
- Small text is never set on DONKOR Blue (automated check).
- Web Vitals:

| Route | Desktop LCP / CLS / INP | Mobile (slow 4G, 4× CPU) LCP / CLS / INP |
|---|---|---|
| `/` | 72 ms / 0.000 / 40 ms | 744 ms / 0.000 / 56 ms |
| `/collection` | 52 / 0.021 / 24 | 1272 / 0.000 / 72 |
| `/shop` | 72 / 0.000 / 24 | 1272 / 0.004 / 32 |
| `/product/jacket-001` | 84 / 0.000 / 64 | 1260 / 0.018 / 72 |
| `/archive` | 72 / 0.000 / 24 | 676 / 0.000 / 96 |
| `/checkout` | 60 / 0.000 / 24 | 664 / 0.003 / 32 |

All are within the targets (LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms). No new runtime dependency was added; three font files were removed.

## 7. Remaining work

- **Founder.** Supply or approve:
  - campaign imagery and film;
  - model and rotation assets;
  - photography (on-body, angles, close-ups, construction);
  - Home artwork;
  - announcement wording;
  - licensed fonts;
  - the final logo, wordmark and chandelier design.
- **Founder.** Decide the open items in §4.
- **Preview deployment.** Waiting on founder approval and confirmation that the Vercel preview for `revision-02` is protected. Once approved, there are two options. Point the existing protected preview at Revision 02 with `git push origin revision-02:review`; this replaces the V.01 preview at donkor-preview.vercel.app and modifies the existing deployment, so it needs explicit approval. Alternatively, enable a protected preview for the `revision-02` branch in Vercel.
- **Testing.** Cross-browser and real-device testing (Safari / iOS first).

---

## Addendum — Initial Photography & Motion Integration (2026-12-11)

**Received:** film `SSQQD.mp4`, Photograph 1 (side profile, `IMG_9849`), Photograph 3 (brown jacket, `IMG_9725`).
**Not received:** Photograph 2 (white outfit, seated) and the garage crossed-arms photograph. Both render as labelled placeholders and drop in by changing one entry in `src/content/campaign.ts`.

| Area | Change |
|---|---|
| Homepage entrance | Campaign film replaces the placeholder: muted, looping, no audio track, 1:1 under the header on Phantom Black; enlarged on portrait screens. Pause button; ambient pause and reduced motion respected. Interim fallback still: the film's first frame. |
| Homepage sequence | Photograph 1 → Photograph 2 (placeholder) → jacket rotation → Photograph 3, at contrasting scales and heights; reveal on entry, slight drift. Unfilled "object" and "environment" placeholders removed from the sequence. |
| Product page (jacket) | Side profile in the alternative-angle slot; authentic crop drives the magnifier; garage photo slot labelled. Rotation, purchase panel, information unchanged. |
| Collection · Archive · Home | Unchanged. |

**Known issues:** photographs and film are low resolution for large or high-density screens (910 px, 1206 px, 960 px); the magnifier on the 460 px crop is soft at 2.5×; the film is 7.4 MB (loads only after the still, once playback starts). Safari, Firefox and real devices untested.

**Tests (production build, Chromium):** typecheck, lint, build pass · Revision 02 39/39 (13 new) · Phase 01 38/38 · Phase 02 46/46 · Phase 03 61/61 · Phase 04 46/46 · Phase 05 audit 49/49 (axe WCAG 2.2 AA, overflow, vitals). Homepage LCP: desktop 68 ms, mobile slow-4G ≈ 2.0–2.1 s (budget 2.5 s).

---

## Addendum — Revision 03: Art Direction & Website Refinement (2026-12-12)

Implemented on `revision-02` (protected preview workflow unchanged). Full record: decision log D-072.

| Area | Change |
|---|---|
| Header | Pinned; 12px navigation; compact bar; continuous logo rotation (Plane default · Turntable for comparison); surface knockouts so content never collides with labels. Announcement kept. |
| Cursor | Visible on every surface — measured pixel change Δ173–255 (of 255) on film, Chalk, Glacier, product media, dark and light photographs, black footer. |
| Homepage | Widescreen film (16:9, uncropped, gap under header, no visible pause) → Collection → editorial → Homeware → footer. Section gaps reduced. |
| Shop | Uniform square containers, media whole, product environment colour, slow float; sold-out blur kept. |
| Footer | One compact band (≈104px desktop). |
| Divisions | Collections · Ready-to-wear · Supply · Homeware (provisional names); Supply inquiry is prototype-only; Homeware is a provisional category field. |
| Texture | Faint grain on Chalk grounds only (proposal). |

**Tests (production build, Chromium):** Revision 03 24/24 · Revision 02 41/41 · Phase 01 40/40 · Phase 02 43/43 · Phase 03 61/61 · Phase 04 49/49 · Phase 05 audit 53/53 (axe WCAG 2.2 AA, overflow, vitals). Homepage LCP desktop 56 ms, mobile slow-4G 1.32 s.

**Limitations:** reference websites could not be opened from the build environment; Safari, Firefox and real devices untested; the jacket tile's photographed backdrop differs from its container by 3–4 levels of 255 at the edges.
