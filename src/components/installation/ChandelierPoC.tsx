"use client";

/**
 * Chandelier installation — TECHNICAL PROOF OF CONCEPT (Rev 02 §12).
 *
 * TEMPORARY GEOMETRY. The shapes below are neutral triangular "shards"
 * arranged in a hanging mass. They are NOT a chandelier design and the
 * reconstruction target is a neutral grid, NOT a DONKOR symbol (neither is
 * approved — §12, §26). Only the timing, physics and performance of the four
 * stages are being demonstrated:
 *
 *   01 Suspension     — continuous pendulum sway, independent of input
 *   02 Displacement   — release and fall, scrubbed by scroll
 *   03 Impact         — the mass breaks into its fragments (deterministic,
 *                       so it scrubs backwards and forwards identically)
 *   04 Reconstruction — fragments travel to the target arrangement
 *
 * One clock: drawing runs on the GSAP ticker (which also drives Lenis).
 * Canvas 2D, ~50 polygons, no dependencies. Sticky stage inside a tall
 * section — the page scrolls normally, nothing is pinned or blocked, and
 * a skip link jumps past it. No sound. Reduced motion: four static frames.
 * Ambient sway respects the site-wide ambient pause and its own button.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useMotion } from "@/lib/motion/MotionProvider";
import { usePrefs } from "@/lib/prefs/prototypePrefs";
import styles from "./ChandelierPoC.module.css";

type Vec = { x: number; y: number };
type Shard = {
  pts: Vec[]; // local polygon, relative to centroid (unit space)
  home: Vec; // centroid relative to mass centre (unit space)
  vel: Vec; // scatter velocity at impact
  spin: number; // rad per unit time
  target: Vec; // reconstruction position (unit space)
  shade: number; // 0..1 → Chalk / Silver
};

/** Seeded PRNG so every visit (and every scrub) is identical. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** Neutral inverted-triangle mass split into triangles (temporary geometry). */
function buildShards(): Shard[] {
  const r = rng(7);
  const rows = 6;
  const shards: Shard[] = [];
  for (let row = 0; row < rows; row++) {
    const w = (rows - row) / rows; // narrows downward
    const y0 = row / rows;
    const y1 = (row + 1) / rows;
    const w1 = (rows - row - 1) / rows;
    const cols = rows - row + 2;
    for (let c = 0; c < cols; c++) {
      const a = -w + (2 * w * c) / cols;
      const b = -w + (2 * w * (c + 1)) / cols;
      const a1 = -w1 + (2 * w1 * c) / cols;
      const b1 = -w1 + (2 * w1 * (c + 1)) / cols;
      const tris: Vec[][] = [
        [{ x: a, y: y0 }, { x: b, y: y0 }, { x: a1, y: y1 }],
        [{ x: b, y: y0 }, { x: b1, y: y1 }, { x: a1, y: y1 }],
      ];
      for (const t of tris) {
        const cx = (t[0].x + t[1].x + t[2].x) / 3;
        const cy = (t[0].y + t[1].y + t[2].y) / 3;
        shards.push({
          pts: t.map((p) => ({ x: p.x - cx, y: p.y - cy })),
          home: { x: cx, y: cy - 0.5 },
          vel: { x: (r() - 0.5) * 2.4 + cx * 1.6, y: -0.6 - r() * 1.4 },
          spin: (r() - 0.5) * 9,
          target: { x: 0, y: 0 },
          shade: r(),
        });
      }
    }
  }
  // Reconstruction target: a neutral square grid (placeholder — not a symbol).
  const n = Math.ceil(Math.sqrt(shards.length));
  shards.forEach((s, i) => {
    s.target = { x: ((i % n) - (n - 1) / 2) * 0.2, y: (Math.floor(i / n) - (n - 1) / 2) * 0.2 };
  });
  return shards;
}

