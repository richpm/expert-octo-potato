# DONKOR — Decision Log

The founder's latest explicit decision supersedes earlier proposals.
Status: **Approved** (founder decision) · **Adopted** (taken from an approved brief) · **Proposal** (awaiting approval) · **Open** (decision needed).

| ID | Date | Decision | Status | Source |
|---|---|---|---|---|
| D-001 | 2026-12-09 | Phase 01 — Foundation authorised, including the font substitutes (D-003) and the cursor surface rule (D-004). | Approved | Founder |
| D-002 | 2026-12-09 | Stack: Next.js 15 App Router, React 19, TypeScript, CSS Modules + central tokens, GSAP/ScrollTrigger, Lenis. No UI/commerce template libraries. | Adopted | Tech Brief §01 |
| D-003 | 2026-12-09 | Temporary substitute typefaces (OFL-1.1, self-hosted): Monument Extended → **Archivo** (wdth 125, wght 800); Editorial New Italic → **Instrument Serif Italic**; Neue Montreal → **Inter Tight**; monospace → **JetBrains Mono**. Not final; typography must not be finalised against these. | Approved (temporary) | Founder / Tech Brief §03 |
| D-004 | 2026-12-09 | Cursor surface rule: invert only over Chalk/Carbon; solid Carbon over Glacier; solid Chalk over DONKOR Blue; outline + label over product media. Prevents off-palette colours (blue→amber, glacier→brown) and visible recolouring of garment imagery. | Approved | Founder |
| D-005 | 2026-12-09 | Jacket rotation: browser-compatible MP4 derivative created by stream copy (no re-encode). All 301 decoded frames verified identical (framemd5). Silent AAC track (max −84 dB) omitted; `faststart` set. Original .mov preserved read-only. | Approved | Founder |
| D-006 | 2026-12-09 | Logo (raster JPEG) displayed unmodified; CSS frames the mark's bounding box and applies `mix-blend-mode: multiply` to drop the white ground on light/blue surfaces. Not usable on Carbon until a vector/transparent master is supplied. Moving-light treatment deferred (not Phase 01 scope). | Adopted (technical) | Creative Brief §07 |
| D-007 | 2026-12-09 | DONKOR Blue: working value #1649E8 vs **#0066ED** (logo motion file). | Closed — superseded by D-015 | — |
| D-008 | 2026-12-09 | Jacket video background integration recorded as amendment A-01 (Phase 03). Solid-colour match is not seamless (spatial falloff ≈ #B8D6ED–#C1DEF8). Approach pending. | Recorded · approach **Open** | Founder |
| D-009 | 2026-12-09 | Archive is one destination reachable from multiple paths. Objects = purchasable physical products; Experiments = creative studies. | Adopted | Tech Brief §02 |
| D-010 | 2026-12-09 | Navigation includes **Shop** (Collection, Shop, Objects, Design Studies, Archive, Information, Bag). Headline face Monument Extended (not Druk). | Adopted — confirm | Tech Brief §03, §05 |
| D-011 | 2026-12-09 | Directory "controlled chaos" composition: staggered per-entry indents (≥1024px), oversized extended labels with italic serif annotations, Glacier preview pane. | **Proposal** | Claude |
| D-012 | 2026-12-09 | `/foundation` is a prototype-only review route (tokens, type, motion, cursor). Remove before production migration. | Adopted (technical) | Claude |
| D-013 | 2026-12-09 | Routes for Phases 02–04 exist as labelled stubs so navigation is fully testable. No content invented. | Adopted (technical) | Claude |
| D-015 | 2026-12-09 | **DONKOR Blue finalised as #0066ED** — authoritative primary brand colour, not provisional. Replaces #1649E8 in the creative brief, technical brief, CLAUDE.md and design tokens. Secondary colours unchanged. The jacket video's product environment colour (A-01) stays independent of the brand palette. No further colour exploration. | **Approved** | Founder |
| D-016 | 2026-12-09 | Accessibility consequence of D-015 (colour unchanged): Chalk on #0066ED = 4.46:1, Glacier 4.25:1, Carbon 3.49:1 — below AA 4.5:1 for small text. Rule: DONKOR Blue carries only large text (≥24px, or ≥18.66px bold), surfaces, focus rings and non-text UI. Applied: primary-button hover → Graphite; text selection → Carbon; colour swatches show captions on Chalk. Enforced by an automated check. | Adopted (technical) | WCAG 2.2 AA (Tech Brief §20) |
| D-017 | 2026-12-09 | **Phase 01 — Foundation approved** (incl. D-015/D-016 colour update). Phase 02 begins only after the private GitHub repository connection is confirmed (founder instruction). | **Approved** | Founder |
| D-018 | 2026-12-09 | Version control connected to private GitHub repository `richpm/expert-octo-potato` (branch `main`). Push verified by fetching back and comparing trees. Git tags could not be pushed from this session (refused by the session's git proxy); local tags `phase-01` / `phase-01-approved` mark the checkpoints and commit IDs are recorded here: Phase 01 checkpoint `9457be2`, approved `9d5f3c4`. | Done | Founder |
| D-019 | 2026-12-09 | Phase 02 authorised. Assembly uses the approved jacket rotation as a TEMPORARY garment-only presentation; permanent direction remains independently rotating miniature realistic human models wearing DONKOR garments. No models or garments generated. | Approved | Founder |
| D-020 | 2026-12-09 | Assembly: 8 entries (jacket + 7 labelled placeholder figures). Hover/focus selects (figure rises, neighbours step back and dim, labelled backdrop slot for material imagery); touch: tap selects, second tap opens; vertical scroll drives the lineup sideways on desktop, swipe on mobile; pause control; reduced motion = paused, no pinning. Placeholders do not rotate (no assets). | Adopted — review | Creative Brief §09 / Claude |
| D-021 | 2026-12-09 | Proportional catalogue: real-world proportions at one shared physical scale (not relative area); real aspect ratio always preserved; min/max limits scale whole frames; tiles stand on a shared floor line with uneven spacing. Demonstration measurements documented in docs/demonstration-values.md. | Approved direction · execution for review | Founder |
| D-022 | 2026-12-09 | Jacket poster frame: frame 1 extracted losslessly (PNG master, lossless WebP served — pixel-identical). Required for video posters (Tech Brief §21); not the rotation frame-sequence extraction, which still awaits confirmation. | Adopted (technical) — confirm | Tech Brief §21 |
| D-023 | 2026-12-09 | Homepage: temporary modular composition (7 modules, Tech Brief §07) configured in src/content/homepage.ts; opening artwork and installation are labelled placeholder slots. Typography uses the brief's approved example compositions. | Temporary · for review | Founder / Claude |
| D-024 | 2026-12-09 | Header gains a direct "Shop" link beside Index (direct shopping access). | **Proposal** | Claude |
| D-025 | 2026-12-09 | Playback budget: max 2 videos play at once; videos load only when playback is requested (preload none + poster). | Adopted (technical) | Tech Brief §21 |
| D-026 | 2026-12-09 | Phase 02 approved. Phases 03–05 authorised to run consecutively without per-phase approval; GitHub checkpoint after each phase; stop only for a genuine technical blocker or major unresolved creative decision. | Approved | Founder |
| D-027 | 2026-12-09 | Header "Shop" link kept (closes D-024). | Approved | Founder |
| D-028 | 2026-12-09 | Jacket poster still (frame 1) approved as loading image (closes D-022). | Approved | Founder |
| D-029 | 2026-12-09 | Frame extraction for interactive rotation approved: 90–120 frames chosen by rotation angle, duplicates excluded. | Approved | Founder |
| D-030 | 2026-12-09 | A-01 approach: test a matching CSS background gradient plus subtle edge blending, without modifying or concealing the garment. | Approved for testing | Founder |
| D-031 | 2026-12-09 | Jacket keeps the descriptive name "Charcoal-grey distressed jacket" as a temporary placeholder; official name to follow. | Approved | Founder |
| D-032 | 2026-12-09 | Assembly, proportional catalogue and homepage compositions retained for the complete-website review. | Approved | Founder |
| D-033 | 2026-12-09 | Rotation frame sequence: 238 unique frames found (duplicates removed); angles estimated from visual anchors (front 1, profile ≈95, back ≈155, profile ≈221) with motion-proportional spacing; 120 frames at 3° targets (max error 1.13°). Served as WebP q92 at 910×512 (PSNR ≥ 43.9 dB) plus 640×360 mobile set; pixels, framing and proportions unchanged. Reproducible from the read-only master via `scripts/assets/extract-rotation-frames.py`. | Adopted (technical) | D-029 |
| D-034 | 2026-12-09 | Rotation viewer: auto-rotation replays the source video's own frame timeline, so the approved (uneven) speed is preserved; drag with exponential settle (no bounce); slider + Pause/Play as keyboard/touch alternatives; paused off-screen and for reduced motion; "angles estimated" stated in the interface. | Adopted — review | Tech Brief §11 |
| D-035 | 2026-12-09 | A-01 result: an elliptical radial gradient fitted to the measured background field (all frames, garment excluded; mean fit error 0.96 RGB levels) surrounds the frame; 14 % left/right edge feather only (garment never within 20.7 % of either side); top/bottom untouched. Measured seams in Chromium: top 1.1, bottom 0.9, left 0.5, right 0.4 RGB levels (mean). Video/frames unmodified. Real-device check (Safari/iOS colour pipeline) still required. | **Test — for founder review** | D-030 |
| D-036 | 2026-12-09 | Product World architecture (all 8 products): 01 The Artwork (Living Artwork: product environment, rotation, oversized type placed outside the frame so it never conceals the garment) → 02 Under the Surface (Glacier) → 03 Construction & Form (Chalk) → 04 Product Information; background cross-fades between sections; section index in the reserved right column. | Adopted — review | Tech Brief §10 |
| D-037 | 2026-12-09 | Material Lens built and demonstrated on a labelled neutral calibration target (not a textile); Material Typography uses a labelled placeholder hatch fill with five behaviour presets labelled as artistic interpretation, none assigned to the jacket; Deconstructed shows five generic slot types only, explicitly "nothing here describes this garment's construction". | Adopted (placeholders) | Tech Brief §12–§14 |
| D-038 | 2026-12-09 | Purchase panel: desktop fixed compact panel in a column the page reserves (never over imagery or content); mobile bottom bar expanding upward, safe-area aware; steps aside at the footer; below header/directory in z-order. Jacket shows a labelled demonstration size run (XS–XL); price remains "to be confirmed" (no invented price); placeholders not purchasable. | Adopted — review | Tech Brief §15 |
| D-039 | 2026-12-09 | Phase 03 — Product Experience complete; pushed to GitHub. Proceeding to Phase 04 under D-026. | Done | — |
| D-014 | 2026-12-09 | Motion starting values: feedback 200ms, panel 450ms, editorial 800ms; non-overshooting curves only; Lenis lerp 0.085. Reduced motion → native scroll, 0ms transitions, no pinned horizontal sequences. | Adopted — tunable | Tech Brief §04, §20 |

## Open questions for the founder

1. ~~D-007 DONKOR Blue~~ — resolved by D-015 (#0066ED).
2. ~~D-008 Jacket background approach~~ — gradient + side feather tested (D-030/D-035); review on real devices.
3. Logo motion file — approved for use (where?) or reference only? It briefly obscures letters ("D–NKOR"), which conflicts with "recognizable and undistorted".
4. Vector logo master (SVG/AI/PDF).
5. Jacket accuracy — source filename indicates a generated video; confirm back distressing, hem belt tab and zip details match the physical garment.
6. ~~Rotation pacing~~ — frames selected by estimated angle (D-029/D-033).
7. ~~Private GitHub repository~~ — connected (D-018).
8. Robyn Lynch × Kepler Interactive reference URL.
9. ~~Assembly jacket entry~~ — resolved by D-019.
10. ~~Proportional catalogue rule~~ — resolved by D-021.
11. Official product name for jacket-001 — to be supplied (D-031).
12. Jacket price (or authorisation for a labelled demonstration price) — the bag and checkout show "to be confirmed" until supplied.
13. Material behaviour preset for the jacket (weight / stretch / rigid / layered / distressed) — none assigned.
