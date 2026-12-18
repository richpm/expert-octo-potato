"use client";

/**
 * RTW alternate view (Rev 04 §06): the approved rotation plays over the
 * still while the tile is hovered or focused — only where real 360° media
 * exists. Never for Exclusive or Supply; never on the homepage. Not under
 * reduced motion or when motion is paused. The file loads only on demand.
 */
import { useEffect, useRef } from "react";
import type { VideoMedia } from "@/lib/products/types";
import { useMotion } from "@/lib/motion/MotionProvider";
import { usePrefs } from "@/lib/prefs/prototypePrefs";

export function HoverSpin({ media, active }: { media: VideoMedia; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotion();
  const { ambient } = usePrefs();
  const play = active && !reducedMotion && ambient !== "paused";

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (play) {
      v.play().catch(() => {});
    } else {
      v.pause();
      v.currentTime = 0;
    }
  }, [play]);

  if (reducedMotion) return null;
  return (
    <video
      ref={ref}
      src={media.src}
      poster={media.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      data-hover-spin
      style={{ opacity: play ? 1 : 0 }}
    />
  );
}
