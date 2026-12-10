"use client";

/**
 * Deconstructed (Technical Brief §13) — modular scroll-driven reveal of
 * garment components.
 *
 * ARCHITECTURE ONLY until actual garment documentation is supplied: every
 * slot is a labelled placeholder. Slot TYPES (panel, lining, hardware,
 * annotation, material description) are the brief's list; none of them
 * asserts that this garment has such a component.
 *
 * ≥1024px with motion: the stage pins and the stacked slots separate as the
 * visitor scrolls (scrubbed, no easing overshoot). Otherwise: a static list.
 */

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion/MotionProvider";
import { pinType } from "@/lib/motion/pinType";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import styles from "./Deconstructed.module.css";

export type ComponentSlot = {
  id: string;
  kind: "Panel imagery" | "Lining" | "Hardware" | "Construction annotation" | "Material description";
  /** Actual documentation image, when supplied. */
  src?: string;
  /** Actual description, when supplied. */
  text?: string;
};

type Props = { slots: ComponentSlot[] };

const STAGGER = 0.8;

export function Deconstructed({ slots }: Props) {
  const { reducedMotion, smoothScroll } = useMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const animated = wide && !reducedMotion;
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !animated) return;
    const layers = gsap.utils.toArray<HTMLElement>("[data-slot]", root);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.6}`,
          pin: true,
          pinType: pinType(smoothScroll),
          anticipatePin: 1,
          scrub: 0.6,
          invalidateOnRefresh: true,
          // Active = the component currently leaving the stack.
          onUpdate: (st) => {
            const total = (slots.length - 1) * STAGGER + 1;
            setActive(Math.min(slots.length - 1, Math.floor((st.progress * total) / STAGGER)));
          },
        },
      });
      // Components leave the stack one at a time, each to its own place.
      const mid = (slots.length - 1) / 2;
      layers.forEach((l, i) => {
        tl.fromTo(
          l,
          { xPercent: 0, yPercent: 0 },
          { xPercent: (i - mid) * 112, yPercent: (i % 2 ? 1 : -1) * 6, duration: 1 },
          i * STAGGER,
        );
      });
    }, root);
    return () => ctx.revert();
  }, [animated, slots.length, smoothScroll]);

  return (
    <div ref={rootRef} className={styles.root} data-deconstructed data-animated={animated ? "true" : "false"}>
      <p className={`${styles.notice} t-annotation`}>
        Architecture demonstration · component slots are placeholders · nothing here describes this garment&apos;s construction
      </p>
      {animated && (
        <p className={`${styles.progress} t-annotation`} aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / {String(slots.length).padStart(2, "0")} · {slots[active].kind}
        </p>
      )}
      <ol className={styles.stack}>
        {slots.map((s, i) => (
          <li
            key={s.id}
            className={styles.slot}
            data-slot
            data-active={animated && i === active ? "true" : undefined}
            style={{ zIndex: slots.length - i, "--i": i } as React.CSSProperties}
          >
            <div className={styles.card} data-surface="chalk">
              {s.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.src} alt={`${s.kind}`} />
              ) : (
                <span className={styles.hatch} aria-hidden="true" />
              )}
              <span className={styles.caption}>
                <span className="t-annotation">
                  {String(i + 1).padStart(2, "0")} · {s.src || s.text ? "Documentation" : "Placeholder"}
                </span>
                <span className={styles.kind}>{s.kind}</span>
                <span className="t-annotation">{s.text ?? "Awaiting actual garment documentation"}</span>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Keep ScrollTrigger registered when this module is used in isolation.
gsap.registerPlugin(ScrollTrigger);
