# DONKOR — Revision 08 record

Branch `revision-08` (from `revision-07` @ 7e20ecc). Private Vercel preview only; `main`, `review`, `prototype-v01` and every earlier revision branch untouched. Nothing is published to production; no live payment, no paid service, no change to deployment protection.

Decisions: D-109 – D-117 (`docs/decision-log.md`). Files: `docs/asset-manifest.md` ("Revision 08 assets").

Status key: **COMPLETED** — implemented, rendered and inspected on desktop and phone (emulated), tests pass. **PARTIALLY COMPLETED** — implemented with a stated limit. **BLOCKED — ASSET REQUIRED** — the layout exists; the missing material is listed. **NOT IMPLEMENTED** — not done, with the reason.

## 1 · Checklist

### Stage 01 — Typography & global system
| Item | Status | Notes |
| --- | --- | --- |
| Main headings (Eurostile Extended Bold) | COMPLETED — substitute | **Saira** variable, 125 % width / 700, uppercase (SIL OFL). |
| Editorial headlines (Cenzo Flare) | COMPLETED — substitute | **Marcellus** 400, mixed case (SIL OFL). The closest legal flared display serif found; Cenzo Flare's high-contrast flare is softer here. |
| Product names (Eurostile Medium) | COMPLETED — substitute | Saira 112 % / 500, mixed case. |
| Navigation (GT America Medium) | COMPLETED — substitute | Archivo, normal width / 500, 13 px (was 11 px), tracked uppercase. |
| Body (GT America Regular) | COMPLETED — substitute | Archivo 100 % / 400. |
| Not a weight change of the old face | COMPLETED | Three different families; verified in `document.fonts` and computed styles. |
| Selective uppercase, spacing, line height, margins | COMPLETED | Uppercase only for headings, navigation, controls; names and editorial titles mixed case; 11 px text raised to 12 px site-wide. |
| Logo preserved, not recreated in type | COMPLETED | Metal coin unchanged. |
| Phantom Black · DONKOR Blue · Glacier Blue | COMPLETED | Glacier #D9EDFF token (selection highlight); blue only for active rule / focus. |
| Burgundy strip removed, monochrome date · time in the header | COMPLETED | |

### Stage 02 — Header
| Item | Status | Notes |
| --- | --- | --- |
| Logo floats free with breathing room, no box, no text beneath | COMPLETED | Landing stage starts below the header band. |
| Date / time without Atlanta | COMPLETED | America/New_York time, no location shown. |
| Separation between header and homepage | COMPLETED | |
| Full-width editorial Shop menu (All · Exclusive 1/1, Limited · Ready-to-wear Collections, Accessories) | COMPLETED | Home Supply removed. Archive / Information / Bag stay in the bar. |
| Smooth open / close; links, keyboard, mobile, closing | COMPLETED | Clip-path reveal; Escape, outside click, choice; ArrowDown opens with focus inside; phone menu scrolls. |

### Stage 03 — Homepage landing
| Item | Status | Notes |
| --- | --- | --- |
| No jacket superimposed on the model | COMPLETED | The isolated jacket and the worn jacket never appear together as two silhouettes. |
| 1 Discovery · 2 Scroll rotation | COMPLETED | |
| 3 Transition — camera moves to a feature, seamless connection | PARTIALLY COMPLETED | The camera pushes onto the collar / centre zip; the film is shown at its own close-up frame on the same feature; a brief depth-of-field pull joins them. Stopped halfway it reads as a focus pull on the collar, not two mismatched silhouettes. **Not pixel-seamless**: the isolated jacket is open, the worn one closed on a crossed-arm model. |
| 4 Reveal — pull back to the full campaign photo, hold, reverse | COMPLETED | Uses the approved film's own pull-back (frames 144 → 288), held, reversible. |
| Garage primary; tiled wall for details | COMPLETED | Garage = landing; tiled wall = Slide Swipe / PDP. |
| Lighter daytime original | BLOCKED — ASSET REQUIRED | None exists in the supplied material. |
| Photography easy to replace | COMPLETED | `src/content/landing.ts` (paths, counts, anchors). |
| Enter Shop visible throughout | COMPLETED | Tested at 8 scroll positions, desktop + phone. |
| Lighter mobile version | COMPLETED | Square film, fewer frames, smaller depth of field, 400svh. |
| Reduced motion | COMPLETED | Final photograph, still. |
| Intermediate frames inspected | COMPLETED | Sequence sheets delivered. |

