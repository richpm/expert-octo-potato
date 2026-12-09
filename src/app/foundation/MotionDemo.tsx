"use client";

import { useState } from "react";
import styles from "./foundation.module.css";

const SAMPLES = [
  { token: "--dur-feedback", ease: "--ease-settle", label: "Interface feedback", value: "200ms" },
  { token: "--dur-panel", ease: "--ease-weighted", label: "Dropdown & panel", value: "450ms" },
  { token: "--dur-editorial", ease: "--ease-weighted", label: "Editorial transition", value: "800ms" },
];

/** Plays each motion token side by side. Reduced motion → instant (tokens = 0). */
export function MotionDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className={styles.motion}>
      <button type="button" className={styles.button} onClick={() => setOn((v) => !v)} aria-pressed={on}>
        {on ? "Return" : "Play"} motion samples
      </button>
      <ul role="list" className={styles.motionList}>
        {SAMPLES.map((s) => (
          <li key={s.token} className={styles.motionRow}>
            <span className="t-annotation">
              {s.label} · {s.value} · {s.ease.replace("--", "")}
            </span>
            <span className={styles.motionTrack}>
              <span
                className={styles.motionBlock}
                style={{
                  transform: on ? "translateX(calc(100cqw - 100%))" : "translateX(0)",
                  transition: `transform var(${s.token}) var(${s.ease})`,
                }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
