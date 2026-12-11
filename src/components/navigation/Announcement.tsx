"use client";

/**
 * Scrolling announcement strip (Rev 02 §09).
 *
 * - Seamless loop: the sequence is rendered twice and the track moves by
 *   exactly one sequence width (CSS animation, compositor-only transform).
 *   Speed is constant in px/s whatever the text length.
 * - Pause: a real <button aria-pressed> (WCAG 2.2.2). Hover/focus inside the
 *   strip also holds it still while it is being read.
 * - Reduced motion: no movement; the first item is shown statically and the
 *   pause control is not needed.
 * - Screen readers get one plain list; the duplicate copy is aria-hidden.
 * - Small text never sits on DONKOR Blue: the strip is Phantom Black with
 *   Chalk text; DONKOR Blue is tested as the non-text separator mark.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { announcement } from "@/content/announcement";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";
import styles from "./Announcement.module.css";

const SPEED_PX_PER_S = 42;

function SequenceCopy({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function Announcement() {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [loop, setLoop] = useState({ width: 0, copies: 2 });
  const seqRef = useRef<HTMLUListElement>(null);

  // Enough copies to cover the strip at any moment; the track then moves by
  // exactly one sequence width, so the loop point is invisible.
  useEffect(() => {
    const el = seqRef.current;
    if (!el) return;
    const measure = () => {
      const width = el.offsetWidth;
      const strip = el.closest("section")?.clientWidth ?? window.innerWidth;
      if (width > 0) setLoop({ width, copies: Math.ceil(strip / width) + 1 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);

  if (!announcement.enabled || announcement.items.length === 0) return null;

  const sequence = (hidden: boolean) => (
    <ul
      ref={hidden ? undefined : seqRef}
      role="list"
      className={styles.sequence}
      aria-hidden={hidden || undefined}
    >
      {announcement.items.map((item, i) => (
        <li key={i} className={styles.item}>
          <span className={styles.mark} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );

  const moving = !reducedMotion;

  return (
    <section
      className={styles.strip}
      aria-label="Announcements"
      data-surface="black"
      data-announcement
      data-paused={paused || undefined}
      data-static={!moving || undefined}
    >
      <div className={styles.viewport}>
        <div
          className={styles.track}
          style={
            {
              "--marquee-distance": `${-loop.width}px`,
              "--marquee-duration": `${Math.max(8, loop.width / SPEED_PX_PER_S)}s`,
            } as CSSProperties
          }
        >
          {sequence(false)}
          {moving && Array.from({ length: loop.copies - 1 }, (_, i) => <SequenceCopy key={i}>{sequence(true)}</SequenceCopy>)}
        </div>
      </div>
      {moving && (
        <button
          type="button"
          className={styles.pause}
          aria-pressed={paused}
          aria-label="Pause announcements"
          onClick={() => setPaused((p) => !p)}
          data-announcement-pause
        >
          <span aria-hidden="true" className={paused ? styles.iconPlay : styles.iconPause} />
        </button>
      )}
    </section>
  );
}
