"use client";

/**
 * Homepage landing — Revision 07 §04–§06 (D-101). Replaces the Rev 06
 * masked "build-out" (CampaignBuild), which is retired.
 *
 *   1 · Garment   The isolated flagship jacket (approved rotation, ground
 *                 removed — D-100) turns once, frame by frame, directly
 *                 driven by scroll (scrubbed, reversible). No controls,
 *                 numbers or degree readouts here.
 *   2 · Reveal    Arriving at the frame that matches the photograph, the
 *                 jacket travels and scales onto its measured position in
 *                 the campaign photograph (collar, zip, shoulders aligned —
 *                 src/content/landing.ts) while the photograph opens around
 *                 it from the jacket outward (soft radial mask, desktop) or
 *                 fades in (phones — lighter). The photograph settles from
 *                 a slight 1.06 scale to 1 (camera-like, never enlarged
 *                 further). The isolated jacket then dissolves into the worn
 *                 one.
 *   3 · Hold      The complete photograph is held before the page continues.
 *
 * Held with position: sticky (no pin spacer). "Enter shop" is visible from
 * the first frame and throughout, so the store never waits for the
 * animation. Reduced motion: the complete photograph, still; no hold.
 * Nothing is generated or altered: the photograph is shown unedited; masks
 * and transforms are applied at display time only.
 */
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RotationManifest } from "@/lib/products/types";
import { JACKET_BOX, landingScenes, type LandingScene } from "@/content/landing";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./HomeLanding.module.css";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const PHONE = "(max-width: 767px)";
const pad = (i: number) => String(i).padStart(3, "0");

type Props = {
  manifest: RotationManifest;
  /** Product name shown in the opening composition (line-sheet name). */
  name: string;
  kicker: string;
};

