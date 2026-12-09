# DONKOR — Asset Manifest

Originals are stored read-only under `assets/**/originals/` and are never overwritten.
Served copies and technical derivatives live in `public/media/` (or alongside originals in a non-`originals` folder) and must preserve the approved appearance.

| File | Purpose | Source | Approval | Restrictions | Licence | SHA-256 |
|---|---|---|---|---|---|---|
| `assets/products/jacket-001/originals/jacket-001-rotation-approved.mov` | Approved charcoal-grey distressed jacket rotation — master | Founder upload 2026-12-09 (original name `…generated_video1.mov`) | Approved | Never modify. Garment-only asset — not an Assembly figure. Not a source for material close-ups. | DONKOR | `340ae744…9ee3` |
| `assets/products/jacket-001/rotation/jacket-001-rotation.mp4` | Browser playback derivative (D-005) | Stream copy of the master; silent audio omitted; faststart | Approved (derivative) | Frame-identical to master (301/301 framemd5). | DONKOR | `5e57eebb…9947` |
| `public/media/products/jacket-001/jacket-001-rotation.mp4` | Served copy of the derivative | Copy | Approved (derivative) | Used from Phase 02 (catalogue, Assembly, homepage, product stub) — temporary garment-only presentation. | DONKOR | `5e57eebb…9947` |
| `assets/products/jacket-001/rotation/jacket-001-poster-f001.png` | Video poster — frame 1, lossless (D-022) | ffmpeg single-frame extraction from master | Derivative — confirm | Pixel-identical to frame 1. | DONKOR | `4032e134…7bf` |
| `public/media/products/jacket-001/jacket-001-poster.webp` | Served poster | Lossless WebP of the PNG (verified identical) | Derivative — confirm | — | DONKOR | `da76fd77…fa9` |
| `assets/brand/originals/donkor-logo.jpg` | Official DONKOR logo (raster) | Founder upload 2026-12-09 (`Bazaart_2026-11-20_120405.jpeg`) | Approved | 1254×1254 JPEG, black on white, soft raster edges, no transparency. Vector master requested. | DONKOR | `265443cf…8072` |
| `public/media/brand/donkor-logo.jpg` | Served copy of logo | Byte-identical copy | Approved | Display rules: D-006. | DONKOR | `265443cf…8072` |
| `assets/brand/originals/donkor-logo-motion.mp4` | Logo motion video | Founder upload 2026-12-09 | **Role unconfirmed** | 928×928, 24 fps, 6.04 s; flat blue ground #0066ED (= DONKOR Blue, D-015); **audible audio track** (must never autoplay with sound); embedded cover image. Not used. | DONKOR | `d286456b…b8e7` |
| `src/fonts/substitutes/archivo-latin-wdth-normal.woff2` | Substitute for Monument Extended | Fontsource (Google Fonts) v5.3.1 | Approved (temporary) | Not final typography. | OFL-1.1 (`LICENSE-archivo.txt`) | — |
| `src/fonts/substitutes/instrument-serif-latin-400-italic.woff2` | Substitute for Editorial New Italic | Fontsource v5.3.1 | Approved (temporary) | Not final typography. | OFL-1.1 | — |
| `src/fonts/substitutes/inter-tight-latin-wght-normal.woff2` | Substitute for Neue Montreal | Fontsource v5.3.1 | Approved (temporary) | Not final typography. | OFL-1.1 | — |
| `src/fonts/substitutes/jetbrains-mono-latin-wght-normal.woff2` | Technical annotations | Fontsource v5.3.1 | Approved (temporary) | — | OFL-1.1 | — |

## Jacket rotation — inspection record (2026-12-09)

| Property | Finding |
|---|---|
| Container / codec | QuickTime .mov, H.264 High, yuv420p, BT.709 |
| Resolution / rate / length | 910 × 512 · 30 fps · 10.04 s · 301 frames |
| Unique frames | ≈ 241 (24 fps content in a 30 fps stream: every 5th frame duplicated; frames 1–5 near-identical) |
| Full revolution | Yes — front → profile (≈95) → back (≈155) → profile (≈222) → front (301) |
| Rotation speed | Not constant — quarter-turns ≈ 94 / 60 / 67 / 79 frames (slower through the front) |
| Loop | Near-seamless: last→first difference ≈ 1.4× a normal frame step, plus a brief hold at frames 1–5 |
| Garment visibility | Top clearance ≥ 19 px; sleeve cuff touches bottom edge in frames 213–233; left/right ≥ 188 px |
| Background | Temporally stable (< 1 unit); spatially non-uniform (≈ #B8D6ED corners → #C1DEF8 top-centre; mean #BEDBF3) |
| Audio | Silent AAC track (max −84 dB) |

## Missing assets

- Vector logo master (SVG/AI/PDF).
- Licensed font files: Monument Extended, Editorial New (Italic), Neue Montreal.
- Jacket: ~9 supporting photographs; high-resolution material close-ups; construction/deconstruction documentation; product data (name, price, sizes, stock, composition, care, delivery, measurements).
- Assembly figures (none exist; male/female model identities not approved).
- Homepage artwork (unresolved).
- Design Studies / Archive / Objects content.
- Sound recordings (optional).
