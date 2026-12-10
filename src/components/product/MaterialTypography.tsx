"use client";

/**
 * Material Typography (Technical Brief §14) — reusable.
 *
 * Letterforms filled with actual garment texture (`texture`) when supplied;
 * until then a labelled placeholder fill. Behaviour presets are ARTISTIC
 * INTERPRETATIONS of material character — never presented as measured
 * properties. Which preset belongs to which garment is a founder decision,
 * so none is assigned here; the visitor can preview each.
 *
 * Accessibility: the word is real text for assistive technology; the
 * animated letters are aria-hidden. Reduced motion shows each preset's
 * resting state without movement.
 */

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./MaterialTypography.module.css";

export type MaterialBehaviour = "weight" | "stretch" | "rigid" | "layered" | "distressed";

const BEHAVIOURS: { id: MaterialBehaviour; label: string; description: string }[] = [
  { id: "weight", label: "Weight", description: "Heavy materials produce weighted movement." },
  { id: "stretch", label: "Stretch", description: "Stretch materials expand and recover." },
  { id: "rigid", label: "Rigid", description: "Rigid materials retain their structure." },
  { id: "layered", label: "Layered", description: "Layered materials separate visually." },
  { id: "distressed", label: "Distressed", description: "Distressed materials reveal irregular surfaces." },
];

/** Deterministic irregular notch profile per letter (no randomness at render). */
function notchPolygon(seed: number): string {
  const pts: string[] = ["0% 0%", "100% 0%"];
  const steps = 6;
  for (let i = 1; i < steps; i++) {
    const y = (i / steps) * 100;
    const depth = ((seed * 37 + i * 53) % 23) + 4; // 4–26 %
    pts.push(`${100 - (i % 2 ? depth : 0)}% ${y}%`);
  }
  pts.push("100% 100%", "0% 100%");
  for (let i = steps - 1; i > 0; i--) {
    const y = (i / steps) * 100;
    const depth = ((seed * 29 + i * 41) % 19) + 3;
    pts.push(`${i % 2 ? 0 : depth}% ${y}%`);
  }
  return `polygon(${pts.join(", ")})`;
}

type Props = {
  word: string;
  /** URL of an actual garment texture photograph. */
  texture?: string;
  initial?: MaterialBehaviour;
};

export function MaterialTypography({ word, texture, initial = "weight" }: Props) {
  const { reducedMotion } = useMotion();
  const [behaviour, setBehaviour] = useState<MaterialBehaviour>(initial);
  const [run, setRun] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const groupId = useId();
  const letters = useMemo(() => Array.from(word), [word]);
  const current = BEHAVIOURS.find((b) => b.id === behaviour)!;

  // Fit the word to its container: never clipped, never wider than the stage.
  useEffect(() => {
    const root = rootRef.current;
    const el = root?.querySelector<HTMLElement>("[data-word]");
    if (!root || !el) return;
    const fit = () => {
      el.style.fontSize = "";
      const box = root.clientWidth;
      const natural = el.scrollWidth;
      if (natural > box) {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = `${Math.floor(fs * (box / natural) * 0.98)}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [word, behaviour]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const glyphs = root.querySelectorAll<HTMLElement>("[data-glyph]");
    const layers = root.querySelectorAll<HTMLElement>("[data-layer]");
    const word = root.querySelector<HTMLElement>("[data-word]");
    const ctx = gsap.context(() => {
      gsap.set([glyphs, layers, word], { clearProps: "transform,clipPath" });
      if (behaviour === "distressed") glyphs.forEach((g) => (g.style.clipPath = "inset(0)"));
      if (reducedMotion) {
        // Resting states only.
        if (behaviour === "layered") layers.forEach((l, i) => gsap.set(l, { x: `${i * 0.03}em`, y: `${i * 0.03}em` }));
        if (behaviour === "distressed") glyphs.forEach((g, i) => (g.style.clipPath = notchPolygon(i + 1)));
        return;
      }
      const tl = gsap.timeline();
      switch (behaviour) {
        case "weight":
          tl.fromTo(glyphs, { yPercent: -38 }, { yPercent: 0, duration: 1.1, ease: "power4.in", stagger: 0.06 });
          break;
        case "stretch":
          tl.to(glyphs, { scaleX: 1.32, duration: 0.55, ease: "power2.out", stagger: 0.04, transformOrigin: "50% 50%" }).to(
            glyphs,
            { scaleX: 1, duration: 0.9, ease: "power3.inOut", stagger: 0.04 },
            ">-0.2",
          );
          break;
        case "rigid":
          tl.fromTo(word, { xPercent: -6 }, { xPercent: 0, duration: 0.8, ease: "power3.out" });
          break;
        case "layered":
          layers.forEach((l, i) =>
            tl.fromTo(l, { x: 0, y: 0 }, { x: `${i * 0.06}em`, y: `${i * 0.06}em`, duration: 0.8, ease: "power3.inOut" }, 0),
          );
          layers.forEach((l, i) =>
            tl.to(l, { x: `${i * 0.03}em`, y: `${i * 0.03}em`, duration: 0.7, ease: "power3.inOut" }, 1.0),
          );
          break;
        case "distressed":
          glyphs.forEach((g, i) =>
            tl.fromTo(
              g,
              { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
              { clipPath: notchPolygon(i + 1), duration: 0.9, ease: "power2.inOut" },
              i * 0.05,
            ),
          );
          break;
      }
    }, root);
    return () => ctx.revert();
  }, [behaviour, run, reducedMotion]);

  const fill = texture ? { backgroundImage: `url(${texture})` } : undefined;
  const layerCount = behaviour === "layered" ? 3 : 1;

  return (
    <div className={styles.block} data-material-typography data-behaviour={behaviour}>
      <div ref={rootRef} className={styles.stage}>
        <p className={styles.srOnly}>{word}</p>
        <div className={styles.word} data-word aria-hidden="true">
          {Array.from({ length: layerCount }, (_, li) => (
            <span key={li} className={styles.layer} data-layer data-depth={li} style={{ zIndex: layerCount - li }}>
              {letters.map((ch, i) => (
                <span key={i} className={`${styles.glyph} ${texture ? styles.textured : styles.placeholderFill}`} style={fill} data-glyph={li === 0 ? "" : undefined}>
                  {ch === " " ? " " : ch}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <div role="radiogroup" aria-labelledby={`${groupId}-label`} className={styles.presets}>
          <span id={`${groupId}-label`} className="t-annotation">
            Behaviour preset
          </span>
          {BEHAVIOURS.map((b) => (
            <label key={b.id} className={styles.preset}>
              <input
                type="radio"
                name={`${groupId}-behaviour`}
                value={b.id}
                checked={behaviour === b.id}
                onChange={() => {
                  setBehaviour(b.id);
                  setRun((r) => r + 1);
                }}
              />
              <span>{b.label}</span>
            </label>
          ))}
          <button type="button" className={styles.replay} onClick={() => setRun((r) => r + 1)} disabled={reducedMotion}>
            Replay
          </button>
        </div>
        <p className={styles.caption}>
          <span>{current.description}</span>{" "}
          <span className="t-annotation">
            Artistic interpretation — not a measured material property. No preset is assigned to this garment yet.
          </span>
        </p>
        {!texture && (
          <p className="t-annotation">Placeholder fill — awaiting actual garment texture photography</p>
        )}
      </div>
    </div>
  );
}
