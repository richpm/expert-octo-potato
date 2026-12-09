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
| D-014 | 2026-12-09 | Motion starting values: feedback 200ms, panel 450ms, editorial 800ms; non-overshooting curves only; Lenis lerp 0.085. Reduced motion → native scroll, 0ms transitions, no pinned horizontal sequences. | Adopted — tunable | Tech Brief §04, §20 |

## Open questions for the founder

1. ~~D-007 DONKOR Blue~~ — resolved by D-015 (#0066ED).
2. **D-008** Jacket background approach — (1) CSS gradient matching the video's falloff, (2) plus left/right edge feather, or (3) supply a flat-background / alpha version.
3. Logo motion file — approved for use (where?) or reference only? It briefly obscures letters ("D–NKOR"), which conflicts with "recognizable and undistorted".
4. Vector logo master (SVG/AI/PDF).
5. Jacket accuracy — source filename indicates a generated video; confirm back distressing, hem belt tab and zip details match the physical garment.
6. Jacket rotation pacing is uneven (quarter-turns ≈ 94/60/67/79 frames). For drag rotation, select frames by measured angle (no pixel changes)? Requires approval in Phase 03.
7. ~~Private GitHub repository~~ — connected (D-018).
8. Robyn Lynch × Kepler Interactive reference URL.
9. Assembly: jacket entry as labelled placeholder figure, or "garment only" rotation?
10. Proportional catalogue: which dimension stays true to scale, and the cap for extreme shapes?
