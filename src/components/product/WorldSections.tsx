"use client";

/**
 * Product World progression (Technical Brief §10): Living Artwork →
 * Experimental Laboratory. The page background follows the section in view
 * with a controlled cross-fade (editorial duration, weighted ease); reduced
 * motion changes it instantly. A compact section index shows progress and
 * gives direct access to each section.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion/MotionProvider";
import { useFooterInView } from "@/lib/useFooterInView";
import styles from "./ProductWorld.module.css";

export type WorldSection = { id: string; number: string; label: string; background: string };

export function WorldSections({ sections, children }: { sections: WorldSection[]; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { reducedMotion, scrollTo } = useMotion();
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
      <nav className={styles.index} aria-label="Product sections">
        <ol>
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={i === active ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById(s.id);
                  if (!target) return;
                  scrollTo(target);
                  target.focus({ preventScroll: true });
                  history.replaceState(null, "", `#${s.id}`);
                }}
              >
                <span className={styles.indexNum}>{s.number}</span>
                <span className={styles.indexLabel}>{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {children}
    </div>
  );
}
