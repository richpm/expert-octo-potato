"use client";

/**
 * Homepage editorial build-out — Revision 06 §02.
 *
 * Foundation: the approved X8fhT campaign film's own first frame
 * (`campaign-film-02-poster.webp`, unaltered). No layered files exist, so
 * the scene is built NON-DESTRUCTIVELY: the same unaltered image is shown
 * several times, each copy limited by a mask to one architectural region
 * (floor, shutter wall, brick wall, ceiling, three wall slabs, the car).
 * Every copy is registered to the same frame, so at rest the copies are
 * pixel-identical to the original. Nothing is generated, recoloured,
 * filtered or retouched; masks only decide what is visible.
 *
 *  Stage 1 — environment construction: regions travel into place.
 *  Stage 2 — campaign assembly: the model and garment region rises in;
 *            the complete original frame then resolves on top, so the final
 *            image is exactly the approved composition.
 *  Stage 3 — product focus: a camera-like push toward the jacket, then the
 *            jacket's own product environment (A-01) fills the frame and the
 *            interactive flagship shop follows directly beneath.
 *
 * Scroll-scrubbed (GSAP ScrollTrigger + Lenis, one clock), held with
 * `position: sticky` (no pin spacer, no layout shift); transform and opacity
 * only; fully reversible. Mobile: shorter sequence, a narrower crop centred
 * on the model (face and garment always in view), gentler push.
 * Reduced motion: the complete photograph, still, with no sequence.
 * "Shop the jacket" skips straight to the flagship shop at any point.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import { preload } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { entranceFilm } from "@/content/campaign";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./CampaignBuild.module.css";

gsap.registerPlugin(ScrollTrigger);

/* Frame coordinates of the poster (1280 × 720). */
const W = 1280;
const H = 720;

/** Outline of the model and garment (generous, so no figure pixels remain in the environment layers). */
const FIGURE: [number, number][] = [
  [582, 40], [632, 28], [684, 40], [706, 88], [706, 172], [694, 206], [764, 222], [806, 258], [814, 360], [808, 472],
  [776, 486], [762, 560], [768, 640], [774, 720], [508, 720], [512, 640], [502, 560], [494, 486], [472, 420], [466, 300],
  [474, 246], [556, 206], [568, 188], [564, 118],
];

type Rect = [number, number, number, number];
type Piece = {
  id: string;
  rect: Rect;
  /** Start offset, as a % of the frame (GSAP xPercent / yPercent). */
  from: { x?: number; y?: number };
  /** Timeline position (0–1 of the whole sequence). */
  at: number;
};

const PIECES: Piece[] = [
  { id: "floor", rect: [0, 448, W, H], from: { y: 26 }, at: 0.0 },
  { id: "shutter-wall", rect: [0, 36, 288, 528], from: { x: -34 }, at: 0.05 },
  { id: "brick-wall", rect: [892, 0, W, 338], from: { x: 34, y: -6 }, at: 0.09 },
  { id: "ceiling", rect: [0, 0, W, 64], from: { y: -14 }, at: 0.13 },
  { id: "wall-slab-1", rect: [262, 36, 496, 478], from: { y: 34 }, at: 0.17 },
  { id: "wall-slab-2", rect: [490, 36, 716, 478], from: { y: 40 }, at: 0.21 },
  { id: "wall-slab-3", rect: [710, 36, 938, 478], from: { y: 46 }, at: 0.25 },
  { id: "car", rect: [798, 286, W, 578], from: { x: 42 }, at: 0.29 },
];

const svg = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${body}</svg>`)}")`;
const pts = (p: [number, number][]) => p.map(([x, y]) => `${x},${y}`).join(" ");

/** Region minus the figure (alpha mask built with an internal SVG mask). */
const regionMask = ([x0, y0, x1, y1]: Rect) =>
  svg(
    `<defs><mask id="m"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#fff"/><polygon points="${pts(FIGURE)}" fill="#000"/></mask></defs>` +
      `<rect width="${W}" height="${H}" fill="#fff" mask="url(#m)"/>`,
  );
const figureMask = svg(`<polygon points="${pts(FIGURE)}" fill="#fff"/>`);

/** Where the camera pushes in: the jacket's centre in frame coordinates. */
const FOCUS = { x: 640 / W, y: 410 / H };