export function HomeLanding({ manifest, name, kicker }: Props) {
  const { reducedMotion } = useMotion();
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [override, setOverride] = useState<LandingScene["id"] | null>(null);
  const [phone, setPhone] = useState(false);
  const scene = landingScenes[override ?? (phone ? "profile" : "garage")];
  const n = manifest.frames.length;
  const path = manifest.cutoutPath ?? manifest.path;
  const still = path.replace("{size}", "lg").replace("{index}", pad(0));

  // Scene: phones → profile, larger → garage; `?campaign=` forces either.
  useIsoLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search).get("campaign");
    if (q === "garage" || q === "profile") setOverride(q);
    const mq = window.matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || reducedMotion) return;
    const stage = root.querySelector<HTMLElement>("[data-landing-stage]")!;
    const frame = root.querySelector<HTMLElement>(`[data-landing-frame="${scene.id}"]`)!;
    const stillEl = root.querySelector<HTMLElement>("[data-landing-still]")!;
    const lite = window.matchMedia(PHONE).matches;

    /* ---- frames: progressive, every 8th → 4th → 2nd (→ all on desktop) ---- */
    const images: (HTMLImageElement | null)[] = new Array(n).fill(null);
    // The matching frame first: the hand-off must never settle on a neighbour.
    const order: number[] = [scene.alignFrame];
    const seen = new Set<number>([scene.alignFrame]);
    for (const s of lite ? [8, 4, 2] : [8, 4, 2, 1]) {
      for (let i = 0; i < n; i += s) {
        if (seen.has(i)) continue;
        seen.add(i);
        order.push(i);
      }
    }
    let cancelled = false;
    let drawn = -1;
    const ctx = canvas.getContext("2d");
    const [cw, ch] = manifest.sizes.lg;
    canvas.width = cw;
    canvas.height = ch;
    const proxy = { f: 0 };
    const draw = () => {
      const want = ((Math.round(proxy.f) % n) + n) % n;
      let pick = -1;
      for (let d = 0; d <= n / 2 && pick < 0; d++) {
        if (images[(want + d) % n]) pick = (want + d) % n;
        else if (images[(want - d + n) % n]) pick = (want - d + n) % n;
      }
      if (pick < 0 || pick === drawn || !ctx) return;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(images[pick]!, 0, 0, cw, ch);
      drawn = pick;
      if (canvas.dataset.ready !== "true") {
        canvas.dataset.ready = "true";
        stillEl.style.visibility = "hidden";
      }
      root.dataset.frame = String(pick);
    };
    let cursor = 0;
    const worker = async () => {
      while (!cancelled && cursor < order.length) {
        const i = order[cursor++];
        const img = new Image();
        img.decoding = "async";
        img.src = path.replace("{size}", "lg").replace("{index}", pad(i));
        try {
          await img.decode();
        } catch {
          continue;
        }
        if (cancelled) return;
        images[i] = img;
        drawn = -1;
        draw();
      }
    };
    void Promise.all(Array.from({ length: lite ? 3 : 4 }, worker));

    /* ---- geometry: photograph cover-fit on its focus; aligned + hero rects ---- */
    const geo = { hx: 0, hy: 0, hs: 1, diag: 0, r0: 0 };
    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const { width: iw, height: ih } = scene.image;
      const fw = Math.max(W, (H * iw) / ih);
      const fh = (fw * ih) / iw;
      const left = Math.min(0, Math.max(W - fw, W / 2 - (scene.focus.x / 100) * fw));
      const top = Math.min(0, Math.max(H - fh, H / 2 - (scene.focus.y / 100) * fh));
      Object.assign(frame.style, { left: `${left}px`, top: `${top}px`, width: `${fw}px`, height: `${fh}px` });
      frame.style.transformOrigin = `${scene.focus.x}% ${scene.focus.y}%`;
      const aw = (scene.align.width / 100) * fw;
      const ah = (aw * ch) / cw;
      const al = left + (scene.align.left / 100) * fw;
      const at = top + (scene.align.top / 100) * fh;
      Object.assign(canvas.style, { left: `${al}px`, top: `${at}px`, width: `${aw}px`, height: `${ah}px` });
      // Hero: the whole jacket, centred in the space between header and the
      // opening row; never enlarged beyond 1.2× its source pixels.
      const header = parseFloat(getComputedStyle(root).getPropertyValue("--landing-top")) || 64;
      const bottom = parseFloat(getComputedStyle(root).getPropertyValue("--landing-bottom")) || 96;
      const availH = H - header - bottom;
      const availW = W * 0.9;
      const k = Math.min((availH * 0.94) / JACKET_BOX.h, (availW * 0.94) / JACKET_BOX.w, 1.2 * (lite ? 2 : 1));
      const cx = W / 2;
      const cy = header + availH / 2;
      const jx = JACKET_BOX.x + JACKET_BOX.w / 2;
      const jy = JACKET_BOX.y + JACKET_BOX.h / 2;
      geo.hs = (cw * k) / aw;
      geo.hx = cx - jx * k - al;
      geo.hy = cy - jy * k - at;
      // Still image (pre-canvas) sits exactly where the hero canvas will.
      Object.assign(stillEl.style, { left: `${cx - jx * k}px`, top: `${cy - jy * k}px`, width: `${cw * k}px`, height: `${ch * k}px` });
      geo.diag = Math.hypot(W, H) * 1.15;
      // Opens from the jacket's own edge (aligned jacket half-width), outward.
      geo.r0 = ((JACKET_BOX.w / cw) * aw) / 2;
    };
    layout();
    root.dataset.ready = "";

    const turns = n + scene.alignFrame; // one full turn, ending on the matching frame
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onRefreshInit: layout },
    });
    // 1 · garment
    tl.fromTo(proxy, { f: 0 }, { f: turns, duration: 0.5, onUpdate: draw }, 0);
    tl.fromTo(root.querySelector("[data-landing-intro]"), { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0.06);
    // 2 · camera move onto the photograph (complete before it opens), then
    //     the photograph opens around the jacket and settles; then the
    //     isolated jacket dissolves into the worn one (long, overlapping).
    tl.fromTo(canvas, { x: () => geo.hx, y: () => geo.hy, scale: () => geo.hs }, { x: 0, y: 0, scale: 1, duration: 0.16, ease: "power2.inOut", immediateRender: true }, 0.4);
    tl.fromTo(frame, { scale: 1.05 }, { scale: 1, duration: 0.3, ease: "power2.out" }, 0.5);
    if (lite) {
      tl.fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 0.14 }, 0.54);
    } else {
      // Closed (0) until the jacket has arrived, then opens from its edge.
      tl.fromTo(frame, { "--r": "0px" }, { "--r": () => `${geo.r0}px`, duration: 0.001 }, 0.52);
      tl.fromTo(frame, { "--r": () => `${geo.r0}px` }, { "--r": () => `${geo.diag}px`, duration: 0.24, ease: "power1.inOut", immediateRender: false }, 0.521);
    }
    tl.fromTo(canvas, { opacity: 1 }, { opacity: 0, duration: 0.16, ease: "power1.inOut" }, 0.64);
    // 3 · hold
    tl.to({}, { duration: 0.2 }, 0.8);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("orientationchange", onResize);
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.set([canvas, frame], { clearProps: "transform,opacity" });
      delete root.dataset.ready;
      stillEl.style.visibility = "";
    };
  }, [reducedMotion, scene, manifest, n, path]);

  return (
    <section ref={rootRef} className={styles.landing} data-landing data-scene={scene.id} aria-label="Introduction">
      <h1 className="visually-hidden">DONKOR</h1>
      <div className={styles.stage} data-landing-stage>
        {(Object.values(landingScenes) as LandingScene[]).map((sc) => (
          <div
            key={sc.id}
            className={styles.frame}
            data-landing-frame={sc.id}
            data-active={sc.id === scene.id ? "" : undefined}
            style={{ "--fx": `${sc.focus.x}%`, "--fy": `${sc.focus.y}%`, "--ar": `${sc.image.width} / ${sc.image.height}` } as CSSProperties}
          >
            {/* The approved photograph, unedited. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sc.image.src}
              srcSet={sc.image.srcSet}
              sizes={sc.image.srcSet ? "100vw" : undefined}
              alt={sc.id === scene.id ? sc.image.alt : ""}
              width={sc.image.width}
              height={sc.image.height}
              decoding="async"
              loading={sc.id === scene.id ? "eager" : "lazy"}
              draggable={false}
            />
          </div>
        ))}
        {/* Frame 0 of the isolated jacket — the first paint (LCP), replaced by the canvas. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.still} src={still} alt="" width={manifest.sizes.lg[0]} height={manifest.sizes.lg[1]} fetchPriority="high" data-landing-still />
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" data-landing-rotation />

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
