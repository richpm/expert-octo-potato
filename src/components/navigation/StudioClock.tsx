"use client";

/**
 * Studio strip content: date · live time (Rev 06 §09 — the location is no
 * longer shown). Always the STUDIO's time zone (America/New_York), never the
 * visitor's. Time zone is PROVISIONAL (docs/decision-log.md D-078, D-083).
 * Factual only: no marketing text.
 *
 * Performance (Rev 06 §11): React renders once; the seconds are written
 * straight into the text node, so the header does not re-render every second.
 */
import { useEffect, useRef } from "react";
import styles from "./StudioClock.module.css";

export const STUDIO = { timeZone: "America/New_York" } as const;

const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO.timeZone, weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

export function StudioClock({ className }: { className?: string }) {
  const dateRef = useRef<HTMLTimeElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let id = 0;
    const update = () => {
      const now = new Date();
      const d = dateFmt.format(now);
      if (dateRef.current && dateRef.current.textContent !== d) {
        dateRef.current.textContent = d;
        dateRef.current.dateTime = now.toISOString().slice(0, 10);
      }
      if (timeRef.current) timeRef.current.textContent = timeFmt.format(now);
      // Align to the next whole second.
      id = window.setTimeout(update, 1000 - (now.getTime() % 1000) + 5);
    };
    update();
    return () => window.clearTimeout(id);
  }, []);
  return (
    <p className={[styles.clock, className].filter(Boolean).join(" ")} data-studio-clock data-time-zone={STUDIO.timeZone}>
      <time ref={dateRef} data-clock-date>
        {"\u00a0"}
      </time>
      <span className={styles.dot} aria-hidden="true">·</span>
      <span ref={timeRef} className={styles.time} data-clock-time>
        {"\u00a0"}
      </span>
    </p>
  );
}
