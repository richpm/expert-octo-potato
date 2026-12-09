"use client";

/** Binds the purchase panel to the bag (Phase 04). */
import { PurchasePanel, type PurchaseSummary } from "./PurchasePanel";

export function AddToBagPanel({ product }: { product: PurchaseSummary }) {
  return <PurchasePanel product={product} />;
}
