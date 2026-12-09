"use client";

/**
 * Media that plays only while on screen, with a visible pause control
 * (WCAG 2.2.2 — moving content longer than 5 s must be pausable).
 * Reduced motion: starts paused; the visitor may play it explicitly.
 */
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/products/types";
import { useMotion } from "@/lib/motion/MotionProvider";
import { ExhibitMedia } from "@/components/media/ExhibitMedia";
import styles from "./InViewMedia.module.css";

export function InViewMedia({ media, className, label }: { media: Media; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const { reducedMotion } = useMotion();
  const playing = userPlay ?? !reducedMotion;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={[styles.wrap, className].filter(Boolean).join(" ")}>
      <ExhibitMedia media={media} active={inView && playing} allowWithReducedMotion={userPlay === true} showStatus />
      {media.kind === "video" ? (
        <button
          type="button"
          className={`${styles.toggle} t-annotation`}
          aria-pressed={!playing}
          aria-label={`${playing ? "Pause" : "Play"} rotation — ${label}`}
          onClick={() => setUserPlay(!playing)}
        >
          {playing ? "Pause" : "Play"}
        </button>
      ) : null}
    </div>
  );
}