export function CampaignBuild({ environment }: { environment: string }) {
  preload(entranceFilm.poster, { as: "image", fetchPriority: "high" });
  const { reducedMotion, scrollTo } = useMotion();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add({ mobile: "(max-width: 767px)", desktop: "(min-width: 768px)" }, (ctx) => {
      const mobile = !!ctx.conditions?.mobile;
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          // Complete one stage-height (100svh) before the hold ends: the flagship rises over it.
          end: () => `bottom-=${(root.querySelector("[data-build-stage]") as HTMLElement | null)?.offsetHeight ?? window.innerHeight} bottom`,
          invalidateOnRefresh: true,
          scrub: true, // direct: native (touch) scrolling is already smooth; no catch-up frames after a jump
        },
      });
      // Stage 1 — environment construction.
      for (const p of PIECES) {
        const el = q(`[data-piece="${p.id}"]`);
        tl.fromTo(el, { xPercent: p.from.x ?? 0, yPercent: p.from.y ?? 0 }, { xPercent: 0, yPercent: 0, duration: 0.15 }, p.at);
        tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: "none" }, p.at);
      }
      // Stage 2 — the model and garment enter the completed environment.
      tl.fromTo(q("[data-piece='figure']"), { yPercent: 7, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.15 }, 0.42);
      // …and the original, complete frame resolves on top (seamless).
      tl.fromTo(q("[data-piece='original']"), { opacity: 0 }, { opacity: 1, duration: 0.06, ease: "none" }, 0.58);
      // Stage 3 — camera push toward the jacket, then its product environment.
      // Covered layers stop rendering (reversible with the scrub): the masked
      // pieces once the original is opaque, the whole camera once the colour is.
      tl.set(q("[data-piece]:not([data-piece='original'])"), { visibility: "hidden" }, 0.645);
      tl.fromTo(q("[data-camera]"), { scale: 1 }, { scale: mobile ? 1.45 : 1.85, duration: 0.3, ease: "power2.inOut" }, 0.66);
      tl.fromTo(q("[data-environment]"), { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none" }, 0.86);
      tl.to(q("[data-build-shortcut]"), { opacity: 0, duration: 0.04, ease: "none" }, 0.84);
      tl.set(q("[data-camera]"), { visibility: "hidden" }, 0.985);
      tl.to({}, { duration: 0.02 }, 0.98); // hold the final state to the end
      return () => tl.scrollTrigger?.kill();
    });
    root.dataset.ready = "";
    return () => {
      mm.revert();
      delete root.dataset.ready;
    };
  }, [reducedMotion]);

  const skip = (e: React.MouseEvent) => {
    const target = document.getElementById("flagship");
    if (!target) return;
    e.preventDefault();
    scrollTo(target, { immediate: true });
    target.focus({ preventScroll: true });
  };

  const src = entranceFilm.poster;
  return (
    <section
      ref={rootRef}
      className={styles.build}
      style={{ "--env": environment, "--fx": `${FOCUS.x * 100}%`, "--fy": `${FOCUS.y * 100}%` } as CSSProperties}
      aria-labelledby="home-title"
      data-campaign-build
    >
      <h1 id="home-title" className="visually-hidden">
        DONKOR
      </h1>
      <div className={styles.stage} data-build-stage>
        <div className={styles.frame}>
          <div className={styles.camera} data-camera>
            {PIECES.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.id}
                className={styles.piece}
                style={{ maskImage: regionMask(p.rect), WebkitMaskImage: regionMask(p.rect) }}
                src={src}
                alt=""
                width={W}
                height={H}
                fetchPriority={i === 0 ? "high" : undefined}
                decoding="async"
                draggable={false}
                data-piece={p.id}
              />
            ))}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.piece}
              style={{ maskImage: figureMask, WebkitMaskImage: figureMask }}
              src={src}
              alt=""
              width={W}
              height={H}
              decoding="async"
              draggable={false}
              data-piece="figure"
            />
            {/* The approved frame, complete and unaltered. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.piece} ${styles.original}`} src={src} alt="Campaign photograph — the distressed grey leather jacket, worn, in a garage" width={W} height={H} decoding="async" draggable={false} data-piece="original" />
          </div>
        </div>
        <div className={styles.environment} aria-hidden="true" data-environment />
        <a href="#flagship" className={styles.shortcut} onClick={skip} data-build-shortcut>
          Shop the jacket
        </a>
      </div>
    </section>
  );
}