### Stage 04 — Slide Swipe, Shop New, Collection
| Item | Status | Notes |
| --- | --- | --- |
| Order header → intro → reveal → Slide Swipe → Shop New → Collection → flagship → footer | COMPLETED | |
| Horizontal sequence moving with scroll, reversible; mobile swipe; skip; no trapping | COMPLETED | Pinned on desktop (5 items); native swipe on phones. |
| No overlap, intentional spacing | COMPLETED | One row height, one gap. |
| No discontinued brown jacket | COMPLETED | Removed (stays in the Archive). |
| Editorial photography of the wider collection | BLOCKED — ASSET REQUIRED | Only the leather look has been photographed; the swipe uses IMG_9849 plus three unaltered film stills. |
| Shop New / Collection image-led, uniform, names, prices when confirmed, hover photo, touch-friendly | PARTIALLY COMPLETED | Uniform squares, names, prices/status, hover alternate where an on-model photo exists. All garments shown there are unphotographed → typographic plates. |
| Jacket only twice | COMPLETED | Landing + flagship; not repeated in Shop New / Collection. The Slide Swipe's campaign photographs show the jacket worn, because no other editorial photography exists. |

### Stage 05 — Shop grid
| Item | Status | Notes |
| --- | --- | --- |
| 4 per row desktop, 3 tablet, 2 mobile | COMPLETED | Tested at 1440 / 1024 / 900 / 390 / 320. |
| Consistent containers; names and prices under the image | COMPLETED | |
| Secondary image on hover | PARTIALLY COMPLETED | Works for the jacket; other products have no photography. |
| Available / sold-out states | COMPLETED | Sold-out blur + sharpen on hover; closed auctions stay blurred. |
| Filters ALL OUTERWEAR PANTS TOPS KNITWEAR SHORTS ACCESSORIES | COMPLETED | With counts. |
| Text index as an optional view | COMPLETED | Grid / Index toggle. |
| Private preview mode with approved temporary imagery | PARTIALLY COMPLETED | `?preview=layout` labels each plate "Layout demonstration · photography required". No approved temporary imagery exists for other products, so none is shown (nothing invented, jacket not duplicated). |

### Stage 06 — Product pages, 1/1, Archive
| Item | Status | Notes |
| --- | --- | --- |
| Warm off-white ground, black type, black button | COMPLETED | Unchanged. |
| Model / construction photos side by side | COMPLETED | Directly beneath the purchase. Garage on-body photo still awaiting. |
| Larger rotation, slider removed (accessible), drag and touch kept | COMPLETED | Range in focus order, visible only while focused. |
| Less empty space; editorial photos closer to purchase | COMPLETED | Forced full-screen section removed. |
| Black → off-white transition intentional | PARTIALLY COMPLETED | The header bar over Chalk is translucent black and the page changes ground at the top edge; no new transition was designed beyond the reduced spacing — founder review requested. |
| Belt availability contradiction | COMPLETED | "Not yet on sale — sizes to be confirmed" (single sale state). |
| 1/1 image-led swipe at top, vertical entries, auction kept | PARTIALLY COMPLETED | Structure done; all four pieces are unphotographed (typographic plates). |
| Number 3 auction status single source | COMPLETED | Verified before and after its test clock ends. |
| Archive zoom / pan / cursor zoom / drag / pinch / overview with multiple photos | COMPLETED | Separate test route `/archive/test` (6 images). |

### Stage 07 — QC
| Item | Status | Notes |
| --- | --- | --- |
| Consistency review | COMPLETED | Screenshots inspected at every stage. |
| Functional tests | COMPLETED | `scripts/rev08-checks.mjs` + updated earlier suites. |
| Widths 320 – 1920 | COMPLETED (emulation) | No horizontal overflow on 10 routes at 8 widths. Physical devices not tested. |
| E-commerce readiness list | COMPLETED | §4. |

