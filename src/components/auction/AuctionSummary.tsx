"use client";

/**
 * Public auction view (Rev 04 §08): current bid, time remaining, next
 * minimum, status — never bidder identity, history or count.
 */
import type { AuctionConfig } from "@/lib/products/types";
import { formatRemaining, nextMinimum, phaseLabel, remaining } from "@/lib/auction/engine";
import { useAuction } from "@/lib/auction/store";
import { money } from "@/content/products";

export function AuctionSummary({ slug, config, compact = false }: { slug: string; config: AuctionConfig; compact?: boolean }) {
  const { state, now } = useAuction(slug, config);
  if (!state || now == null) return <span data-auction-summary>Auction</span>;
  const open = state.phase === "open";
  if (compact) {
    return (
      <>
        <span data-auction-status={state.phase}>{phaseLabel(state.phase)}</span>
        {open ? (
          <>
            <span>{state.currentBid != null ? `Current ${money(state.currentBid)}` : `Opening ${money(config.openingBid)}`}</span>
            <span data-auction-remaining>{formatRemaining(remaining(state, now))}</span>
          </>
        ) : null}
        {config.test ? <span>Test data</span> : null}
      </>
    );
  }
  return (
    <dl data-auction-summary>
      <div>
        <dt>Status</dt>
        <dd data-auction-status={state.phase}>{phaseLabel(state.phase)}</dd>
      </div>
      {open || state.currentBid != null ? (
        <div>
          <dt>{state.currentBid != null ? "Current bid" : "Opening bid"}</dt>
          <dd data-auction-current>{money(state.currentBid ?? config.openingBid)}</dd>
        </div>
      ) : null}
      {open ? (
        <>
          <div>
            <dt>Time remaining</dt>
            <dd data-auction-remaining>{formatRemaining(remaining(state, now))}</dd>
          </div>
          <div>
            <dt>Next minimum bid</dt>
            <dd data-auction-minimum>{money(nextMinimum(state, config))}</dd>
          </div>
        </>
      ) : null}
    </dl>
  );
}
