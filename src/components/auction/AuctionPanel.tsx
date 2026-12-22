"use client";

/**
 * 1/1 auction panel — PROTOTYPE on test data (Rev 04 §08).
 * Collapsible purchase area. Bidding requires a verified payment method and
 * agreement to the terms; here both are simulated checkboxes — no payment
 * details are requested, stored or processed. The countdown runs in the
 * browser: it is a demonstration, not an auction.
 */
import { useId, useState } from "react";
import type { AuctionConfig } from "@/lib/products/types";
import { RECOVERY_WINDOW, advance, nextMinimum, placeBid, settle } from "@/lib/auction/engine";
import { auctions, useAuction } from "@/lib/auction/store";
import { money } from "@/content/products";
import { AuctionSummary } from "./AuctionSummary";
import styles from "./AuctionPanel.module.css";

const REASON: Record<string, string> = {
  closed: "This auction is closed.",
  ineligible: "Verify a payment method and agree to the terms first.",
  "below-minimum": "Bid at least the next minimum.",
  invalid: "Enter an amount.",
};

export function AuctionPanel({ slug, config }: { slug: string; config: AuctionConfig }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [verified, setVerified] = useState(false);
  const [terms, setTerms] = useState(false);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const { state, now } = useAuction(slug, config);

  const bid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || now == null) return;
    const r = placeBid(state, config, Number(amount), Date.now(), { paymentVerified: verified, termsAccepted: terms });
    if (r.ok) {
      auctions.set(slug, r.state);
      setAmount("");
      setMessage(r.extended ? "Bid accepted (test). The close moved to two minutes from now." : "Bid accepted (test).");
    } else {
      auctions.set(slug, r.state);
      setMessage(REASON[r.reason]);
    }
  };

  const min = state ? nextMinimum(state, config) : config.openingBid;

  return (
    <section className={styles.panel} aria-labelledby={`${id}-t`} data-auction-panel>
      <h2 id={`${id}-t`} className="visually-hidden">
        Auction
      </h2>
      {config.test ? (
        <p className={styles.test} data-test-label>
          Test data — not a live auction. The figures shown are test values until DONKOR sets them.
        </p>
      ) : null}
      <div className={styles.summary}>
        <AuctionSummary slug={slug} config={config} />
      </div>

      {state?.phase === "open" ? (
        <>
          <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={`${id}-bid`} onClick={() => setOpen((o) => !o)}>
            {open ? "Close bidding" : "Place a bid"}
          </button>
          <form id={`${id}-bid`} className={styles.form} hidden={!open} onSubmit={bid} noValidate>
            <label className={styles.check}>
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} data-verify />
              <span>Payment method verified (simulated — no card details are collected)</span>
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} data-terms />
              <span>I agree to the auction terms (terms to be confirmed)</span>
            </label>
            <label className={styles.amount}>
              <span>Your bid (USD), minimum {money(min)}</span>
              <input
                type="number"
                inputMode="numeric"
                min={min}
                step={config.increment}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-bid-amount
              />
            </label>
            <button type="submit" className={styles.submit} data-bid-submit>
              Place bid
            </button>
          </form>
        </>
      ) : null}

      {state && (state.phase === "awaiting-payment" || state.phase === "payment-recovery") && config.test ? (
        <div className={styles.sim} data-settle>
          <p>Simulate the winner&rsquo;s payment (test):</p>
          <button type="button" onClick={() => auctions.set(slug, settle(state, true, Date.now()))}>
            Payment succeeds
          </button>
          <button type="button" onClick={() => auctions.set(slug, settle(state, false, Date.now()))}>
            Payment fails
          </button>
          {state.phase === "payment-recovery" ? (
            <>
              <p data-recovery>24-hour recovery window open. Not relisted; the second-place bidder is never charged.</p>
              <button type="button" onClick={() => auctions.set(slug, advance(state, Date.now() + RECOVERY_WINDOW))} data-advance-24h>
                Let 24 hours pass without payment
              </button>
            </>
          ) : null}
        </div>
      ) : null}
      {state?.phase === "paid-archived" ? <p data-archived>Paid — this piece moves to Archive.</p> : null}
      {state?.phase === "payment-unresolved" ? (
        <p data-unresolved>Payment not recovered. The listing stays closed and blurred until DONKOR relists or removes it.</p>
      ) : null}

      <p className={styles.live} role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
