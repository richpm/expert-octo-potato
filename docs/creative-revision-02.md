# DONKOR — Website Creative Revision 02

> Recorded verbatim as received from the founder. Delivered in three parts:
> Part 1 (§01–§10) received 2026-12-11 · Part 2 — awaited · Part 3 — awaited.
> **Implementation does not begin until the final part is received.**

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

*[first message ended here; §03 continues below as delivered in Part 1]*

## SECTION 03 — Creative Philosophy (Continued)

The experience should evoke curiosity, intrigue and desire without explaining itself excessively.

DONKOR is an art-led design house. Art is the foundation, with fashion, home design, sculpture and physical objects as its mediums.

Do not interpret the revised direction as fashion-first. The artistic identity is equally important to the commercial experience.

The overall atmosphere should combine:

* Controlled surrealism
* Artistic experimentation
* Industrial craftsmanship
* Contemporary luxury
* Unexpected physical environments
* Editorial restraint
* Continuous movement

Avoid generic luxury templates, conventional streetwear aesthetics, excessive technical terminology and unnecessary visual decoration.

Our internal design principle is: Less is more, but simple is not enough.

This is not public-facing website copy.

## SECTION 04 — Official Color System

Replace Carbon Black with Phantom Black.

Approved palette:

* Phantom Black: #000000
* Chalk: #F1F0EA
* DONKOR Blue: #0066ED
* Glacier Blue: #D9EDFF
* Industrial Silver: #B5B5B5

Phantom Black must be pure digital black.

Chalk and Phantom Black establish the primary visual foundation.

DONKOR Blue should be used selectively rather than dominating every page.

Glacier Blue may be used for specific product environments and editorial transitions.

Industrial Silver is a supporting color.

Do not force campaign photography or artwork into this palette.

Update the existing design tokens centrally.

Preserve the original background and appearance of the supplied jacket rotation footage.

## SECTION 05 — Typography

The existing typography needs significant refinement.

The approved direction is Refined Industrial Editorial, combining restrained industrial typography with confident boldness.

Reference typefaces:

* Neue Haas Grotesk — preferred direction
* Suisse Int’l
* Neue Montreal

If licensed font files are unavailable, use an appropriate legally available substitute and document it.

The founder selected the second typography treatment explored: Confident.

Use a consistent primary type family with carefully selected weights.

Headlines should be bold, tightly spaced and moderately sized rather than unnecessarily oversized.

Product names should use medium or confident weights.

Navigation and informational text should remain clean and legible.

Avoid excessive italic serif treatments, exaggerated typography, decorative technical annotations and typography that competes with the artwork.

The artwork should lead the experience.

## SECTION 06 — Website Language

Reduce unnecessary public-facing text.

Remove language that attempts to explain the brand's creativity rather than demonstrating it.

Approved terminology changes:

* The Assembly becomes Collection.
* The Artwork becomes the actual product name.
* Under the Surface is removed.
* The standalone Materials section is removed.
* Construction & Form becomes Construction, only where necessary.
* Material Lens functionality may be integrated naturally into photography without the branded section title.
* Objects becomes Home.
* Design Studies is removed entirely.
* Experimental Design & Supply is removed from public-facing copy.

Against the Grain, In Plain Sight and Ordinary Things Out of Place are internal creative themes, not promotional statements.

Remove their current presentation as headlines and lists, including on the Information page.

Use direct, functional language wherever text is necessary.

Do not invent collection names, product descriptions, artistic statements or campaign slogans.

## SECTION 07 — Logo and Identity

The DONKOR identity is currently undergoing a separate redesign.

The preferred exploration includes:

* Interlocking vertebrae as a potential primary symbol.
* Stacked vertebrae as a potential secondary symbol.
* Bold, extended industrial typography.

The replacement identity is not finalized.

Continue using the existing DONKOR logo until approved replacement assets are supplied.

Do not independently generate, redesign or finalize the logo.

Build the logo component so that the future identity can be replaced easily without restructuring the website.

## SECTION 08 — Header

The approved desktop header composition is:

Left: Index / Shop
Center: DONKOR logo
Right: Bag (0), with the actual bag count reflected dynamically.

The logo should have a confident but controlled scale.

The header should:

* Disappear naturally while scrolling downward.
* Return when scrolling upward.
* Adapt its foreground contrast to the content behind it.
* Remain visually lightweight.
* Avoid unnecessary solid backgrounds.

Maintain accessibility and usability throughout these transitions.

## SECTION 09 — Scrolling Announcement

Introduce a thin, continuously moving horizontal announcement strip at the top of the website.

This is inspired by the scrolling headline treatment previously used by VLINE.

Movement should be smooth, seamless and uninterrupted during normal operation.

The announcement strip should support:

* Collection announcements
* Release dates
* Availability
* Upcoming projects
* Other meaningful updates

Final wording has not been approved.

Use a clearly documented temporary announcement during development.

Do not use invented promotional language.

DONKOR Blue may be tested for this component as a selective brand accent.

Provide accessible pause functionality and reduced-motion behavior.

The announcement strip should integrate with the header's scroll behavior.

## SECTION 10 — Transparent Index

Do not use a full-screen navigation overlay.

The approved Index should appear directly over existing page content.

Navigation items:

* Collection
* Shop
* Home
* Archive
* Information

The underlying campaign or artwork should remain visible and continue moving where appropriate.

The Index should:

* Open with smooth, staggered typography.
* Adapt to the background for readability.
* Close through outside interaction or Escape.
* Avoid unnecessary darkening or background blur.
* Feel integrated into the existing composition.

Only introduce subtle contrast assistance when required for legibility.

*[End of Part 1 of 3]*

<!-- PART 2 -->

<!-- PART 3 -->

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

### Founder answers (2026-12-11)

1. Remove "Experimental Design & Supply" from public-facing brand language, including the footer
   and browser-tab title. Use DONKOR alone for the homepage title. Other pages may use functional
   titles such as Collection — DONKOR.
2. Existing Vercel preview: https://donkor-preview.vercel.app. Deployment protection and the
   revision-branch preview are not yet confirmed. Do not modify the existing deployment or
   introduce additional paid services without approval.
