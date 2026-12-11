# DONKOR — Website Creative Revision 02

> Recorded verbatim as received from the founder. Delivered in three parts:
> Part 1 (§01–§10) received 2026-12-11 · Part 2 (§11–§19) received 2026-12-11 · Part 3 (§20–§24) and final continuation (§24–§27) received 2026-12-11. **Brief complete — 27 sections. Implementation authorised.**
> 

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

## SECTION 11 — Homepage

Replace the current text-led homepage entrance with a campaign-led artistic experience.

The homepage should communicate the world of DONKOR through imagery, objects, movement and composition.

### Opening Experience

A full-screen cinematic campaign featuring actual models and DONKOR garments.

The environment should explore controlled surrealism and ordinary activities occurring in unexpected contexts.

Possible artistic elements include:

* Familiar human activities
* Unexpected object placement
* Unusual proportions
* Physical sculptures
* Choreographed movement
* Contrasting materials
* Unfamiliar environments

These are creative possibilities, not instructions to independently generate final campaign imagery.

### Editorial Transition

Move naturally from the opening campaign into an editorial juxtaposition of garments, people, objects and artistic environments.

The transition should feel like moving through a curated body of work rather than navigating a conventional promotional landing page.

### Collection Discovery

Introduce the interactive collection experience naturally within the homepage.

Avoid excessive headings, explanations or marketing statements.

Visitors should always have direct access to Shop.

The exact campaign imagery and final homepage artwork will be supplied or approved separately.

## SECTION 12 — Chandelier Installation

Develop an experimental digital installation centered around a chandelier.

The chandelier represents traditional luxury. Its destruction and reconstruction introduce a contrasting artistic experience.

The eventual sequence consists of four stages.

### Stage 01 — Suspension

A chandelier hangs from the upper portion of the website near the DONKOR wordmark.

It continuously sways with natural pendulum-like movement.

Light and reflections may move subtly across its surfaces.

The movement exists independently of visitor interaction.

### Stage 02 — Displacement

As the visitor scrolls, the chandelier releases from its suspension and begins falling.

The movement should be connected smoothly to scroll progression.

### Stage 03 — Impact

The chandelier shatters into individual fragments.

The destruction should feel cinematic, physical and intentional rather than resembling a generic particle animation.

### Stage 04 — Reconstruction

The fragments reorganize into the eventual DONKOR symbol.

The reconstructed symbol may transition between a sculptural representation and its two-dimensional graphic identity.

### Important Restrictions

The final chandelier design and replacement logo have not been approved.

Build an isolated technical proof of concept using clearly identified temporary assets if necessary.

Do not finalize the chandelier's appearance or independently design the replacement symbol.

Its exact placement within the homepage campaign sequence remains open.

The installation must not prevent visitors from accessing the rest of the website.

Do not create an unskippable introduction.

Provide reduced-motion alternatives.

Sound, if eventually implemented, must be optional and muted by default.

Assess whether a pre-rendered image sequence, video-based approach or lightweight 3D implementation best achieves the desired quality and performance.

Do not introduce a heavy 3D environment without a demonstrated need.

## SECTION 13 — Continuous Movement

The website should feel continuously alive, including when visitors are not interacting.

There are three categories of motion.

### Ambient Motion

Movement that exists independently of the visitor.

Examples:

* Swinging chandelier
* Subtle moving illumination through the logo
* Looping campaign activity
* Natural model movements
* Slowly moving physical objects
* Shifting reflections and shadows
* Scrolling announcements

### Reactive Motion

Movement responding to visitor interaction.

Examples:

* Product rotation
* Hover transitions
* Cursor changes
* Image reveals
* Interactive material close-ups
* Scroll-controlled artwork

### Transitional Motion

Movement connecting sections and pages.

Examples:

* Smooth page transitions
* Progressive editorial reveals
* Seamless section transitions
* Navigation appearance and disappearance

The experience should be visually restrained but functionally ambitious.

Avoid making every element move simultaneously.

Motion should have rhythm, hierarchy and purpose.

Retain the smoothness and precision of the previously established motion references.

The founder particularly values websites that continue moving naturally even when the visitor is stationary.

Provide appropriate pause controls and reduced-motion alternatives.

## SECTION 14 — Collection Experience

The collection should operate as an interactive living lookbook.

The approved reference direction is the rotating model lineup from Bécane Paris.

Use a continuous horizontal arrangement of consistent, realistic models wearing DONKOR garments.

Models should initially remain stationary in natural poses.

Subtle ambient human movement may be introduced where appropriate.

Full model rotation should only begin through visitor interaction.

Do not continuously rotate every model automatically.

Interaction should allow visitors to:

