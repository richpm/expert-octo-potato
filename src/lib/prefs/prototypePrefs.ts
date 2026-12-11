"use client";

/**
 * Prototype preferences (Creative Revision 02 §13, §20), persisted locally.
 *
 * - ambient: "on" | "paused" — site-wide pause for ambient motion (looping
 *   campaign drift, chandelier sway, …). Reflected as
 *   <html data-ambient="paused"> so CSS animations can stop.
 * - cursor:  "baseline" | "adaptive" — cursor comparison for founder review.
 *   Baseline (approved inverted cursor) stays the default; `?cursor=adaptive`
 *   in the URL also selects the variant.
 */
import { useSyncExternalStore } from "react";

export type Prefs = { ambient: "on" | "paused"; cursor: "baseline" | "adaptive" };

const KEY = "donkor-prototype:prefs:v1";
const DEFAULTS: Prefs = { ambient: "on", cursor: "baseline" };
let state: Prefs = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function apply() {
  document.documentElement.dataset.ambient = state.ambient;
  document.documentElement.dataset.cursorVariant = state.cursor;
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && typeof saved === "object") state = { ...DEFAULTS, ...saved };
  } catch {
    /* ignore malformed storage */
  }
  const q = new URLSearchParams(window.location.search).get("cursor");
  if (q === "adaptive" || q === "baseline") state = { ...state, cursor: q };
  apply();
}

export const prefs = {
  get: (): Prefs => {
    load();
    return state;
  },
  set(patch: Partial<Prefs>) {
    load();
    state = { ...state, ...patch };
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: preference lasts for this page only */
    }
    apply();
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function usePrefs(): Prefs {
  return useSyncExternalStore(prefs.subscribe, prefs.get, () => DEFAULTS);
}
