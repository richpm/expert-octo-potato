"use client";

/**
 * Site preferences, persisted locally.
 *
 * - ambient: "on" | "paused" — the accessible motion stop (Rev 04 §04):
 *   pauses the logo turn, the film loop and the chandelier swing.
 *   Reflected as <html data-ambient="paused"> so CSS animations can stop.
 *
 * Revision 04 retired the custom cursor and the logo comparison, so the
 * former `cursor` and `logo` review preferences no longer exist (stored
 * values are ignored).
 */
import { useSyncExternalStore } from "react";

export type Prefs = { ambient: "on" | "paused" };

const KEY = "donkor-prototype:prefs:v1";
const DEFAULTS: Prefs = { ambient: "on" };
let state: Prefs = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function apply() {
  document.documentElement.dataset.ambient = state.ambient;
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && (saved.ambient === "on" || saved.ambient === "paused")) state = { ambient: saved.ambient };
  } catch {
    /* ignore malformed storage */
  }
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
