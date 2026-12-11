# DONKOR — Website Creative Revision 02

> Recorded verbatim as received from the founder on 2026-12-11. The message ended part-way
> through section 03; the remaining sections have been requested. **No creative changes are
> made until the complete brief is received.**

## 01. Project Objective

We have completed the initial functional prototype of the DONKOR website. The next stage is a creative refinement of that existing foundation, not a complete rebuild.

The current prototype has established useful functionality, but its typography, language, composition and overall atmosphere do not accurately represent the brand.

DONKOR is an art-led experimental design house operating across fashion, home design, sculpture and physical objects.

Art is the foundation. Fashion is one of its mediums.

The website should feel like an artistic experience that also functions as a sophisticated commercial platform.

Do not reduce the identity to a conventional fashion e-commerce website.

## 02. Preserve the Existing Foundation

Before making changes:

* Review the existing codebase and CLAUDE.md.
* Preserve the current working version through Git.
* Create a separate revision branch.
* Retain existing functionality wherever possible.
* Do not modify the existing live DONKOR website.
* Do not connect real payment processing.
* Do not introduce unnecessary paid services.
* Document significant implementation decisions.

The objective is to improve the experience without losing the work already completed.

## 03. Creative Philosophy

The three underlying creative themes remain:

* Against the Grain
* In Plain Sight
* Ordinary Things Out of Place

These are creative principles, not marketing slogans.

They should be communicated through imagery, composition, movement, unexpected interactions, physical objects and artistic juxtaposition.

Do not display these phrases as homepage headlines or promotional statements.

The experience should evoke curiosity, intrigue and desire

*[message ended here]*

---

## Preparation completed (Claude, 2026-12-11)

- Approved prototype preserved: branch `prototype-v01` at `6642e7b` (= `main`). `main` is left
  untouched during the revision.
- Revision work happens on branch `revision-02`. If Vercel is connected, this branch produces
  its own protected preview (only `main` and `connection-test` are excluded in `vercel.json`).

### Where the themes currently appear as visible text (to be revised once the brief is complete)

| Location | Current use |
|---|---|
| Homepage — entrance (`src/content/homepage.ts`) | "Against the Grain" as the opening headline |
| Homepage — exhibition module | "Against the grain — exhibition" label |
| Homepage / footer | "Ordinary" closing line; footer statement "Experimental Design & Supply" |
| Information page | All four phrases displayed as a typographic list |
| Site metadata (`layout.tsx`) | Page title "DONKOR — Experimental Design & Supply" |
| `/foundation` (prototype-only review page) | Phrases used as type specimens |

"Experimental Design & Supply" is not one of the three themes named in §03; whether it remains as
a descriptor is a question for the founder.