* Browse the lineup smoothly.
* Focus on individual models.
* Rotate a selected model.
* Discover garment details.
* Navigate to the corresponding product.

Explore enlarged garment textures behind selected models where authentic assets are available.

The experience should feel editorial, not like a video game character-selection screen.

Do not generate final model identities independently.

Actual model photography and approved rotation assets will be supplied separately.

Retain clearly documented placeholders until then.

## SECTION 15 — Shop

Retain the proportional product-grid concept.

Product image tiles should be influenced by the actual physical dimensions and proportions of garments.

The grid should feel asymmetric but intentional.

A long coat, trousers, jacket and smaller accessory should not necessarily occupy identical visual containers.

Use actual product dimensions when available.

Temporary dimensions must be clearly documented.

The shop should include:

* Clean product imagery
* Restrained product names
* Necessary pricing information
* Smooth image transitions
* Direct product access
* Responsive layouts

Avoid unnecessary borders, cards, decorative graphics and excessive product descriptions.

Retain the ADERERROR-inspired blurred imagery treatment for sold-out products, accompanied by clear availability information.

## SECTION 16 — Product Pages

Product pages should feel like continuous editorial spreads dedicated to individual objects.

Preserve the existing interactive jacket rotation and its original supplied assets.

The product presentation should include:

* Interactive 360-degree garment presentation
* On-body photography
* Alternative angles
* Construction details
* Natural material close-ups
* A floating purchase panel

Remove the standalone Materials section.

Fabric composition and specifications should appear within product information.

Interactive close-ups may be integrated naturally into photography without creating a separate laboratory-style exhibition.

Use restrained expandable information where appropriate:

* Product Details
* Size & Fit
* Shipping & Returns

Do not invent product specifications, prices or policies.

Preserve the approved floating purchase interface on desktop and its expandable mobile equivalent.

The product itself should remain the central visual subject.

## SECTION 17 — Home

Rename Objects to Home.

Home represents DONKOR's development across:

* Home décor
* Functional household design
* Sculptural objects
* Lighting
* Physical design

This category should feel like an extension of the same design house rather than a separate unrelated brand.

Explore movement and sculptural presentation where appropriate.

The exact Home page composition remains open for further creative development.

Do not invent final products or collections.

## SECTION 18 — Archive

Retain Archive as a curated presentation of DONKOR's previous body of work.

The Archive may include:

* Previous garments
* Collections
* Campaigns
* Editorial photography
* Physical objects
* Completed artistic projects

It should function as a portfolio and historical record, not a secondary shop.

Use names, dates and contextual information only when supplied or verified.

## SECTION 19 — Remove Design Studies

Remove Design Studies from public navigation and public-facing website content.

This includes its previous In Development and Experiments subdivisions.

Preserve existing code and assets in Git where useful.

Do not permanently destroy previous work unnecessarily.

DONKOR's creative process does not need to be publicly explained through a dedicated development section.

The finished work should communicate the experimentation.

*[End of Part 2 of 3]*


## SECTION 20 — Cursor

Preserve the existing inverted cursor as the baseline.

Develop an optional adaptive cursor variation for comparison.

The alternative may include:

* Subtle size changes
* Contextual shape changes
* Directional drag indicators
* Product rotation feedback
* Magnification feedback

Retain the inverted visual effect where appropriate.

The cursor should feel precise and responsive, not excessively animated.

Do not replace the existing cursor permanently before founder review.

Maintain normal interaction behavior on touch devices and accessible alternatives.

## SECTION 21 — Bag and Checkout

Preserve the existing functional bag and simulated checkout.

Refine their appearance using the updated typography and color system.

Do not introduce unnecessary experimental behavior into essential purchasing functionality.

Maintain:

* Quantity adjustment
* Item removal
* Subtotal calculation
* Bag persistence
* Accessible controls
* Responsive layouts

Checkout remains simulated.

Do not collect real payment information or process transactions.

## SECTION 22 — Mobile Experience

Mobile should retain the artistic character of the desktop experience rather than becoming a generic storefront.

Adapt:

* Campaign presentation
* Header behavior
* Index navigation
* Announcement movement
* Collection browsing
* Product rotation
* Proportional product grids
* Floating purchase panel

Use natural touch interactions.

Avoid desktop hover dependencies.

Ensure that experimental motion does not compromise navigation, readability or performance.

## SECTION 23 — Reference Library

Continue using the previously established references selectively.

