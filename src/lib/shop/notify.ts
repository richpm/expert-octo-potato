import type { Product } from "@/lib/products/types";
import { saleState } from "@/content/products";

/**
 * Notify Me eligibility (Rev 09 §11 E): unavailable or upcoming pieces that
 * can come (back) — never 1/1 pieces (sold or auctioned once), never a
 * product already purchasable.
 */
export const notifyEligible = (p: Product) => p.edition !== "one-of-one" && !p.auction && !saleState(p).canBuy;

/** Variants: verified sizes only; otherwise one honest "any size" request. */
export const notifyVariants = (p: Product) =>
  p.sizes && p.sizes.source === "actual" ? { verified: true, labels: p.sizes.labels } : { verified: false, labels: ["Any size"] };
