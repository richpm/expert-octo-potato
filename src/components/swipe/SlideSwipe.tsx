"use client";

/**
 * SlideSwipe — one reusable horizontal sequence (Revision 06 §05, §06).
 *
 * Two instances only, each placed explicitly:
 * - `editorial` (homepage): photographic storytelling, no captions.
 * - `exhibition` (1/1): product discovery; every item links to its product.
 *
 * Desktop (fine pointer, ≥ 900px, motion allowed): the section is held with
 * `position: sticky` while vertical scrolling moves the row horizontally
 * (GSAP ScrollTrigger scrub, transform only). After the final item the page
 * scrolls on; scrolling back reverses it. Nothing is trapped: the section's
 * height is exactly the horizontal distance plus one screen.
 * Touch / small screens / reduced motion: a native horizontal scroller
 * (scroll-snap, proximity) — vertical page scrolling is untouched.
 *
 * Layout (D-090): every item shares one row height and takes its width from
 * its own frame ratio, so nothing is cropped, nothing overlaps and the gap
 * is the same throughout. Keyboard: items are reachable with Tab; focus
 * brings the item into view; a skip link jumps past the row.
 */
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion/MotionProvider";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import styles from "./SlideSwipe.module.css";

gsap.registerPlugin(ScrollTrigger);

export type SlideItem = {
  key: string;
  /** Width / height of the item's frame. */
  ratio: number;
  /** The image (or labelled placeholder) — rendered whole inside the frame. */
  media: ReactNode;
  /** Exhibition: the product page. */
  href?: string;
  /** Exhibition: name / status under the frame. */
  caption?: ReactNode;
  /** Accessible name for the link (exhibition). */
  label?: string;
};

type Props = {
  items: SlideItem[];
  variant: "editorial" | "exhibition";
  /** Accessible name of the sequence. */
  ariaLabel: string;
  /** Optional visible heading (exhibition). */
  heading?: ReactNode;
  className?: string;
  /**
   * Allow the held, scroll-driven mode on desktop (default true). Pass
   * false when the row has too little approved photography to justify a
   * held scroll distance (Rev 07 §11) — it then stays a native row.
   */
  pin?: boolean;
};

const PIN_QUERY = "(min-width: 900px) and (hover: hover) and (pointer: fine)";

export function SlideSwipe({ items, variant, ariaLabel, heading, className, pin = true }: Props) {
  const { reducedMotion, scrollTo } = useMotion();
  const wide = useMediaQuery(PIN_QUERY, false);
  const pinned = pin && wide && !reducedMotion;
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);
  const skipId = useId().replace(/:/g, "");

  // Horizontal distance = track width beyond the viewport.
  useEffect(() => {
    const track = trackRef.current;
    if (!pinned || !track) return;
    const measure = () => setDistance(Math.max(0, Math.ceil(track.scrollWidth - track.parentElement!.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(track.parentElement!);
    return () => ro.disconnect();
  }, [pinned]);

  // Scroll-scrubbed horizontal movement while the viewport is held.
  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!pinned || !root || !track || distance <= 0) return;
    const tween = gsap.fromTo(
      track,
      { x: 0 },
      {
        x: -distance,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      },
    );
    ScrollTrigger.refresh();
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, [pinned, distance]);

  // Keyboard: a focused item is brought into view (vertical scroll maps to x).
  const onFocus = (e: React.FocusEvent) => {
    if (!pinned) return;
    const li = (e.target as HTMLElement).closest("li");
    const root = rootRef.current;
    const track = trackRef.current;
    if (!li || !root || !track) return;
    const view = track.parentElement!.clientWidth;
    const x = Math.max(0, Math.min(distance, li.offsetLeft + li.offsetWidth / 2 - view / 2));
    const top = root.getBoundingClientRect().top + window.scrollY;
    scrollTo(top + x, { immediate: true });
  };

  return (
    <section
      ref={rootRef}
      className={[styles.swipe, className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-mode={pinned ? "pin" : "native"}
      data-pin={pin ? undefined : "off"}
      style={pinned ? ({ "--distance": `${distance}px` } as CSSProperties) : undefined}
      aria-label={ariaLabel}
      data-slide-swipe={variant}
    >
      <a className={styles.skip} href={`#${skipId}`}>
        Skip {ariaLabel}
      </a>
      <div className={styles.viewport} data-swipe-viewport>
        {heading ? <div className={styles.heading}>{heading}</div> : null}
        <ul
          ref={trackRef}
          role="list"
          className={styles.track}
          onFocus={onFocus}
          tabIndex={pinned ? undefined : 0}
          aria-label={ariaLabel}
          data-swipe-track
        >
          {items.map((it) => (
            <li key={it.key} className={styles.item} style={{ "--r": it.ratio } as CSSProperties} data-swipe-item={it.key}>
              {it.href ? (
                <Link href={it.href} className={styles.link} aria-label={it.label} data-swipe-link>
                  <span className={styles.frame}>{it.media}</span>
                  {it.caption ? <span className={styles.caption}>{it.caption}</span> : null}
                </Link>
              ) : (
                <span className={styles.frame}>{it.media}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <span id={skipId} tabIndex={-1} className={styles.after} />
    </section>
  );
}
