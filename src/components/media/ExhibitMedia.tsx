"use client";

/**
 * ExhibitMedia — one component for every exhibited object: video now,
 * image sequences and 3D later, labelled placeholders meanwhile.
 *
 * Video rules
 * - Never modifies the asset: no filters, no playback-rate changes, no crop
 *   (object-fit: contain inside a frame of the video's own aspect ratio).
 * - Muted + playsInline; no audible media ever autoplays.
 * - preload="none" with a poster; the file loads only when playback is asked
 *   for, so the collection's video is never fetched on initial entry.
 * - `active` asks to play; the global budget (playback.ts) caps concurrency.
 * - Reduced motion: never plays automatically. `active` is ignored unless
 *   `allowWithReducedMotion` is set by an explicit visitor action.
 */

import { useEffect, useRef } from "react";
import type { Media } from "@/lib/products/types";
import { useMotion } from "@/lib/motion/MotionProvider";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { requestPlay, release } from "./playback";
import styles from "./ExhibitMedia.module.css";

type Props = {
  media: Media;
  /** Request playback (hover, selection, in-view). */
  active?: boolean;
  /** Visitor explicitly pressed play — permitted even with reduced motion. */
  allowWithReducedMotion?: boolean;
  /** Show the temporary/placeholder status tag. */
  showStatus?: boolean;
  /** Placeholder rendering: "panel" (labelled) or "shape" (silhouette only). */
  placeholderStyle?: "panel" | "shape";
  className?: string;
};

export function ExhibitMedia({
  media,
  active = false,
  allowWithReducedMotion = false,
  showStatus = false,
  placeholderStyle = "panel",
  className,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotion();
  const shouldPlay = active && (!reducedMotion || allowWithReducedMotion);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (shouldPlay) {
      if (v.preload !== "auto") v.preload = "auto";
      requestPlay(v);
    } else {
      release(v);
    }
  }, [shouldPlay]);

  useEffect(() => {
    const v = videoRef.current;
    return () => {
      if (v) release(v);
    };
  }, []);

  const cls = [styles.media, className].filter(Boolean).join(" ");

  if (media.kind === "video") {
    return (
      <div
        className={cls}
        style={{ aspectRatio: `${media.width} / ${media.height}`, background: media.environment }}
        data-surface="media"
        data-media-status={media.status}
      >
        <video
          ref={videoRef}
          className={styles.video}
          src={media.src}
          poster={media.poster}
          width={media.width}
          height={media.height}
          muted
          playsInline
          loop
          preload="none"
          aria-label={media.alt}
          disablePictureInPicture
        />
        {showStatus && media.status !== "final" ? (
          <span className={`${styles.status} t-annotation`}>
            {media.status === "temporary" ? "Temporary asset" : "Placeholder"}
          </span>
        ) : null}
      </div>
    );
  }

  if (media.kind === "placeholder") {
    if (placeholderStyle === "shape") {
      return (
        <div
          className={[cls, styles.shape].join(" ")}
          role="img"
          aria-label={`Placeholder — ${media.subject}`}
          data-surface="media"
          data-media-status="placeholder"
        />
      );
    }
    return (
      <Placeholder
        subject={media.subject}
        reason="Awaiting approved asset"
        ratio="auto"
        surface="media"
        className={[cls, styles.panel].join(" ")}
      />
    );
  }

  // Image sequences and 3D models are supported by the data model but no
  // approved assets exist yet (Phase 03+). Render a labelled placeholder.
  return (
    <Placeholder
      subject={`${media.kind === "model" ? "3D model" : "Image sequence"} — not yet implemented`}
      reason="Phase 03"
      ratio="auto"
      surface="media"
      className={[cls, styles.panel].join(" ")}
    />
  );
}
