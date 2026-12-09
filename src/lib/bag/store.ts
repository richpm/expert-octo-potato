"use client";

/**
 * Local prototype shopping bag (Technical Brief §16).
 *
 * - Persisted in localStorage on this device only; never sent anywhere.
 * - Not connected to inventory or payment systems.
 * - React reads it through useSyncExternalStore (SSR-safe: server = empty).
 * - Other tabs stay in sync through the `storage` event.
 */

import { useSyncExternalStore } from "react";

export type BagLine = {
  /** slug + size */
  id: string;
  slug: string;
  name: string;
  size: string;
  sizeIsDemonstration: boolean;
  quantity: number;
  /** null = price to be confirmed (never invented). */
  unitPrice: number | null;
  href: string;
};

export type BagState = { lines: BagLine[] };

const KEY = "donkor-prototype:bag:v1";
export const MAX_QUANTITY = 10; // prototype interface limit, not stock
const EMPTY: BagState = { lines: [] };

let state: BagState = EMPTY;
let initialised = false;
const listeners = new Set<() => void>();

function read(): BagState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as BagState;
    return Array.isArray(parsed?.lines) ? { lines: parsed.lines.filter((l) => l && l.id && l.quantity > 0) } : EMPTY;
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

function commit(next: BagState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable (private mode): bag still works for this visit */
  }
  listeners.forEach((l) => l());
}

export const bag = {
  subscribe(cb: () => void) {
    init();
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get(): BagState {
    init();
    return state;
  },
  add(line: Omit<BagLine, "id" | "quantity">, quantity = 1): BagLine {
    init();
    const id = `${line.slug}:${line.size}`;
    const existing = state.lines.find((l) => l.id === id);
    const lines = existing
      ? state.lines.map((l) => (l.id === id ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + quantity) } : l))
      : [...state.lines, { ...line, id, quantity: Math.min(MAX_QUANTITY, quantity) }];
    commit({ lines });
    return lines.find((l) => l.id === id)!;
  },
  setQuantity(id: string, quantity: number) {
    init();
    const q = Math.max(1, Math.min(MAX_QUANTITY, Math.round(quantity)));
    commit({ lines: state.lines.map((l) => (l.id === id ? { ...l, quantity: q } : l)) });
  },
  remove(id: string) {
    init();
    commit({ lines: state.lines.filter((l) => l.id !== id) });
  },
  clear() {
    init();
    commit(EMPTY);
  },
};

export function useBag(): BagState {
  return useSyncExternalStore(bag.subscribe, bag.get, () => EMPTY);
}

export function itemCount(s: BagState): number {
  return s.lines.reduce((n, l) => n + l.quantity, 0);
}

/** Subtotal of priced lines, plus how many lines have no confirmed price. */
export function subtotal(s: BagState): { amount: number; unpriced: number } {
  return s.lines.reduce(
    (acc, l) =>
      l.unitPrice == null ? { ...acc, unpriced: acc.unpriced + 1 } : { ...acc, amount: acc.amount + l.unitPrice * l.quantity },
    { amount: 0, unpriced: 0 },
  );
}

/* ---------- Bag interface state (panel + confirmation), in memory ---------- */

type UiState = { open: boolean; toast: { key: number; line: BagLine } | null };
let ui: UiState = { open: false, toast: null };
const uiListeners = new Set<() => void>();
const setUi = (next: Partial<UiState>) => {
  ui = { ...ui, ...next };
  uiListeners.forEach((l) => l());
};

export const bagUi = {
  subscribe(cb: () => void) {
    uiListeners.add(cb);
    return () => uiListeners.delete(cb);
  },
  get: () => ui,
  open: () => setUi({ open: true, toast: null }),
  close: () => setUi({ open: false }),
  added: (line: BagLine) => setUi({ toast: { key: Date.now(), line } }),
  dismissToast: () => setUi({ toast: null }),
};

const SERVER_UI: UiState = { open: false, toast: null };
export function useBagUi(): UiState {
  return useSyncExternalStore(bagUi.subscribe, bagUi.get, () => SERVER_UI);
}
