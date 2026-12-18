/**
 * Auction engine — PROTOTYPE (Rev 04 §08, D-077). Pure functions only.
 *
 * Rules implemented:
 * - 1/1 pieces only; opening bid, increment and duration are per piece.
 * - Extended close: a bid accepted within the final `extensionMinutes`
 *   moves the close to `extensionMinutes` after that bid, repeatedly.
 * - Bidding requires a verified payment method and agreement to terms.
 * - Close with bids → awaiting payment; paid → archived (moves to Archive).
 *   Close with no bids → ended unsold (blurred, never "sold out").
 * - Payment failure → a 24-hour recovery window. No relisting and no
 *   charging the second-place bidder. If payment is not recovered within
 *   24 hours the listing stays CLOSED AND BLURRED ("payment-unresolved")
 *   until DONKOR manually relists or removes it (founder decision D-080).
 *   Nothing here relists automatically.
 * - Public view: current bid, time remaining, next minimum, status only —
 *   no bidder identity, history or count.
 *
 * NOT an auction system: this runs in the browser on test data. A real
 * implementation needs server-side validation and time, provider/payment
 * verification (e.g. Shopify + a payment processor), and professional
 * (legal) review.
 */
import type { AuctionConfig } from "@/lib/products/types";

export const MINUTE = 60_000;
export const RECOVERY_WINDOW = 24 * 60 * MINUTE;

export type AuctionPhase =
  | "open"
  | "awaiting-payment"
  | "payment-recovery"
  | "payment-unresolved"
  | "paid-archived"
  | "ended-unsold";

export type AuctionState = {
  phase: AuctionPhase;
  closesAt: number;
  currentBid: number | null;
  /** Set when a payment fails; the recovery deadline. */
  recoveryUntil?: number;
};

export type Eligibility = { paymentVerified: boolean; termsAccepted: boolean };

export type BidResult =
  | { ok: true; state: AuctionState; extended: boolean }
  | { ok: false; state: AuctionState; reason: "closed" | "ineligible" | "below-minimum" | "invalid" };

export function initAuction(cfg: AuctionConfig, now: number): AuctionState {
  const s = cfg.scenario;
  const closesAt = now + s.minutesRemaining * MINUTE;
  if (s.outcome === "ended-unsold") return { phase: "ended-unsold", closesAt: now, currentBid: null };
  if (s.outcome === "awaiting-payment") return { phase: "awaiting-payment", closesAt: now, currentBid: s.currentBid };
  return advance({ phase: "open", closesAt, currentBid: s.currentBid }, now);
}

/** Next accepted amount: the opening bid, then current + increment. */
export function nextMinimum(state: AuctionState, cfg: AuctionConfig): number {
  return state.currentBid == null ? cfg.openingBid : state.currentBid + cfg.increment;
}

export function remaining(state: AuctionState, now: number): number {
  return Math.max(0, state.closesAt - now);
}

/** Apply the passage of time (close; recovery expiry). */
export function advance(state: AuctionState, now: number): AuctionState {
  if (state.phase === "open" && now >= state.closesAt) {
    return { ...state, phase: state.currentBid == null ? "ended-unsold" : "awaiting-payment" };
  }
  if (state.phase === "payment-recovery" && state.recoveryUntil != null && now >= state.recoveryUntil) {
    return { ...state, phase: "payment-unresolved" };
  }
  return state;
}

export function placeBid(state: AuctionState, cfg: AuctionConfig, amount: number, now: number, who: Eligibility): BidResult {
  const s = advance(state, now);
  if (s.phase !== "open") return { ok: false, state: s, reason: "closed" };
  if (!who.paymentVerified || !who.termsAccepted) return { ok: false, state: s, reason: "ineligible" };
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, state: s, reason: "invalid" };
  if (amount < nextMinimum(s, cfg)) return { ok: false, state: s, reason: "below-minimum" };
  const window = cfg.extensionMinutes * MINUTE;
  const extended = s.closesAt - now <= window;
  return {
    ok: true,
    extended,
    state: { ...s, currentBid: amount, closesAt: extended ? now + window : s.closesAt },
  };
}

/** Winner's payment outcome (simulated). */
export function settle(state: AuctionState, paid: boolean, now: number): AuctionState {
  if (state.phase !== "awaiting-payment" && state.phase !== "payment-recovery") return state;
  if (paid) return { ...state, phase: "paid-archived" };
  if (state.phase === "awaiting-payment") return { ...state, phase: "payment-recovery", recoveryUntil: now + RECOVERY_WINDOW };
  return advance(state, now);
}

/** Listing imagery stays blurred in these phases (hover and focus included). */
export const phaseBlurred = (phase: AuctionPhase) => phase === "ended-unsold" || phase === "payment-unresolved";

export function phaseLabel(phase: AuctionPhase): string {
  switch (phase) {
    case "open":
      return "Auction open";
    case "awaiting-payment":
    case "payment-recovery":
    case "payment-unresolved":
      return "Auction closed";
    case "paid-archived":
      return "Archived";
    case "ended-unsold":
      return "Ended";
  }
}

export function formatRemaining(ms: number): string {
  const t = Math.ceil(ms / 1000);
  const d = Math.floor(t / 86400);
  const h = Math.floor((t % 86400) / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}:${String(s).padStart(2, "0")}`;
}
