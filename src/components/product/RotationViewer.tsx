"use client";

/**
 * Interactive rotation (Technical Brief §11, D-029).
 *
 * - Frames: angle-selected sequence from the approved video (never generated).
 *   Progressive loading — every 8th frame first, then 4th, 2nd, all — so the
 *   rotation is usable early; a missing frame is drawn as the nearest loaded.
 * - Auto-rotation follows the source video's own timeline (manifest.timeline),
 *   so it keeps the approved rotation speed profile. Paused off-screen,
 *   when the tab is hidden, and by default for reduced motion.
 * - Drag rotates with a weighted, exponentially settling inertia (no bounce).
 *   Keyboard and touch alternative: a native range input (arrows = 1 step,
 *   Home/End, PageUp/PageDown) plus a Pause/Play control.
 * - Angles are estimates; the interface says so.
 * - Performance (Rev 06 §11): frame changes never re-render React. The
 *   canvas, slider, readout and accessible label are written directly from
 *   the ticker; loading progress is batched.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import type { ProductEnvironment, RotationManifest } from "@/lib/products/types";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./RotationViewer.module.css";

type Props = {
  manifest: RotationManifest;
  alt: string;
  environment: ProductEnvironment;
  /** Visible label for status, e.g. "Temporary asset". */
  statusLabel?: string;
  className?: string;
  /** Start rotating automatically (paused off-screen / reduced motion). Default true. */
  autoplay?: boolean;
  /** Show the technical frame caption under the controls. Default true. */
  showNote?: boolean;
  /** Image `sizes` for the poster frame. */
  sizes?: string;
  /**
   * "environment": the approved frames on their A-01 field (Amendment A-01).
   * "transparent": the same frames with only the baked ground removed
   * (D-100) — the garment sits directly on the page's Chalk / Black ground.
   */
  ground?: "environment" | "transparent";
};

const ORDER_STRIDES = [8, 4, 2, 1];
const INERTIA_TAU_MS = 260; // exponential settle — weighted, never overshoots
const MIN_VELOCITY = 0.004; // deg/ms

const pad = (i: number) => String(i).padStart(3, "0");
const mod = (a: number, n: number) => ((a % n) + n) % n;

