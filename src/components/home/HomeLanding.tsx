"use client";

/**
 * Homepage landing — Revision 08 Stage 03 (D-111). Supersedes Rev 07 D-101.
 * Four movements, scrubbed by scroll, reversible (src/content/landing.ts):
 *
 *   01 Discovery   the isolated approved jacket floats on black.
 *   02 Rotation    one full turn, frame by frame, ending on the front frame.
 *   03 Transition  a camera push-in on the collar and centre-front zip: the
 *                  jacket grows wider than the screen (hanging sleeves leave
 *                  the frame), focus softens, and the approved campaign film
 *                  is met at its own closest frame — collar, zip and raglans
 *                  in the same place, behind a short depth of field
 *                  (14 px desktop, 6 px phones).
 *   04 Reveal      the film's own camera pulls back (unaltered frames),
 *                  focus returns, the model and the garage appear around the
 *                  garment; the final frame holds.
 *
 * Sticky stage (no pin spacer). "Enter shop" is visible from the first frame
 * and throughout. Reduced motion: the final campaign frame, still.
 * Nothing is generated or altered: frames are drawn as supplied; scale and
 * focus are applied at display time only.
 */
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RotationManifest } from "@/lib/products/types";
import { JACKET_BOX, landingCampaign, type FilmSequence } from "@/content/landing";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./HomeLanding.module.css";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const PHONE = "(max-width: 767px)";
const pad = (i: number) => String(i).padStart(3, "0");
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Timeline, as fractions of the landing's scroll range. */
const T = {
  rotate: [0, 0.34],
  push: [0.3, 0.52],
  soften: [0.42, 0.53],
  meet: [0.52, 0.57],
  release: [0.535, 0.58],
  reveal: [0.57, 0.86],
  focus: [0.565, 0.66],
} as const;

type Props = {
  manifest: RotationManifest;
  name: string;
  kicker: string;
};

/** Load images progressively into `slots`, in `order`. */
function loadSequence(urls: (i: number) => string, order: number[], slots: (HTMLImageElement | null)[], workers: number, onLoad: () => void, isCancelled: () => boolean, low = false) {
  let cursor = 0;
  const work = async () => {
    while (!isCancelled() && cursor < order.length) {
      const i = order[cursor++];
      const img = new Image();
      img.decoding = "async";
      if (low) img.fetchPriority = "low";
      img.src = urls(i);
      try {
        await img.decode();
      } catch {
        continue;
      }
      if (isCancelled()) return;
      slots[i] = img;
      onLoad();
    }
  };
  void Promise.all(Array.from({ length: workers }, work));
}

function progressiveOrder(n: number, first: number[], steps: number[]) {
  const order = [...first];
  const seen = new Set(first);
  for (const s of steps) {
    for (let i = 0; i < n; i += s) {
      if (seen.has(i)) continue;
      seen.add(i);
      order.push(i);
    }
  }
  for (let i = 0; i < n; i++) if (!seen.has(i)) order.push(i);
  return order;
}

function nearest(slots: (HTMLImageElement | null)[], want: number, wrap: boolean) {
  const n = slots.length;
  for (let d = 0; d < n; d++) {
    const a = wrap ? (want + d) % n : want + d;
    const b = wrap ? (want - d + n) % n : want - d;
    if (b >= 0 && b < n && slots[b]) return b;
    if (a >= 0 && a < n && slots[a]) return a;
  }
  return -1;
}

