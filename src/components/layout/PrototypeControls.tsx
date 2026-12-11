"use client";

/**
 * Review controls in the footer (Rev 02 §13, §20):
 * - Ambient motion pause/play (site-wide; persists).
 * - Cursor comparison: Baseline (approved) / Adaptive (variant for review).
 *   Shown only where a custom cursor exists (fine pointer).
 */
import { prefs, usePrefs } from "@/lib/prefs/prototypePrefs";
import styles from "./SiteFooter.module.css";

export function PrototypeControls() {
  const p = usePrefs();
  return (
    <div className={styles.controls} data-prototype-controls>
      <button
        type="button"
        aria-pressed={p.ambient === "paused"}
        onClick={() => prefs.set({ ambient: p.ambient === "paused" ? "on" : "paused" })}
        data-ambient-toggle
      >
        {p.ambient === "paused" ? "Play ambient motion" : "Pause ambient motion"}
      </button>
      <fieldset className={styles.cursorChoice}>
        <legend>Cursor (review)</legend>
        {(["baseline", "adaptive"] as const).map((v) => (
          <label key={v}>
            <input
              type="radio"
              name="cursor-variant"
              value={v}
              checked={p.cursor === v}
              onChange={() => prefs.set({ cursor: v })}
            />
            <span>{v === "baseline" ? "Baseline" : "Adaptive"}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