## 2 · Fonts and where they are used

| Role | Reference | Preview face (licence) | Where |
| --- | --- | --- | --- |
| Main headings | Eurostile Extended Bold | Saira 125 % / 700 (OFL) | Page titles (SHOP, 1/1, ARCHIVE), SHOP NEW, PDP / flagship product name, Shop menu departments |
| Editorial headlines | Cenzo Flare | Marcellus 400 (OFL) | Section titles (Collection, Information sections), Exclusive group heads, plate category labels |
| Product names | Eurostile Medium | Saira 112 % / 500 (OFL) | Grid captions, index rows, bag lines |
| Navigation | GT America Medium | Archivo 100 % / 500, 13 px (OFL) | Bar, filters, Grid / Index, footer, controls |
| Body | GT America Regular | Archivo 100 % / 400 (OFL) | Descriptions, product information, prices |

## 3 · Assets required

1. Editorial photography of the wider collection (Slide Swipe).
2. Isolated still + on-model photograph for each of the 16 unphotographed products.
3. Editorial photography for the four 1/1 pieces.
4. Garage crossed-arms still (PDP on-body slot) and white-outfit photograph (awaiting).
5. For a fully seamless landing join: an on-model frame with the jacket worn open (or arms down) matching the rotation, or a higher-resolution film master (current 1280×720).
6. A lighter daytime campaign original, if one exists.
7. Licensed webfonts if the references are to be used: Eurostile Extended / Medium, Cenzo Flare, GT America.
8. Product data: official names, prices, sizes, composition, care, measurements, stock.

## 4 · E-commerce readiness (nothing here is connected)

| Area | State in this prototype |
| --- | --- |
| Shopify | Not connected. Integration kept separate (no store credentials, no Storefront API). |
| Checkout | Browser prototype only (`/checkout`); no payment processed or stored. |
| Pricing | Every price "To be confirmed" (none supplied); jacket sizes are demonstration sizes. |
| Inventory | Not modelled beyond listed status; no stock counts. |
| Auctions | Labelled browser test data, not commerce. |
| Customer service | Contact email not supplied. |
| Shipping / Returns / Privacy | Pages exist with placeholder text; terms not supplied. |
| Tax, currency, markets | Single default market (USD) for display; no tax logic. |

## 5 · Technical limitations and tests not performed

- All device testing is **browser emulation** (Playwright Chromium: iPhone 13, desktop widths, CDP touch for pinch). No physical iPhone, Android, iPad or Safari/Firefox test was performed.
- Landing meeting point is a soft focus pull, not a pixel match (see Stage 03).
- The landing streams ~2.5 MB (desktop) / ~1.2 MB (phone) of film frames progressively; the first frame is LCP-prioritised. Slow-network behaviour was not measured on a real connection.
- Lighthouse / Core Web Vitals were not re-measured for Rev 08.
- Screen readers (VoiceOver, NVDA) were not used; axe WCAG 2.2 AA runs in `phase05-audit`.

## 6 · Test results (local production build, `npm start`)

| Suite | Result |
| --- | --- |
| `npm run typecheck` · `npm run lint` · `npm run build` | Pass |
| `scripts/rev08-checks.mjs` (new) | 89 / 89 |
| `scripts/rev05-checks.mjs` (updated where Rev 08 changed behaviour) | 128 / 128 |
| `scripts/phase03-checks.mjs` (menu check updated) | 60 / 60 |
| `scripts/phase04-checks.mjs` | 48 / 48 |
| `scripts/phase05-audit.mjs` (axe WCAG 2.2 AA, keyboard, CLS) | 53 / 53 |

Found and fixed during QC: inactive "Index" control contrast (axe), 1 px overflow at 320 px (flagship rotation track), Archive zoom jumping near the map edge (the clamp now keeps the overview margin while zoomed), phone Shop filters widening the page.

Visual evidence (local, not committed): `review-08/` — landing sequences (desktop, phone), Slide Swipe sheet, desktop + phone screenshots of home, menu, Shop, product, 1/1, belt, and a scroll recording of the homepage (forward, swipe, reverse).
