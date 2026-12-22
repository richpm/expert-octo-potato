# DONKOR — Revision 07 record

Branch `revision-07` (from `revision-06` @ 22a625c). Decision-log entries D-098 – D-108.
This prototype is independent: nothing here changes the live DONKOR website, `main`,
`review`, `prototype-v01` or any earlier revision branch or preview.

## 1 · Previously approved decisions — kept

- Brand palette values (Phantom Black, DONKOR Blue, Burgundy, Chalk, Industrial Silver), the coin logo (D-082) and its rotation, the Burgundy studio strip (date · time, America/New_York, no location — D-096).
- One thin translucent navigation bar (Shop · Archive · Information … Bag), the Shop dropdown structure, the bag drawer (D-081, D-086, D-096).
- Line sheet records, statuses, "To be confirmed" for every unknown; demonstration sizes labelled (D-075).
- Prototype bag and checkout; auctions as labelled browser test data (D-077, D-089). Shopify stays a separate, not-yet-approved phase; no payment details are stored or processed.
- Composition-led image sizing, not physical scale (D-090). Uniform Chalk product squares; on-model alternate on hover (D-087).
- Archive zoom/pan canvas (D-095). Home Supply withheld from the homepage, dropdown and Shop All (D-096).
- Reduced motion, Lenis/GSAP single clock, accessibility rules.

## 2 · New in Revision 07

| Area | Change | Entry |
| --- | --- | --- |
| Typography | Archivo Variable (OFL), width + weight roles everywhere | D-098 |
| Colour | Blue limited to active states and focus; neutral purchase controls | D-099 |
| Rotation | Transparent-ground derivative of all 120 frames | D-100 |
| Homepage | Isolated rotation → aligned campaign reveal → hold; Enter shop throughout | D-101 |
| Journey | Swipe → Shop New → Collection → flagship → footer | D-102 |
| Flagship / PDP | One shared purchase panel and rotation; no readouts or boxes | D-103 |
| Shop / placeholders | Typographic index and plates instead of empty boxes | D-104 |
| Slide Swipe | Supplied photography only; no hold without enough images | D-105 |
| Archive / Information | Type and interface only | D-106 |
| Mobile | Lighter landing, immediate shopping, 320 px safe | D-107 |
| Tests | `rev07-checks.mjs` | D-108 |

## 3 · Superseded (and why)

- **D-091 masked build-out** (`CampaignBuild`) is replaced by the cinematic landing (§05 explicitly rejects puzzle pieces, blocks and silhouettes). Kept in git history at 22a625c.
- **D-092 placement** (flagship directly beneath the opening) → flagship now after the collection (§06).
- **D-093 pending slots** in the homepage Slide Swipe → removed (§10 no empty rectangles); the slots come back automatically as photography is supplied.
- **D-094 blue card outline** and **D-087 blue hover rules** → neutral (§03).
- **D-073 Inter Tight preview fallback** → Archivo Variable preview (§02). The ABC Monument Grotesk selection is not cancelled; the final commercial face is still open.
- **Rev 05 floating purchase panel** on the RTW product page → inline panel beside the garment (§08).
- **Archive density placeholders** (Rev 04) → hidden; data kept.
- **Rotation frame as close-up stand-in** (product spread) → removed; the slot is omitted until a close-up is supplied.

## 4 · Unchanged

Routes; line sheet; checkout flow and its validation; auction logic; bag store; size guide content; Archive canvas mechanics; Information content; footer content; header behaviour (hide on scroll down, return on scroll up); 3D logo; `/foundation` (internal palette reference — it still shows DONKOR Blue swatches by design).

## 5 · Completed functionality (verified locally)

See "Testing" in the delivery report and `scripts/rev07-checks.mjs`. In short: rendered font, colour, landing stages forwards and backwards on desktop and phone, Enter shop, journey order, jacket appears exactly twice, no customer-facing placeholders, flagship drag / swipe / keyboard / size / Add to Bag, PDP cohesion, Slide Swipe holds, Archive canvas, navigation, no overflow 320 → 1440, CLS, reduced motion.

## 6 · Landing — alignment findings and assets needed

