"use client";

/**
 * Binds the purchase panel to the local prototype bag (Phase 04). Shared by
 * the product page and the homepage flagship (Rev 07 §07–§08): the same
 * sizes, Add to Bag and bag-drawer confirmation everywhere.
 */
import { bag, bagUi } from "@/lib/bag/store";
import { PurchasePanel, type PurchaseSummary } from "./PurchasePanel";

type Props = {
  product: PurchaseSummary;
  layout?: "inline" | "floating";
  nameAs?: "h1" | "h2" | "p";
  kicker?: string;
  children?: React.ReactNode;
};

export function AddToBagPanel({ product, ...rest }: Props) {
  return (
    <PurchasePanel
      product={product}
      {...rest}
      onAdd={(size) => {
        const line = bag.add({
          slug: product.slug,
          name: product.name,
          size,
          sizeIsDemonstration: !!product.sizes?.demonstration,
          unitPrice: product.priceAmount,
          href: `/product/${product.slug}`,
        });
        bagUi.added(line);
        return `Added to bag — size ${size}.`;
      }}
    />
  );
}
