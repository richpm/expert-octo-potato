# DONKOR — website prototype

Independent website prototype — Revision 05 (branch `revision-05`; earlier revisions preserved on their own branches). **Not for public release.** No real transactions.

Read `CLAUDE.md` first. Sources of truth live in `docs/`.

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
```

Routes (Revision 05): `/` · `/shop` · `/shop/exclusive` (`/one-of-one`, `/limited`) · `/shop/ready-to-wear` (`/collections`) ·
`/shop/supply/home` · `/product/{slug}` (18 line-sheet products) · `/archive` · `/information` · `/checkout` (simulated) ·
`/foundation` (prototype-only review) · `/prototype/chandelier` (isolated proof of concept).
Former routes redirect: `/shop/ready-to-wear/standalone`, `/collection`, `/ready-to-wear`, `/supply`, `/homeware`, `/home`, `/objects`, `/product/jacket-001`, `/design-studies*`.

## Private review preview (Vercel)

Revision 02 is **not deployed** by this work (founder instruction: no public access without approval;
deployment protection for revision previews not yet confirmed). Only the `review` branch deploys (see `vercel.json`); `main` never deploys. Each push to `review`
updates the preview. Previews are protected by Vercel Authentication — no custom domain is
connected. Update the preview with: `git push origin main:review`.

## Checks

```bash
npm run typecheck
npm run lint
npm run build && npm start      # production server on :3000
npm run test:e2e                # Playwright checks (needs the server running)
```

`test:e2e` runs the Revision 02 checks (`scripts/rev02-checks.mjs`), the Phase 01–04 checks and the Phase 05 audit (axe-core, Web Vitals, responsive sweep); screenshots go to `review/phase-0N/` (git-ignored).

## Structure

```
assets/            originals (read-only) and structured asset folders — see docs/asset-manifest.md
docs/              briefs, amendments, decision log, asset manifest, phase reports
public/media/      served copies / technical derivatives
src/app/           routes (App Router)
src/components/    brand, cursor, layout, motion, navigation, placeholder
src/content/       structured content (navigation, products, rotation manifests)
src/lib/           tokens (JS mirror) and motion system
src/styles/        tokens.css — design-token source of truth
scripts/           automated checks; scripts/assets/ reproducible asset derivatives
```

## Phase status

| Phase | Scope | Status |
|---|---|---|
| 01 | Foundation | Approved (D-017) |
| 02 | The DONKOR World | Approved (D-026) |
| 03 | Product Experience | Complete (D-039) — review at end |
| 04 | Design Studies & Commerce | Complete (D-044) — review at end |
| 05 | Refinement | Complete (D-049) |
| Rev 02 · 01 | Visual Foundation | Complete (D-055–D-061) |
| Rev 02 · 02 | Page Composition | Complete (D-062–D-065) |
| Rev 02 · 03 | Motion & Interaction | Complete (D-066–D-068) |
| Rev 02 · 04 | Review | Ready for founder review — `docs/revision-02-review.md` |
