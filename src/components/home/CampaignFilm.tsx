"use client";

/**
 * Homepage entrance film (brief §01): muted, looping, autoplaying, original
 * aspect ratio, no audio track, no added zoom, filters or camera movement.
 *
 * - Plays only while on screen (saves battery; resumes on return).
 * - Pausable: the site-wide ambient control (Rev 02 §13) and a local
 *   Pause/Play button (WCAG 2.2.2).
 * - Reduced motion: does not autoplay; the still fallback is shown and the
 *   visitor may start the film explicitly.
 * - Loading fallback: the poster image, shown until the first frame is ready.
 */

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useMotion } from "@/lib/motion/MotionProvider";
import { usePrefs } from "@/lib/prefs/prototypePrefs";
import { entranceFilm } from "@/content/campaign";
import styles from "./HomeModules.module.css";

export function CampaignFilm() {
  // The still is the loading fallback and the first thing seen: fetch it
  // before anything else. The film itself streams only once playback starts.
  preload(entranceFilm.poster, { as: "image", fetchPriority: "high" });
  const ref = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotion();
  const { ambient } = usePrefs();
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);
  const playing = userPlay ?? (!reducedMotion && ambient === "on");

  // Respect a later change of the site-wide ambient control.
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
    v.muted = true; // never audible (the served file has no audio track either)
    if (playing && inView) {
      v.play().catch(() => {
        /* autoplay refused (e.g. data saver): the poster remains */
      });
    } else {
      v.pause();
    }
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
        className={`${styles.filmToggle} t-annotation`}
        aria-pressed={!playing}
        aria-label={`${playing ? "Pause" : "Play"} campaign film`}
        onClick={() => setUserPlay(!playing)}
        data-tone="light"
      >
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
