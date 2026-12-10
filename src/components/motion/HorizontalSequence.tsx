"use client";

/**
 * HorizontalSequence — selective horizontal movement driven by vertical
 * scroll ("Against the Grain", Technical Brief §04).
 *
 * Behaviour
 * - ≥768px, motion allowed: the section pins and its track translates
 *   horizontally while the visitor scrolls vertically. The pinned distance
 *   equals the track overflow, so the sequence always releases naturally.
 * - <768px or reduced motion: no pinning. The track becomes a native
 *   horizontal swipe row with scroll-snap (touch equivalent of the effect).
 * - Keyboard: focusing an item inside the pinned track scrolls the page to
 *   the point where that item is in view, so focus is never hidden.
 */

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion/MotionProvider";
import { pinType } from "@/lib/motion/pinType";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import styles from "./HorizontalSequence.module.css";

type Props = {
  children: ReactNode;
  /** Accessible name for the sequence region. */
  label: string;
  className?: string;
  /** Set false to always use the native swipe row (no pinning). */
  pin?: boolean;
  /** Extra class for the track element. */
  trackClassName?: string;
  /** Content kept inside the pinned area, above the track (e.g. controls). */
  header?: ReactNode;
};

export function HorizontalSequence({ children, label, className, pin = true, trackClassName, header }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, scrollTo, smoothScroll } = useMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const pinned = pin && wide && !reducedMotion;

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!pinned || !section || !track) return;

    const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          pinType: pinType(smoothScroll),
          anticipatePin: 1,
          scrub: true, // Lenis already provides the weighted smoothing
          invalidateOnRefresh: true,
        },
      });

      const onFocus = (e: FocusEvent) => {
        const st = tween.scrollTrigger;
        const item = (e.target as HTMLElement).closest<HTMLElement>("[data-sequence-item]");
        if (!st || !item) return;
        const d = distance();
        if (d === 0) return;
        const target = Math.min(d, Math.max(0, item.offsetLeft - section.clientWidth * 0.2));
        scrollTo(st.start + (target / d) * (st.end - st.start), { immediate: true });
      };
      track.addEventListener("focusin", onFocus);
      return () => track.removeEventListener("focusin", onFocus);
    }, section);

    return () => ctx.revert();
  }, [pinned, scrollTo, smoothScroll]);

  useEffect(() => {
    // Layout changed between pinned/unpinned — recalculate all triggers.
    ScrollTrigger.refresh();
  }, [pinned]);

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className={[styles.section, pinned ? styles.pinned : styles.native, className]
        .filter(Boolean)
        .join(" ")}
    >
      {header}
      <div
        ref={trackRef}
        className={[styles.track, trackClassName].filter(Boolean).join(" ")}
        data-cursor={pinned ? undefined : "drag"}
        data-sequence-track
      >
        {children}
      </div>
    </section>
  );
}

export function SequenceItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-sequence-item className={[styles.item, className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
