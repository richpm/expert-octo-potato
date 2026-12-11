# Creative Revision 02 — Implementation Plan

Brief: `docs/creative-revision-02.md` (27 sections, complete). Branch: `revision-02` only.
`main` and `prototype-v01` stay untouched. Nothing is deployed or made public by this work.

This is a refinement, not a rebuild: the stack, motion clock (GSAP ticker → Lenis),
bag store, commerce adapter, rotation viewer and product data are kept.

## Affected components

| Area | Files | Change |
|---|---|---|
| Tokens | `src/styles/tokens.css`, `src/lib/tokens.ts` | Phantom Black #000000 replaces Carbon; Graphite removed; type scale reduced; surface `carbon` → `black` |
| Type | `src/app/fonts.ts`, `globals.css` (`.t-display/.t-editorial/.t-annotation`) | One family (Inter Tight, substitute for Neue Haas Grotesk); no italic serif, no mono annotations |
| Metadata | `src/app/layout.tsx`, page `metadata` | Homepage title "DONKOR"; functional titles "X — DONKOR"; tagline removed |
| Header | `components/navigation/SiteHeader*` | Index · Shop / logo / Bag (n); transparent; hide on scroll down, show on scroll up; adaptive contrast from `data-surface` |
| Index | same | Transparent layer over content (no overlay, no blur, no inert page lock); staggered type; Escape + outside click close |
| Announcement | new `components/navigation/Announcement*`, `content/announcement.ts` | Thin seamless marquee, pause control, static under reduced motion, moves with header |
| Logo | `components/brand/Logo*` | Unchanged mark; single swap point; reversed display on black surfaces (proposal, see D-059) |
| Navigation data | `content/navigation.ts`, `SiteFooter` | Collection, Shop, Home, Archive, Information; footer without tagline |
| Removed | `app/design-studies/**`, `content/studies.ts` (studies only) | Routes removed; redirects in `next.config`; code preserved in Git |
| Renamed | `app/objects` → `app/home` | Objects → Home; `/objects` redirects |
| Homepage | `content/homepage.ts`, `components/home/*` | Campaign → editorial juxtaposition → collection discovery; Shop always reachable; themes removed |
| Collection | `components/assembly/*` → lineup | Living lookbook: stationary row, rotate on interaction, focus, link to product |
| Shop | `components/catalogue/*`, `app/shop` | Proportional grid kept, no cards/borders, sold-out blur kept |
| Product | `app/product/[slug]`, `components/product/*` | Product name title; Under the Surface / Materials / Material Typography removed; continuous spread; Product Details · Size & Fit · Shipping & Returns accordions; rotation + purchase panel kept |
| Home / Archive / Information | `app/home`, `app/archive`, `app/information` | Reduced text; themes list removed |
| Bag / Checkout | `components/bag/*`, `components/checkout/*` | Restyle only; behaviour unchanged |
| Motion | `components/motion/*`, new page transition | Ambient / reactive / transitional; pause controls |
| Cursor | `components/cursor/*` | Baseline kept; adaptive variant behind a comparison toggle |
| Chandelier | isolated route `/prototype/chandelier` (unlinked from navigation, noindex) | Technical proof of concept with temporary geometry |
| Tests | `scripts/phase0*-checks.mjs` | Updated to Revision 02 structure; new `revision02-checks.mjs` |

## Phases (§25)

1. **Visual Foundation** — tokens, type, language removal, header, Index, announcement, navigation, Design Studies removal, Objects → Home. Checkpoint commit.
2. **Page Composition** — homepage, Collection, Shop, product page, Home, Archive, bag/checkout restyle. Checkpoint commit.
3. **Motion & Interaction** — ambient/reactive/transitional motion, cursor comparison, chandelier proof of concept. Checkpoint commit.
4. **Review** — all checks, axe, vitals, responsive; `docs/revision-02-review.md`; screenshots. Stop for founder review.

## Constraints carried through every phase

- No invented names, copy, specifications, prices, policies, collections or dates — labelled placeholders only.
- Approved assets unmodified (jacket video A-01, rotation frames, logo file).
- Small text never on DONKOR Blue. Reduced motion respected everywhere. Touch never depends on hover.
- No new runtime dependencies unless a need is demonstrated.
- Performance targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
