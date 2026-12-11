"use client";

/**
 * EditorialPhoto — a supplied campaign photograph, shown unaltered.
 *
 * Movement (brief §07): a progressive reveal the first time the photograph
 * enters the viewport (it is uncovered from its base edge, no fade or
 * filter), then a subtle positional drift of the whole frame while it
 * crosses the screen. The image itself is never scaled, cropped or
 * animated. Works inside the pinned horizontal sequence because both are
 * driven by the photograph's actual on-screen position, not by page scroll.
 *
 * Reduced motion: no reveal, no drift. Without JavaScript: fully visible.
 * An "awaiting" entry renders a labelled placeholder (CLAUDE.md).
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMotion } from "@/lib/motion/MotionProvider";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { srcSet, type CampaignImage } from "@/content/campaign";
import styles from "./EditorialPhoto.module.css";

type Props = {
  image: CampaignImage;
  /** `sizes` attribute — the rendered width at each breakpoint. */
  sizes: string;
  className?: string;
  /** Drift amplitude in px (vertical). 0 disables drift. */
  drift?: number;
  /** Eager-load when the photograph is likely in the first view. */
  priority?: boolean;
  /** Set false where a parent already reveals the photograph. */
  reveal?: boolean;
};

export function EditorialPhoto({ image, sizes, className, drift = 18, priority = false, reveal = true }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    // Reveal once. Hidden only if not already on screen when JS runs.
    const r = el.getBoundingClientRect();
    const onScreen = r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
    if (reveal && !onScreen) el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (reveal) el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);

    // Drift: frame moves a few px vertically relative to its horizontal
    // (and vertical) position on screen. Runs on the shared GSAP clock.
    let visible = false;
    const vio = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    vio.observe(el);
    const set = gsap.quickSetter(el, "y", "px");
    const tick = () => {
      if (!visible || !drift) return;
      const b = el.getBoundingClientRect();
      const cx = (b.left + b.width / 2) / innerWidth - 0.5;
      const cy = (b.top + b.height / 2) / innerHeight - 0.5;
      set(Math.max(-1, Math.min(1, cx + cy)) * drift);
    };
    gsap.ticker.add(tick);

    return () => {
      io.disconnect();
      vio.disconnect();
      gsap.ticker.remove(tick);
      delete el.dataset.reveal;
      gsap.set(el, { clearProps: "transform" });
    };
  }, [reducedMotion, drift, reveal]);

  if (image.status === "awaiting") {
    return (
      <Placeholder
        subject={image.subject}
        reason="Supplied photograph not yet received"
        ratio={image.ratio}
        surface="media"
        className={className}
      />
    );
  }

  return (
    <figure ref={ref} className={[styles.photo, className].filter(Boolean).join(" ")} data-surface="media" data-campaign-photo={image.id}>
      {/* eslint-disable-next-line @next/next/no-img-element -- founder-supplied derivatives served as-is */}
      <img
        className={styles.image}
        src={image.src[image.src.length - 1].url}
        srcSet={srcSet(image)}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        style={image.focus ? { objectPosition: image.focus } : undefined}
      />
    </figure>
  );
}
