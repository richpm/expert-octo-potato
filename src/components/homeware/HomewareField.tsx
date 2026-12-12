"use client";

/**
 * HomewareField — the provisional Homeware presentation (Revision 03 §09,
 * §10; Gufram cited for interaction and artistic presentation).
 *
 * Objects-to-come sit at different scales and heights on Glacier, each a
 * labelled placeholder. Movement: a slow float (ambient — paused by the
 * site control) and scroll-driven depth, where nearer items travel further
 * than distant ones. Hover/focus lifts an item. Reduced motion: still.
 * No products, names or prices are invented.
 */

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { useMotion } from "@/lib/motion/MotionProvider";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { homewareCategories, homewareStatus } from "@/content/homeware";
import styles from "./HomewareField.module.css";

export function HomewareField({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const { reducedMotion } = useMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-depth]"));
    const setters = items.map((el) => gsap.quickSetter(el, "y", "px"));
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    const tick = () => {
      if (!visible) return;
      const r = root.getBoundingClientRect();
      // −1 (entering from below) … 1 (leaving at the top)
      const p = Math.max(-1, Math.min(1, ((innerHeight - r.top) / (innerHeight + r.height)) * 2 - 1));
      items.forEach((el, i) => setters[i](-p * 40 * Number(el.dataset.depth)));
    };
    gsap.ticker.add(tick);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      gsap.set(items, { clearProps: "transform" });
    };
  }, [reducedMotion]);

  return (
    <ul ref={ref} role="list" className={`${styles.field} ${compact ? styles.compact : ""}`} data-surface="glacier" data-homeware-field>
      {homewareCategories.map((c, i) => (
        <li
          key={c.id}
          className={styles.item}
          style={{ "--scale": c.scale, "--drop": c.drop, "--i": i } as CSSProperties}
          data-depth={c.depth}
          data-homeware-category={c.id}
        >
          <div className={styles.float}>
            <Placeholder subject={c.label} reason={homewareStatus} ratio="4 / 5" tone="glacier" className={styles.object} />
          </div>
          {c.link && (
            <Link href={c.link.href} className={styles.link} data-cursor="open">
              {c.link.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