export function RotationViewer({ manifest, alt, environment, statusLabel, className, autoplay = true, showNote = false, sizes = "(min-width: 768px) 70vw, 100vw", ground = "environment" }: Props) {
  const transparent = ground === "transparent" && !!manifest.cutoutPath;
  const framePath = transparent ? manifest.cutoutPath! : manifest.path;
  const { reducedMotion } = useMotion();
  const n = manifest.frames.length;
  const step = manifest.stepDeg;

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const sizeRef = useRef<"lg" | "sm">("lg");
  const angleRef = useRef(0); // continuous degrees
  const velocityRef = useRef(0); // deg/ms
  const playheadRef = useRef(0); // seconds on the source timeline
  const drawnRef = useRef(-1);
  const dragRef = useRef<{ id: number; x: number; t: number } | null>(null);
  const visibleRef = useRef(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const indexRef = useRef(0);
  const uiWriteRef = useRef(0);
  const uiTimerRef = useRef(0);
  const [loaded, setLoaded] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const userPausedRef = useRef(false);
  const playingRef = useRef(false);
  playingRef.current = playing;

  const src = useCallback(
    (i: number, size: "lg" | "sm") => framePath.replace("{size}", size).replace("{index}", pad(i)),
    [framePath],
  );

  const loadOrder = useMemo(() => {
    const seen = new Set<number>();
    const order: number[] = [];
    for (const s of ORDER_STRIDES) for (let i = 0; i < n; i += s) {
        if (seen.has(i)) continue;
        seen.add(i);
        order.push(i);
      }
    return order;
  }, [n]);

  /** Draw the requested frame, or the nearest loaded one. */
  const draw = useCallback(
    (i: number) => {
      const imgs = imagesRef.current;
      let pick = -1;
      for (let d = 0; d <= n / 2 && pick < 0; d++) {
        if (imgs[mod(i + d, n)]) pick = mod(i + d, n);
        else if (imgs[mod(i - d, n)]) pick = mod(i - d, n);
      }
      if (pick < 0 || pick === drawnRef.current) return;
      const c = canvasRef.current;
      const ctx = c?.getContext("2d");
      const img = imgs[pick];
      if (!c || !ctx || !img) return;
      try {
        // Transparent frames: clear the previous frame first, or edges of the
        // last angle would remain visible behind the new one.
        if (transparent) ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
      } catch {
        // Rendering failed: show the approved poster again (Rev 09 §02).
        drawnRef.current = -1;
        setCanvasReady(false);
        return;
      }
      drawnRef.current = pick;
      setCanvasReady(true);
    },
    [n, transparent],
  );

  const indexFromAngle = useCallback((a: number) => mod(Math.round(a / step), n), [n, step]);

  /** Slider / readout / label writes — each costs a layout, so autoplay throttles them. */
  const writeUi = useCallback(
    (i: number) => {
      uiWriteRef.current = performance.now();
      const deg = Math.round(manifest.frames[i].estDeg);
      stageRef.current?.setAttribute("aria-label", `${alt} Rotating view, approximately ${deg}°.`);
      const r = rangeRef.current;
      if (r) {
        r.value = String(i * step);
        r.setAttribute("aria-valuetext", `Approximately ${deg} degrees (estimated)`);
      }
    },
    [manifest.frames, alt, step],
  );

  useEffect(() => () => window.clearTimeout(uiTimerRef.current), []);

  const setAngle = useCallback(
    (a: number) => {
      angleRef.current = a;
      const i = indexFromAngle(a);
      draw(i);
      if (i === indexRef.current) return;
      indexRef.current = i;
      if (rootRef.current) rootRef.current.dataset.index = String(i);
      // Direct DOM writes — no React render per frame (Rev 06 §11). During
      // autoplay the slider / readout / label (which cost a layout) update
      // at ~4 Hz; on drag and keyboard they follow every frame.
      const now = performance.now();
      if (playingRef.current && !dragRef.current && now - uiWriteRef.current < 250) {
        // Trailing write so the readout never stays stale after playback stops.
        if (!uiTimerRef.current) {
          uiTimerRef.current = window.setTimeout(() => {
            uiTimerRef.current = 0;
            writeUi(indexRef.current);
          }, 250);
        }
        return;
      }
      writeUi(i);
    },
    [draw, indexFromAngle, writeUi],
  );

  /* ---------- progressive loading ---------- */
  useEffect(() => {
    const stage = stageRef.current;
    const c = canvasRef.current;
    if (!stage || !c) return;
    const size = stage.clientWidth * (window.devicePixelRatio || 1) > manifest.sizes.sm[0] * 1.1 ? "lg" : "sm";
    sizeRef.current = size;
    const [w, h] = manifest.sizes[size];
    c.width = w;
    c.height = h;
    imagesRef.current = new Array(n).fill(null);
    drawnRef.current = -1;

    let cancelled = false;
    let cursor = 0;
    let count = 0;
    const worker = async () => {
      while (!cancelled && cursor < loadOrder.length) {
        const i = loadOrder[cursor++];
        const img = new Image();
        img.decoding = "async";
        img.src = src(i, size);
        try {
          await img.decode();
        } catch {
          continue;
        }
        if (cancelled) return;
        imagesRef.current[i] = img;
        count += 1;
        // Batched: one render per 15 frames and at the end, not one per frame.
        if (count % 15 === 0 || count === n) setLoaded(count);
        // Redraw if this frame improves on what is shown.
        const want = indexFromAngle(angleRef.current);
        if (i === want || drawnRef.current < 0) {
          drawnRef.current = -1;
          draw(want);
        }
      }
    };
    const workers = Array.from({ length: 4 }, worker);
    void Promise.all(workers).then(() => {
      // Nothing decoded: keep / restore the poster as the only image.
      if (!cancelled && count === 0) setCanvasReady(false);
    });
    // A lost canvas context (GPU reset) shows the poster until redrawn.
    const lost = () => {
      drawnRef.current = -1;
      setCanvasReady(false);
    };
    const restored = () => draw(indexFromAngle(angleRef.current));
    c.addEventListener("contextlost", lost);
    c.addEventListener("contextrestored", restored);
    return () => {
      cancelled = true;
      c.removeEventListener("contextlost", lost);
      c.removeEventListener("contextrestored", restored);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest, n, loadOrder, src]);

  /* ---------- autoplay default ---------- */
  useEffect(() => {
    if (!userPausedRef.current) setPlaying(autoplay && !reducedMotion);
  }, [reducedMotion, autoplay]);

  /* ---------- visibility ---------- */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visibleRef.current = e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Align the playhead with the current angle so resuming is continuous. */
  const syncPlayhead = useCallback(() => {
    const i = indexFromAngle(angleRef.current);
    const sf = manifest.timeline.indexOf(i);
    if (sf >= 0) playheadRef.current = sf / manifest.fps;
  }, [indexFromAngle, manifest]);

  /* ---------- one clock: GSAP ticker ---------- */
  useEffect(() => {
    const tick = (_t: number, dtRaw: number) => {
      const dt = Math.min(dtRaw, 64);
      if (dragRef.current) return;
      const v = velocityRef.current;
      if (Math.abs(v) > MIN_VELOCITY) {
        velocityRef.current = v * Math.exp(-dt / INERTIA_TAU_MS);
        setAngle(angleRef.current + v * dt);
        return;
      }
      if (velocityRef.current !== 0) {
        velocityRef.current = 0;
        syncPlayhead();
      }
      if (!playingRef.current || !visibleRef.current || document.hidden) return;
      const total = manifest.sourceFrames / manifest.fps;
      playheadRef.current = (playheadRef.current + dt / 1000) % total;
      const sf = Math.floor(playheadRef.current * manifest.fps) % manifest.sourceFrames;
      const i = manifest.timeline[sf];
      const turns = Math.round((angleRef.current - manifest.frames[i].deg) / 360);
      setAngle(manifest.frames[i].deg + turns * 360);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [manifest, setAngle, syncPlayhead]);

  /* ---------- drag ---------- */
  const degPerPx = () => 300 / Math.max(1, stageRef.current?.clientWidth ?? 600);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragRef.current = { id: e.pointerId, x: e.clientX, t: performance.now() };
    velocityRef.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (playingRef.current) {
      userPausedRef.current = true;
      setPlaying(false);
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const now = performance.now();
    const deltaDeg = (e.clientX - d.x) * degPerPx();
    const dt = Math.max(1, now - d.t);
    // Smoothed release velocity.
    velocityRef.current = velocityRef.current * 0.6 + (deltaDeg / dt) * 0.4;
    d.x = e.clientX;
    d.t = now;
    setAngle(angleRef.current + deltaDeg);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (performance.now() - d.t > 80) velocityRef.current = 0; // held still: no fling
    if (reducedMotion) velocityRef.current = 0;
    dragRef.current = null;
  };

  const togglePlay = () => {
    syncPlayhead();
    userPausedRef.current = playing;
    setPlaying(!playing);
  };

  const onSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    velocityRef.current = 0;
    if (playing) {
      userPausedRef.current = true;
      setPlaying(false);
    }
    setAngle(Number(e.target.value));
  };

  const shown = manifest.frames[0];
  const first = src(0, "lg");
  const firstSm = src(0, "sm");
  const feather = environment.feather ?? 0;

  return (
    <div
      className={[styles.viewer, className].filter(Boolean).join(" ")}
      style={
        {
          "--env-base": environment.base,
          "--env-field": environment.field ?? "none",
          "--feather": `${feather * 100}%`,
          "--frame-aspect": `${manifest.sizes.lg[0]} / ${manifest.sizes.lg[1]}`,
        } as React.CSSProperties
      }
      ref={rootRef}
      data-rotation-viewer
      data-index={0}
      data-ground={transparent ? "transparent" : "environment"}
      data-loaded={loaded}
      data-playing={playing ? "true" : "false"}
    >
      <div className={styles.frame}>
      <div className={styles.field} aria-hidden="true" />
      <div
        ref={stageRef}
        className={styles.stage}
        role="img"
        aria-label={`${alt} Showing approximately ${Math.round(shown.estDeg)}°.`}
        data-surface="media"
        data-rotation-stage
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* Frame 0 — the approved loading image (D-028); LCP element. It is
            shown ONLY until the first canvas frame is drawn, then hidden while
            the jacket plays, pauses, is dragged or swiped; it returns only if
            the canvas fails (Rev 09 §02 — with transparent frames, a visible
            poster showed a second, static jacket behind the rotating one). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.poster}
          data-poster
          data-hidden={canvasReady ? "true" : undefined}
          aria-hidden="true"
          src={first}
          srcSet={`${firstSm} ${manifest.sizes.sm[0]}w, ${first} ${manifest.sizes.lg[0]}w`}
          sizes={sizes}
          alt="" width={manifest.sizes.lg[0]} height={manifest.sizes.lg[1]} fetchPriority="high" />
        <canvas ref={canvasRef} className={styles.canvas} data-ready={canvasReady ? "true" : "false"} />
      </div>
      </div>

      {/* Quiet controls (Rev 07 §07; Rev 08 Stage 06): no boxes, no degree
          readout, no visible slider. The range stays in the focus order for
          keyboard and assistive technology and appears only while focused;
          drag (pointer) and swipe (touch) on the image are the visible way. */}
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.play}
          onClick={togglePlay}
          aria-pressed={!playing}
          aria-label={playing ? "Pause rotation" : "Play rotation"}
        >
          {playing ? "Pause" : "Play"}
        </button>
        <label className={styles.range}>
          <span className="visually-hidden">Rotate</span>
          <input
            type="range"
            min={0}
            max={(n - 1) * step}
            step={step}
            defaultValue={0}
            ref={rangeRef}
            onChange={onSlider}
            aria-valuetext={`Approximately ${Math.round(shown.estDeg)} degrees (estimated)`}
            data-native-cursor
          />
        </label>
        <p className={styles.cue} aria-hidden="true">
          <span className={styles.cueFine}>Drag to rotate</span>
          <span className={styles.cueTouch}>Swipe to rotate</span>
        </p>
      </div>
      {showNote ? (
        <p className={`${styles.note} t-annotation`}>
          {statusLabel ? `${statusLabel} · ` : ""}
          {n} frames from the approved video · angles estimated
          {loaded < n ? ` · loading ${loaded}/${n}` : ""}
        </p>
      ) : null}
    </div>
  );
}
