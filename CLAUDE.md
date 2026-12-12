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
- Brand palette (authoritative, Revision 02 §04): Phantom Black #000000 (replaces Carbon #181818) · Chalk #F1F0EA · DONKOR Blue #0066ED (final, D-015; use selectively) · Glacier Blue #D9EDFF (product environments, transitions) · Industrial Silver #B5B5B5 (supporting). Graphite #333333 is no longer in the palette. The jacket video's product environment colour is product-specific and independent of this palette (A-01).
- DONKOR Blue + small text: Chalk on #0066ED is 4.46:1, Black on #0066ED 4.12:1 — use blue only for large text (≥24px, or ≥18.66px bold), non-text UI and surfaces. Never put small functional text on, or in, DONKOR Blue.
- Typography (Revision 02 §05, "Confident"): one primary family — Inter Tight (OFL substitute for Neue Haas Grotesk, D-057). Bold, tightly spaced, moderately sized headlines; no italic serif, no decorative mono annotations.
- Language (Revision 02 §06): Collection (not Assembly), product name (not "The Artwork"), Home (not Objects); no "Under the Surface", no standalone Materials section, no Design Studies, no "Experimental Design & Supply". Do not invent names, descriptions, statements or slogans.
- Navigation (D-072, Rev 03): pinned header Index · Shop / rotating logo / Bag (n); Index = Collections, Ready-to-wear, Supply, Homeware, Shop, Archive, Information (division names provisional). Shop grid is uniform (proportional grid retired).
- Branches: Revision 02 work stays on `revision-02`. Preserve `main` and `prototype-v01`. No merge, no public deployment, no new paid services without founder approval.
- Tokens: `src/styles/tokens.css` (CSS) mirrored in `src/lib/tokens.ts` (JS). Change both together.
- Motion: one clock — GSAP ticker drives Lenis (`src/lib/motion/MotionProvider.tsx`). Lenis is off for reduced motion and on `/checkout`. Scrollable panels need `data-lenis-prevent`.
- Cursor surfaces: set `data-surface` = `chalk | black | glacier | blue | media | media-dark` on regions; contextual states via `data-cursor` (D-004). Over media the cursor is Chalk with a black edge (never inverts imagery).
- Background texture: Chalk grounds only (`[data-surface="chalk"]`, body) — never over photographs or film.
- Placeholders: always use `<Placeholder subject reason />` — never unlabelled grey boxes.
- Originals live read-only in `assets/**/originals/`; served copies/derivatives in `public/media/`. Record every file in `docs/asset-manifest.md`.
- Checks: `npm run typecheck && npm run lint && npm run build`, then `npm start` and `npm run test:e2e`.