- Desktop (garage, film 02 first frame, darker): rotation frame 0 at 0.95× — collar, zip line, raglan stripes, shoulders and hem coincide. The sleeves cannot coincide: the model's arms are crossed.
- Phones (IMG_9849, lighter, flash on white tiles): frame 27 (≈81°) at 1.376× — collar and front zip coincide; the bent arm makes the worn silhouette fuller than the hanging garment.
- A seamless garment-to-photograph match is therefore not possible with the supplied material. Implemented: a refined intermediate transition (camera move onto the measured position, radial opening from the jacket's edge, long dissolve).
- A truly seamless match needs one of: (a) a frontal on-model photograph with arms relaxed at the sides, shot at the rotation's camera height, matching frame 0; (b) the same shot with a layered file or garment matte; (c) a 360° turntable of the jacket worn in location, so any frame can hand over; (d) at minimum a higher-resolution original of the garage frame (currently 1280×720, soft when large).
- **Daytime original:** the brief mentions a lighter daytime version; none was supplied. The lighter IMG_9849 and the darker garage frame are both available for comparison: `/?campaign=profile` and `/?campaign=garage`.

## 7 · Missing assets

- Editorial photography of the wider collection (Slide Swipe has one photograph: IMG_9725).
- Product photography (isolated + on-model) for every product except the leather jacket — 17 products currently use the typographic index / plate.
- The two named but unreceived campaign photographs: white outfit (seated, white chair); garage crossed-arms still.
- Close-up photography for the jacket's product-page spread.
- Archive material and verified metadata (date, location).
- Licensed final typeface (commercial selection open; Archivo is the OFL preview).
- Product data: official names, prices, sizes, composition, care, measurements, shipping and returns terms.

## 8 · Outstanding decisions for the founder

1. Final typeface (keep Archivo, license Monument Grotesk, or another extended face).
2. Landing reference photograph per device (current: garage on desktop, profile on phones) and whether to commission the matching frontal shot.
3. Whether the Archive should show only supplied material (current) or a visible structure for future material.
4. Whether DONKOR Blue should also mark the bag count or selected sizes (currently neutral).
5. Analytics provider to measure DONKOR's real device split.

## 9 · Mobile commerce benchmarks (industry, not DONKOR data)

DONKOR has no analytics in this prototype, so the founder's 70–76 % mobile assumption is used until measured. Published industry figures:

- Salesforce, Cyber Week 2025 (global): ~78 % of traffic and ~70 % of orders from mobile ([CMSWire](https://www.cmswire.com/customer-experience/cyber-week-2025-the-rise-of-agentic-commerce-and-the-surgical-shopper)).
- Salesforce, Canada Q1 2025: 70 % of online traffic, 66 % of orders from mobile ([Retail Insider](https://retail-insider.com/retail-insider/2025/05/canadian-online-retail-sales-drop-3-in-q1-2025-salesforce-report/)).
- Statista (Salesforce data): smartphones lead traffic and order share for luxury apparel and accessories sites (Q3 2025; luxury apparel ~¾ of visits in 2023) ([Statista](https://statista.com/statistics/1416152/global-luxury-retail-traffic-and-order-share)).
- Adobe, Thanksgiving 2025 (US): 61.6 % of online spend on mobile ([Digital Commerce 360](https://www.digitalcommerce360.com/2025/11/28/thanksgiving-ecommerce-online-sales-2025/amp/)).
- Dynamic Yield device benchmarks (live dashboard) ([Dynamic Yield](https://marketing.dynamicyield.com/benchmarks/device-usage/)).

Reading: mobile traffic share commonly sits at 70–80 % in fashion; mobile order share runs lower (≈60–70 %), so checkout clarity on phones matters most. Fashion-specific figures from blogs (79–81 %) are unsourced and not relied on.

## 10 · AI imagery — recommendations only (nothing generated or implemented)

Real photography remains the preferred route. If the founder chooses to explore AI-assisted editorial imagery:

- **Use the garment as ground truth.** Work only from the approved rotation and photographs; any output must reproduce construction (raglan zips, collar snap, pocket zips, cuff zips, hem), fit, distressing, colour and hardware exactly. Reject any image that invents or simplifies a detail.
- **Prefer compositing over generation:** real garment pixels (the D-100 cutout frames or a studio shoot) placed into generated or photographed environments, with physically plausible light, shadow and occlusion — rather than models that redraw the garment.
- **Consent and disclosure:** no real person's likeness without written consent; no synthetic model presented as a real person; label AI-assisted imagery internally in the asset manifest.
- **Reference direction:** night-lit editorial location work with a single hard source (as in the garage frame), flash portraiture against architectural surfaces (as in IMG_9849), and documentary-style street work. Keep grain and colour consistent with the supplied campaign.
- **Review gate:** each image checked against the physical garment by the founder before use; keep generation prompts and source files with the manifest.
- **Replaceability:** the site already takes photographs as data — `src/content/campaign.ts` (editorial, `status: "awaiting" | "supplied"`), `src/content/landing.ts` (landing scenes, alignment), product `stills`/`media` (shop and product pages). Supplying a file and its entry replaces the typographic presentation with no component change.