const ease = {
  in: (t: number) => t * t * t,
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Stage boundaries in scroll progress. */
const FALL_END = 0.32;
const IMPACT_END = 0.62;

function stageOf(p: number) {
  if (p <= 0.02) return 1;
  if (p < FALL_END) return 2;
  if (p < IMPACT_END) return 3;
  return 4;
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, shards: Shard[], progress: number, swayAngle: number) {
  ctx.clearRect(0, 0, w, h);
  const unit = Math.min(w, h) * 0.22;
  const pivot = { x: w / 2, y: 0 };
  const hangY = h * 0.32;
  const floorY = h * 0.84;

  const fall = ease.in(clamp01(progress / FALL_END));
  const impactT = clamp01((progress - FALL_END) / (IMPACT_END - FALL_END));
  const rebuild = ease.inOut(clamp01((progress - IMPACT_END) / (1 - IMPACT_END)));

  // Sway fades out as the mass releases.
  const angle = swayAngle * (1 - clamp01(progress / 0.08));
  const centre = {
    x: pivot.x + Math.sin(angle) * hangY,
    y: Math.cos(angle) * hangY + fall * (floorY - unit * 0.55 - hangY),
  };

  // Suspension line — detaches on release.
  if (progress < 0.05) {
    ctx.strokeStyle = "#B5B5B5";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(centre.x, centre.y - unit * 0.5);
    ctx.stroke();
  }

  // Floor rule.
  ctx.strokeStyle = "#B5B5B5";
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, floorY);
  ctx.lineTo(w * 0.9, floorY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const T = 1.6; // impact time scale
  const g = 2.6; // gravity in units / T²
  const reconCentre = { x: w / 2, y: h * 0.5 };

  for (const s of shards) {
    // Position after impact (deterministic ballistic path, floor-clamped).
    const t = impactT * T;
    const scattered = {
      x: s.home.x + s.vel.x * t,
      y: Math.min(s.home.y + s.vel.y * t + 0.5 * g * t * t, (floorY - centre.y) / unit + 0.02 * s.shade),
    };
    const rot0 = angle + s.spin * t * 0.6;
    const local = impactT > 0 ? scattered : s.home;
    let x = centre.x + local.x * unit;
    let y = centre.y + local.y * unit;
    let rot = impactT > 0 ? rot0 : angle;

    if (rebuild > 0) {
      const tx = reconCentre.x + s.target.x * unit;
      const ty = reconCentre.y + s.target.y * unit;
      x += (tx - x) * rebuild;
      y += (ty - y) * rebuild;
      rot = rot * (1 - rebuild);
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    s.pts.forEach((p, i) => (i ? ctx.lineTo(p.x * unit, p.y * unit) : ctx.moveTo(p.x * unit, p.y * unit)));
    ctx.closePath();
    ctx.fillStyle = s.shade > 0.55 ? "#F1F0EA" : "#B5B5B5";
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

export function ChandelierPoC() {
  const { reducedMotion } = useMotion();
  const { ambient } = usePrefs();
  const [swayPaused, setSwayPaused] = useState(false);
  const [stage, setStage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shards = useMemo(buildShards, []);
  const paused = swayPaused || ambient === "paused";
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const section = sectionRef.current!;
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let swayTime = 0;
    let last = gsap.ticker.time;
    let lastStage = 0;
    const tick = () => {
      const now = gsap.ticker.time;
      if (!pausedRef.current) swayTime += now - last;
      last = now;
      const r = section.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const progress = travel > 0 ? clamp01(-r.top / travel) : 0;
      // Natural pendulum: ~4.4 s period, ±3.5°.
      const sway = Math.sin((swayTime * 2 * Math.PI) / 4.4) * ((3.5 * Math.PI) / 180);
      draw(ctx, w, h, shards, progress, sway);
      const st = stageOf(progress);
      if (st !== lastStage) {
        lastStage = st;
        setStage(st);
        section.dataset.stage = String(st);
      }
      section.dataset.progress = progress.toFixed(3);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
    };
  }, [reducedMotion, shards]);

  if (reducedMotion) return <StaticStages shards={shards} />;

  return (
    <section ref={sectionRef} className={styles.installation} aria-label="Chandelier installation — proof of concept" data-surface="black" data-chandelier data-stage="1">
      <a href="#after-installation" className={styles.skip}>
        Skip installation
      </a>
      <div className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label="Temporary geometry demonstrating suspension, fall, impact and reconstruction" />
        <p className={styles.caption} aria-live="polite">
          Stage {String(stage).padStart(2, "0")} — {["Suspension", "Displacement", "Impact", "Reconstruction"][stage - 1]}
        </p>
        <button type="button" className={styles.pause} aria-pressed={swayPaused} onClick={() => setSwayPaused((p) => !p)} data-sway-toggle>
          {swayPaused ? "Play sway" : "Pause sway"}
        </button>
      </div>
    </section>
  );
}

const STILL_FRAMES = [0, 0.2, 0.5, 1];

/** Reduced motion: the four stages as still frames, no movement. */
function StaticStages({ shards }: { shards: Shard[] }) {
  const refs = useRef<(HTMLCanvasElement | null)[]>([]);
  useEffect(() => {
    refs.current.forEach((c, i) => {
      if (!c) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, c.clientWidth, c.clientHeight, shards, STILL_FRAMES[i], 0);
    });
  }, [shards]);
  return (
    <section className={styles.static} aria-label="Chandelier installation — proof of concept (still frames)" data-surface="black" data-chandelier data-static>
      <ol className={styles.frames}>
        {["Suspension", "Displacement", "Impact", "Reconstruction"].map((name, i) => (
          <li key={name}>
            <canvas ref={(el) => { refs.current[i] = el; }} className={styles.frameCanvas} role="img" aria-label={`Stage ${i + 1}: ${name} (temporary geometry)`} />
            <span>
              {String(i + 1).padStart(2, "0")} — {name}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
