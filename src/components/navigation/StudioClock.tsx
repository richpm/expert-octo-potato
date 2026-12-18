"use client";

/**
 * Studio strip content (Rev 05 §05): date · live time · Atlanta, GA.
 * Always the STUDIO's time zone (America/New_York) — never the visitor's.
 * Location and time zone are PROVISIONAL (docs/decision-log.md D-078, D-083).
 * Factual only: no marketing text.
 */
import { useEffect, useState } from "react";
import styles from "./StudioClock.module.css";

export const STUDIO = { timeZone: "America/New_York", location: "Atlanta, GA" } as const;

const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO.timeZone, weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

export function StudioClock({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className={[styles.clock, className].filter(Boolean).join(" ")} data-studio-clock data-time-zone={STUDIO.timeZone}>
      <time dateTime={now?.toISOString()} data-clock-date>
        {now ? dateFmt.format(now) : "\u00a0"}
      </time>
      <span className={styles.dot} aria-hidden="true">·</span>
      <span className={styles.time} data-clock-time>
        {now ? timeFmt.format(now) : "\u00a0"}
      </span>
      <span className={styles.dot} aria-hidden="true">·</span>
      <span data-clock-location>{STUDIO.location}</span>
    </p>
  );
}
