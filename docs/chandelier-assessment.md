# Chandelier Installation — Approach Assessment (Creative Revision 02 §12)

Status: **technical proof of concept only**. Route `/prototype/chandelier` (unlinked from public navigation; reachable from `/foundation`). Component: `src/components/installation/ChandelierPoC.tsx`.

The geometry is **temporary**: neutral triangular shards in a hanging mass, reconstructing into a neutral grid. It is not a chandelier design and not a DONKOR symbol. Neither is approved (§12, §26).

## What the proof of concept demonstrates

| Stage | Behaviour | Driven by |
|---|---|---|
| 01 Suspension | Continuous pendulum sway, about 4.4 s period, ±3.5° | Time (GSAP ticker), independent of input |
| 02 Displacement | Sway fades out, line detaches, mass falls with an accelerating ease | Scroll progress 0–0.32 |
| 03 Impact | Mass breaks into its fragments along deterministic ballistic paths, clamped to the floor | Scroll progress 0.32–0.62 |
| 04 Reconstruction | Fragments travel to the target arrangement while their rotation settles | Scroll progress 0.62–1 |

Every stage is a pure function of scroll progress. Scrubbing backwards replays the sequence exactly, and nothing depends on frame rate.

**Not blocking.** The stage is a sticky element inside a tall section. The page scrolls normally, nothing is pinned or hijacked, and a "Skip installation" link jumps past it.

**Reduced motion.** Shows four still frames (one per stage) with no movement.

**Pause.** "Pause sway" button. The sway also stops under the site-wide ambient-motion pause.

**Sound.** None. If sound is added later, it must be opt-in and muted by default.

**Cost.** Canvas 2D, about 50 polygons, no dependency. Under 1 ms of drawing per frame on desktop Chromium.

## Approaches for the final artwork

| Approach | Fidelity (glass, light, reflections) | Interactivity | Weight | Fit |
|---|---|---|---|---|
| **Pre-rendered image sequence** (rendered in 3D software, scrubbed by scroll, the same method as the jacket rotation) | Highest: offline-rendered refraction, caustics and motion blur | Scroll scrub; sway as a looping sub-sequence | About 120–180 WebP frames; 3–8 MB per breakpoint, loaded progressively | **Recommended** for the final cinematic quality |
| Video (scroll-scrubbed or segment-played) | High | Scrubbing video by scroll is unreliable (keyframe seeking, Safari); segment playback is not truly scroll-linked | Smallest file size | Good for sway or impact loops only |
| Lightweight 3D (WebGL, e.g. three.js about 150 KB gzipped plus a model) | Medium in real time; convincing glass is expensive on mobile GPUs | Full: live light, camera, physics | Needs a new dependency plus model and shader work; GPU and battery cost | Only if the founder wants live interaction (camera, pointer-driven light) |
| Canvas 2D (this proof of concept) | Low: illustrative only | Full | Negligible | Timing, choreography and performance testing |

**Recommendation.** Use a hybrid:
- A pre-rendered **image sequence** for stages 02–04.
- A short looping sequence (or video) for the stage 01 sway.

Both would run through the same scroll and progress architecture used here and in `RotationViewer` (progressive loading, one clock, reduced-motion stills). Heavy 3D is not justified unless a live-interaction need is shown.

## Open decisions (founder)

- Chandelier design, materials and lighting.
- The reconstruction symbol and its 3D-to-2D transition.
- Placement within the homepage campaign sequence.
- Whether there is sound.
