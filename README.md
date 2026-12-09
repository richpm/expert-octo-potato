# DONKOR — Experimental Design & Supply

Independent website prototype V.01. **Not for public release.** No real transactions.

Read `CLAUDE.md` first. Sources of truth live in `docs/`.

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
```

Review pages: `/` (Phase 01 stand-in) and `/foundation` (tokens, typography, motion, cursor).

## Checks

```bash
npm run typecheck
npm run lint
npm run build && npm start      # production server on :3000
npm run test:e2e                # Playwright checks (needs the server running)
```

`test:e2e` writes screenshots to `review/phase-0N/` (git-ignored).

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
| 05 | Refinement | Not started |
