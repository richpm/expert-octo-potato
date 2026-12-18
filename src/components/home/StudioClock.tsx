"use client";

/**
 * Factual date / live time / location box (Rev 04 §05). No marketing text.
 * Always the STUDIO's time zone — never the visitor's location.
 * Studio: America/New_York. "Atlanta, Georgia" is PROPOSED, pending founder
 * confirmation (docs/decision-log.md D-078).
 */
import { useEffect, useState } from "react";
import styles from "./HomeModules.module.css";

export const STUDIO = { timeZone: "America/New_York", location: "Atlanta, Georgia" } as const;

const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO.timeZone, weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

export function StudioClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className={`${styles.clock} t-price`} data-studio-clock data-time-zone={STUDIO.timeZone}>
      <time dateTime={now?.toISOString()} className={styles.clockDate} data-clock-date>
        {now ? dateFmt.format(now) : "\u00a0"}
      </time>
      <span className={styles.clockTime} data-clock-time>
        {now ? timeFmt.format(now) : "\u00a0"}
      </span>
      <span data-clock-location>{STUDIO.location}</span>
    </p>
  );
}