* Robyn Lynch × Kepler Interactive: Atmosphere, motion, imagery and artistic composition.
* Lusion: Advanced movement and functionality.
* Immersive Garden: Smooth, authoritative interaction.
* Bécane Paris: Interactive model lineup.
* Entire Studios: Product rotation.
* Gentle Monster: Artistic product presentation.
* ADERERROR: Sold-out image treatment.
* OUTFIT: Swift navigation, hover imagery and asymmetric layouts.
* DICH Fashion: Reactive cursor and progressive scrolling.
* Virtual Fashion Archive: Balance between stillness and movement.
* LOOMA: Repetition and visual composition.
* Acne Studios: Editorial product photography and information.
* SETTE: Large-scale moving product presentation.
* Pertex: Smooth progressive scrolling.
* Special Production Agency: Scroll-driven transitions.
* Cuberto: Inverted cursor interaction.
* VLINE: Scrolling announcement concept.

These references are individual sources of inspiration.

Do not reproduce any reference website wholesale.

The resulting experience must establish its own artistic identity.

## SECTION 24 — Technical Requirements

Retain the existing technical foundation unless a change is necessary and justified.

Continue using the established project architecture, including Next.js, React, TypeScript and the existing motion system.

Prioritize:

* Modular components
* Reusable design tokens
* Optimized media
* Responsive behavior
* Accessibility
* Smooth animation
* Progressive enhancement
* Maintainability

Preserve original supplied assets.

Do not overwrite

*[Part 3 message ended here; the founder resumed §24 in a final continuation, recorded below]*

## SECTION 24 — Technical Requirements (Continued)

Preserve original supplied assets.

Do not overwrite original footage or photography.

Use optimized derivatives where necessary.

Respect reduced-motion preferences.

Avoid unnecessary dependencies and excessive rendering complexity.

Maintain the previous performance objectives where feasible:

* LCP: 2.5 seconds or less
* INP: 200 milliseconds or less
* CLS: 0.1 or less

Test desktop and mobile layouts.

Clearly report any browsers or devices that could not be tested.

## SECTION 25 — Implementation Order

### Phase 01 — Visual Foundation

* Replace Carbon Black with Phantom Black (#000000).
* Refine typography.
* Remove unnecessary language.
* Revise header.
* Implement transparent Index.
* Add scrolling announcement.
* Update navigation structure.
* Remove Design Studies.
* Rename Objects to Home.

### Phase 02 — Page Composition

* Refine homepage structure.
* Revise Collection.
* Refine Shop.
* Rework product page composition.
* Update Home and Archive.
* Preserve bag and checkout functionality.

### Phase 03 — Motion and Interaction

* Refine ambient movement.
* Improve reactive interactions.
* Refine page transitions.
* Develop cursor comparison.
* Create chandelier technical proof of concept.

### Phase 04 — Review

Prepare a working revision for founder review.

Document:

* Completed changes
* Preserved functionality
* Temporary assets
* Unresolved creative decisions
* Technical limitations
* Performance results
* Remaining work

## SECTION 26 — Outstanding Creative Assets

The following remain subject to founder approval:

* Final DONKOR logo
* Final custom wordmark
* Campaign photography and film
* Male and female model assets
* Additional garment rotation assets
* Final chandelier design
* Final chandelier reconstruction sequence
* Announcement wording
* Final Home page artwork
* Final cursor selection
* Licensed typography assets

Do not independently resolve these decisions.

Build the website so that approved assets can be integrated efficiently when available.

Where assets are unavailable, use restrained, clearly documented temporary placeholders. Do not compensate for missing artwork by introducing excessive typography, invented brand language or unrelated visual decoration.

## SECTION 27 — Final Instruction

The existing prototype established functionality.

This revision should establish artistic character.

DONKOR should not feel like a conventional fashion store, a technology demonstration or a generic luxury website.

It should feel like a living body of work with an integrated commercial experience.

Art remains the foundation of the design house. Do not sacrifice artistic expression in favor of conventional fashion or e-commerce design.

Prioritize the approved changes rather than introducing additional creative directions.

Before implementation:

1. Confirm receipt of all 27 sections.
2. Update docs/creative-revision-02.md to reflect the complete brief.
3. Update the existing decision log and relevant project instructions, including CLAUDE.md, to reflect the approved changes.
4. Inspect the existing implementation and identify affected components.
5. Prepare a concise implementation plan.

Once the complete brief is recorded, proceed with the approved revision while respecting the outstanding creative decisions.

All Revision 02 work must remain on revision-02.

Preserve prototype-v01 and main.

Do not merge into main or modify the existing live website without explicit founder approval.

Do not make the revision publicly accessible without approval. If a protected Vercel preview is unavailable, report the limitation before deploying.

Do not introduce additional paid services without approval.

The founder wants to experience the revised website before making further major creative decisions. Prioritize delivering a cohesive, functional revision for review.

You are now authorized to begin implementation of the approved Revision 02 brief.

END OF CREATIVE REVISION 02 — SECTION 27 OF 27.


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
