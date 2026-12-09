"use client";

/** Binds the purchase panel to the local prototype bag (Phase 04). */
import { bag, bagUi } from "@/lib/bag/store";
import { PurchasePanel, type PurchaseSummary } from "./PurchasePanel";

export function AddToBagPanel({ product }: { product: PurchaseSummary }) {
  return (
    <PurchasePanel
      product={product}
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
