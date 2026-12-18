"use client";

/**
 * Prototype auction state, shared by Shop tiles and product pages for the
 * session (sessionStorage), with a one-second clock. Local test data only —
 * nothing is sent anywhere, no payment details exist.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import type { AuctionConfig } from "@/lib/products/types";
import { advance, initAuction, type AuctionState } from "./engine";

const KEY = "donkor-prototype:auctions:v1";
let states: Record<string, AuctionState> | null = null;
const listeners = new Set<() => void>();

function all(): Record<string, AuctionState> {
  if (states) return states;
  try {
    states = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    states = {};
  }
  return states!;
}

function save() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(states));
  } catch {
    /* session only */
  }
}

export const auctions = {
  get(slug: string, cfg: AuctionConfig, now: number): AuctionState {
    const map = all();
    if (!map[slug]) {
      map[slug] = initAuction(cfg, now);
      save();
    }
    const next = advance(map[slug], now);
    if (next !== map[slug]) {
      map[slug] = next;
      save();
    }
    return map[slug];
  },
  set(slug: string, state: AuctionState) {
    all()[slug] = state;
    save();
    listeners.forEach((l) => l());
  },
  reset() {
    states = {};
    save();
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

/** A ticking clock (1 s). Null on the server and before hydration. */
export function useNow(intervalMs = 1000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

let version = 0;
auctions.subscribe(() => {
  version++;
});

/** Current state for a piece (null until the client clock starts). */
export function useAuction(slug: string, cfg: AuctionConfig | undefined): { state: AuctionState | null; now: number | null } {
  useSyncExternalStore(auctions.subscribe, () => version, () => 0);
  const now = useNow();
  if (!cfg || now == null) return { state: null, now };
  return { state: auctions.get(slug, cfg, now), now };
}
