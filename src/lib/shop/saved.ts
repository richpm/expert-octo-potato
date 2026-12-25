"use client";

/**
 * Saved items (Revision 09 §11 A) — a guest wishlist kept on this device
 * only (localStorage), never sent anywhere. Product slugs only: no account,
 * no personal data. React reads it through useSyncExternalStore (SSR-safe:
 * the server renders "not saved"); other tabs follow via the `storage` event.
 */
import { useSyncExternalStore } from "react";

const KEY = "donkor-prototype:saved:v1";
const EMPTY: readonly string[] = [];
let state: readonly string[] = EMPTY;
let initialised = false;
const listeners = new Set<() => void>();

function read(): readonly string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((s) => typeof s === "string") : EMPTY;
  } catch {
    return EMPTY;
  }
}

function init() {
  if (initialised || typeof window === "undefined") return;
  initialised = true;
  state = read();
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    state = read();
    listeners.forEach((l) => l());
  });
}

function commit(next: readonly string[]) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: kept for this visit only */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  init();
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => {
  init();
  return state;
};

export function useSaved() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

export function toggleSaved(slug: string) {
  init();
  commit(state.includes(slug) ? state.filter((s) => s !== slug) : [...state, slug]);
}
