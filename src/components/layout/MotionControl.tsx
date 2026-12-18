"use client";

/**
 * Motion stop (Rev 04 §04): one unobtrusive, accessible control that pauses
 * ambient motion site-wide (logo turn, film loop, chandelier swing) and
 * persists. Developer review toggles were removed from the public site.
 */
import { prefs, usePrefs } from "@/lib/prefs/prototypePrefs";

export function MotionControl({ className }: { className?: string }) {
  const { ambient } = usePrefs();
  const paused = ambient === "paused";
  return (
    <button
      type="button"
      className={className}
      aria-pressed={paused}
      onClick={() => prefs.set({ ambient: paused ? "on" : "paused" })}
      data-ambient-toggle
    >
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