export function HomeLanding({ manifest, name, kicker }: Props) {
  const { reducedMotion } = useMotion();
  const rootRef = useRef<HTMLElement>(null);
  const rotRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<HTMLCanvasElement>(null);
  const [phone, setPhone] = useState(false);
  const n = manifest.frames.length;
  const path = manifest.cutoutPath ?? manifest.path;
  const still = path.replace("{size}", "lg").replace("{index}", pad(0));
  const film: FilmSequence = phone ? landingCampaign.square : landingCampaign.wide;
  const finalWide = landingCampaign.wide.path.replace("{index}", pad(landingCampaign.wide.count - 1));

  useIsoLayoutEffect(() => {
    const mq = window.matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const rot = rotRef.current;
    const filmCanvas = filmRef.current;
    if (!root || !rot || !filmCanvas || reducedMotion) return;
    const stage = root.querySelector<HTMLElement>("[data-landing-stage]")!;
    const stillEl = root.querySelector<HTMLElement>("[data-landing-still]")!;
    const intro = root.querySelector<HTMLElement>("[data-landing-intro]")!;
    const lite = window.matchMedia(PHONE).matches;
    const { alignFrame, rotationAnchor: rA } = landingCampaign;
    let cancelled = false;
    const isCancelled = () => cancelled;

    /* ---- rotation frames (transparent ground), progressive ---- */
    const rotImgs: (HTMLImageElement | null)[] = new Array(n).fill(null);
    const rctx = rot.getContext("2d");
    const [cw, ch] = manifest.sizes.lg;
    rot.width = cw;
    rot.height = ch;
    const proxy = { f: 0, push: 0, soften: 0, meet: 0, release: 0, reveal: 0, focus: 0, intro: 0 };
    let rotDrawn = -1;
    const drawRotation = () => {
      const want = ((Math.round(proxy.f) % n) + n) % n;
      const pick = nearest(rotImgs, want, true);
      if (pick < 0 || pick === rotDrawn || !rctx) return;
      rctx.clearRect(0, 0, cw, ch);
      rctx.drawImage(rotImgs[pick]!, 0, 0, cw, ch);
      rotDrawn = pick;
      if (rot.dataset.ready !== "true") {
        rot.dataset.ready = "true";
        stillEl.style.visibility = "hidden";
      }
      root.dataset.frame = String(pick);
    };
    loadSequence(
      (i) => path.replace("{size}", "lg").replace("{index}", pad(i)),
      progressiveOrder(n, [alignFrame], lite ? [8, 4, 2] : [8, 4, 2, 1]),
      rotImgs,
      lite ? 3 : 4,
      () => {
        rotDrawn = -1;
        drawRotation();
      },
      isCancelled,
    );

    /* ---- campaign film frames (meeting frame first, then the final one) ---- */
    const filmImgs: (HTMLImageElement | null)[] = new Array(film.count).fill(null);
    const fctx = filmCanvas.getContext("2d");
    let filmKey = "";
    const view = { W: 0, H: 0, dpr: 1, cover: 1 };
    const filmRect = (t: number) => {
      const s = view.cover * lerp(film.meetZoom, 1, t);
      const fx = lerp(film.meetFocus.x, (film.focus.x / 100) * film.width, t);
      const fy = lerp(film.meetFocus.y, (film.focus.y / 100) * film.height, t);
      const dx = clamp(view.W / 2 - fx * s, view.W - film.width * s, 0);
      const dy = clamp(view.H / 2 - fy * s, view.H - film.height * s, 0);
      return { s, dx, dy };
    };
    const drawFilm = () => {
      if (!fctx) return;
      const want = Math.round(proxy.reveal * (film.count - 1));
      const pick = nearest(filmImgs, want, false);
      if (pick < 0) return;
      const key = `${pick}|${proxy.reveal.toFixed(4)}|${view.W}x${view.H}`;
      if (key === filmKey) return;
      filmKey = key;
      const { s, dx, dy } = filmRect(proxy.reveal);
      fctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      fctx.drawImage(filmImgs[pick]!, dx, dy, film.width * s, film.height * s);
      root.dataset.filmFrame = String(pick);
    };
    // The film waits briefly so the opening (rotation) paints first.
    const filmTimer = window.setTimeout(
      () =>
        loadSequence(
          (i) => film.path.replace("{index}", pad(i)),
          progressiveOrder(film.count, [0, film.count - 1], [8, 4, 2, 1]),
          filmImgs,
          2,
          () => {
            filmKey = "";
            if (proxy.meet > 0) drawFilm();
          },
          isCancelled,
          true,
        ),
      600,
    );

    /* ---- geometry ---- */
    const geo = { hx: 0, hy: 0, hs: 1, mx: 0, my: 0, ms: 1 };
    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      view.W = W;
      view.H = H;
      view.dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75);
      view.cover = Math.max(W / film.width, H / film.height);
      filmCanvas.width = Math.round(W * view.dpr);
      filmCanvas.height = Math.round(H * view.dpr);
      filmKey = "";
      // Hero: the whole jacket, centred between the header band and the
      // opening row; never enlarged beyond 1.2× (phones 2×) its source.
      const cs = getComputedStyle(root);
      const top = parseFloat(cs.getPropertyValue("--landing-top")) || 64;
      const bottom = parseFloat(cs.getPropertyValue("--landing-bottom")) || 96;
      const availH = H - top - bottom;
      const k = Math.min((availH * 0.94) / JACKET_BOX.h, (W * 0.9 * 0.94) / JACKET_BOX.w, lite ? 2 : 1.2);
      const cx = W / 2;
      const cy = top + availH / 2;
      geo.hs = k;
      geo.hx = cx - (JACKET_BOX.x + JACKET_BOX.w / 2) * k;
      geo.hy = cy - (JACKET_BOX.y + JACKET_BOX.h / 2) * k;
      Object.assign(stillEl.style, { left: `${geo.hx}px`, top: `${geo.hy}px`, width: `${cw * k}px`, height: `${ch * k}px` });
      // Meeting: the rotation anchor sits on the film anchor, at the measured
      // ratio, in the film's meeting framing.
      const m = filmRect(0);
      geo.ms = m.s * film.ratio;
      geo.mx = m.dx + film.anchor.x * m.s - rA.x * geo.ms;
      geo.my = m.dy + film.anchor.y * m.s - rA.y * geo.ms;
    };

    const place = () => {
      // Dolly: scale moves geometrically (even, camera-like); the anchor
      // point travels in a straight line on screen.
      const p = proxy.push;
      const S = geo.hs * Math.pow(geo.ms / geo.hs, p);
      const x = lerp(geo.hx + rA.x * geo.hs, geo.mx + rA.x * geo.ms, p) - rA.x * S;
      const y = lerp(geo.hy + rA.y * geo.hs, geo.my + rA.y * geo.ms, p) - rA.y * S;
      rot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${S.toFixed(4)})`;
      rot.style.opacity = String(1 - proxy.release);
      filmCanvas.style.opacity = String(proxy.meet);
      intro.style.opacity = String(1 - proxy.intro);
      // Depth of field: blur in screen px (the canvas is scaled by S).
      // Phones: lighter, and only while the two images cross.
      const dof = lite ? 3 : 8; // Rev 09 §05: less blur, sharper meeting (was 6 / 14)
      const b1 = proxy.soften * dof;
      const b2 = (1 - proxy.focus) * dof;
      rot.style.filter = b1 > 0.05 ? `blur(${(b1 / S).toFixed(2)}px)` : "";
      filmCanvas.style.filter = proxy.meet > 0 && b2 > 0.05 ? `blur(${b2.toFixed(2)}px)` : "";
      const ph = proxy.reveal >= 0.999 ? "hold" : proxy.reveal > 0 ? "reveal" : proxy.push > 0 ? "transition" : "rotation";
      if (root.dataset.phase !== ph) root.dataset.phase = ph;
    };

    const update = () => {
      drawRotation();
      place();
      if (proxy.meet > 0) drawFilm();
    };

    layout();
    update();
    root.dataset.ready = "";

    const span = (k: keyof typeof T) => T[k][1] - T[k][0];
    const tl = gsap.timeline({
      defaults: { ease: "none", onUpdate: update },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5, // Rev 09 §05: weighted smoothing, continuous in reverse
        invalidateOnRefresh: true,
        onRefreshInit: layout,
        onRefresh: () => {
          filmKey = "";
          update();
        },
      },
    });
    tl.fromTo(proxy, { f: 0 }, { f: n + alignFrame, duration: span("rotate") }, T.rotate[0]);
    tl.fromTo(proxy, { intro: 0 }, { intro: 1, duration: 0.08 }, 0.04);
    tl.fromTo(proxy, { push: 0 }, { push: 1, duration: span("push"), ease: "power2.in" }, T.push[0]);
    tl.fromTo(proxy, { soften: 0 }, { soften: 1, duration: span("soften"), ease: "power1.in" }, T.soften[0]);
    tl.fromTo(proxy, { meet: 0 }, { meet: 1, duration: span("meet"), ease: "power1.inOut" }, T.meet[0]);
    tl.fromTo(proxy, { release: 0 }, { release: 1, duration: span("release"), ease: "power1.inOut" }, T.release[0]);
    tl.fromTo(proxy, { reveal: 0 }, { reveal: 1, duration: span("reveal"), ease: "power1.inOut" }, T.reveal[0]);
    tl.fromTo(proxy, { focus: 0 }, { focus: 1, duration: span("focus"), ease: "power1.out" }, T.focus[0]);
    tl.to({}, { duration: 0.14 }, 0.86); // hold

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onResize);
    return () => {
      cancelled = true;
      window.clearTimeout(filmTimer);
      window.removeEventListener("orientationchange", onResize);
      tl.scrollTrigger?.kill();
      tl.kill();
      rot.style.cssText = "";
      filmCanvas.style.cssText = "";
      intro.style.opacity = "";
      delete root.dataset.ready;
      delete root.dataset.phase;
      stillEl.style.visibility = "";
    };
  }, [reducedMotion, film, manifest, n, path]);

  return (
    <section ref={rootRef} className={styles.landing} data-landing data-scene={landingCampaign.id} aria-label="Introduction">
      <h1 className="visually-hidden">DONKOR</h1>
      <div className={styles.stage} data-landing-stage>
        {/* Reduced motion / no script: the final campaign frame, unedited. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.photo} src={finalWide} alt={landingCampaign.wide.alt} width={landingCampaign.wide.width} height={landingCampaign.wide.height} loading="lazy" decoding="async" data-landing-photo />
        <canvas ref={filmRef} className={styles.film} role="img" aria-label={film.alt} data-landing-film />
        {/* Frame 0 of the isolated jacket — the first paint (LCP), replaced by the canvas. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.still} src={still} alt="" width={manifest.sizes.lg[0]} height={manifest.sizes.lg[1]} fetchPriority="high" data-landing-still />
        <canvas ref={rotRef} className={styles.canvas} aria-hidden="true" data-landing-rotation />

        <div className={styles.intro} data-landing-intro>
          <p className={styles.ident}>
            <span className={styles.kicker}>{kicker}</span>
            <span className={styles.name}>{name}</span>
          </p>
          <p className={styles.cue} aria-hidden="true">
            Scroll
          </p>
        </div>
        <Link href="/shop" className={styles.enter} data-enter-shop>
          Enter shop
        </Link>
      </div>
    </section>
  );
}
