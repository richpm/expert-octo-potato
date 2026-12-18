"use client";

/**
 * Homepage campaign film (Rev 04 §05): inset, original 16:9, poster first,
 * muted, autoplaying, looping; no audio track, no added zoom, filter or
 * camera movement.
 *
 * - No visible control in the composition. Motion stays controllable:
 *   the site-wide ambient control (footer) pauses it, and a keyboard-only
 *   control appears on focus (WCAG 2.2.2).
 * - Plays only while on screen.
 * - Reduced motion: does not autoplay; the still (first frame) is shown.
 * - The still loads first (high priority); the film streams on playback.
 */

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useMotion } from "@/lib/motion/MotionProvider";
import { usePrefs } from "@/lib/prefs/prototypePrefs";
import { entranceFilm } from "@/content/campaign";
import styles from "./HomeModules.module.css";

export function CampaignFilm() {
  preload(entranceFilm.poster, { as: "image", fetchPriority: "high" });
  const ref = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotion();
  const { ambient } = usePrefs();
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);
  const playing = userPlay ?? (!reducedMotion && ambient === "on");

  // A later change of the site-wide ambient control takes over again.
  useEffect(() => setUserPlay(null), [ambient]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (playing && inView) v.play().catch(() => {});
    else v.pause();
  }, [playing, inView]);

  return (
    <div className={styles.film} data-campaign-film data-playing={playing ? "true" : "false"}>
      <video
        ref={ref}
        className={styles.filmVideo}
        src={entranceFilm.src}
        poster={entranceFilm.poster}
        width={entranceFilm.width}
        height={entranceFilm.height}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-label={entranceFilm.label}
      />
      <button
        type="button"
        className={styles.filmToggle}
        aria-pressed={!playing}
        onClick={() => setUserPlay(!playing)}
        data-film-toggle
      >
        {playing ? "Pause campaign film" : "Play campaign film"}
      </button>
    </div>
  );
}
