/**
 * One purchase summary per product — shared by the product page and the
 * homepage flagship (Rev 07 §07–§08), so both show the same name, price,
 * availability and sizes. Unknown values stay "To be confirmed".
 */
import type { Product } from "@/lib/products/types";
import type { PurchaseSummary } from "@/components/product/PurchasePanel";
import { TBC, displayName, priceLabel, saleState } from "./products";

export function purchaseSummary(p: Product): PurchaseSummary {
  const sale = saleState(p);
  const demoSizes = p.world.sizes?.source === "demonstration" || p.sizes?.source === "demonstration";
  return {
    slug: p.slug,
    name: displayName(p),
    placeholder: !sale.canBuy,
    unavailableReason: sale.reason,
    temporaryName: !p.officialName,
    price: priceLabel(p),
    priceAmount: p.price ? p.price.amount : null,
    availability: sale.label,
    sizes: p.sizes ? { labels: p.sizes.labels, demonstration: demoSizes } : null,
    dimensions: TBC,
    dimensionsDemonstration: false,
  };
}
