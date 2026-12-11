"use client";

/**
 * Product page continuity (Rev 02 §16): the page background follows the
 * section in view with a controlled cross-fade from the product's own
 * environment into Chalk (editorial duration, weighted ease); reduced motion
 * changes it instantly. No section index — the page reads as one spread.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion/MotionProvider";
import { useFooterInView } from "@/lib/useFooterInView";
import styles from "./ProductWorld.module.css";

export type WorldSection = { id: string; label: string; background: string };

export function WorldSections({ sections, children }: { sections: WorldSection[]; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { reducedMotion } = useMotion();
  const pastEnd = useFooterInView();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.set(root, { backgroundColor: sections[0].background });
    const ctx = gsap.context(() => {
      sections.forEach((s, i) => {
        const el = root.querySelector<HTMLElement>(`#${s.id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (st) => {
            if (!st.isActive) return;
            setActive(i);
            gsap.to(root, {
              backgroundColor: s.background,
              duration: reducedMotion ? 0 : 0.8,
              ease: "power2.inOut",
              overwrite: true,
            });
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [sections, reducedMotion]);

  return (
    <div
      ref={rootRef}
      className={styles.world}
      data-product-world data-active-section={sections[active].id}
      data-past-end={pastEnd ? "true" : "false"}
    >
      {children}
    </div>
  );
}
