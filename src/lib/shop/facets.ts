/**
 * Shop filters (Revision 09 §11 D) — ONLY facets backed by real product data
 * in src/content/products.ts. Left out on purpose (documented in the
 * Revision 09 record): Size — the only sizes on file are demonstration
 * sizes; Colour — no product records a colour yet. Add a facet here when
 * the line sheet supplies the data; the drawer shows only facets with more
 * than one value in the current view.
 */
import type { Product } from "@/lib/products/types";
import { styleLabel } from "@/lib/products/types";
import { LEATHER_COLLECTION, saleState } from "@/content/products";

/** Descriptive labels only — no collection has an approved name yet. */
const collectionLabel: Record<string, string> = { [LEATHER_COLLECTION]: "Leather — jacket and trousers" };

export type FacetId = "category" | "type" | "availability" | "collection";

export type Facet = {
  id: FacetId;
  label: string;
  value: (p: Product) => string | null;
};

const category = (p: Product) =>
  p.edition === "one-of-one" ? "1/1" : p.edition === "limited" ? "Limited" : p.division === "ready-to-wear" ? "Ready-to-wear" : p.division === "supply" ? "Home Supply" : "Exclusive";

/** Availability groups the one sale state (D-114) into customer words. */
const availability = (p: Product) => {
  if (p.auction) return "Auction";
  if (p.status === "sold-out") return "Sold out";
  if (p.status === "coming-soon") return "Coming soon";
  return saleState(p).canBuy ? "Available" : "Not yet on sale";
};

export const facets: Facet[] = [
  { id: "category", label: "Category", value: category },
  { id: "type", label: "Garment type", value: (p) => (p.style ? styleLabel[p.style] : null) },
  { id: "availability", label: "Availability", value: availability },
  { id: "collection", label: "Collection", value: (p) => (p.collection ? collectionLabel[p.collection] ?? null : null) },
];

export type Selection = Partial<Record<FacetId, string[]>>;

export const matches = (p: Product, sel: Selection) =>
  facets.every((f) => {
    const want = sel[f.id];
    if (!want?.length) return true;
    const v = f.value(p);
    return v !== null && want.includes(v);
  });

export const selectedCount = (sel: Selection) => Object.values(sel).reduce((n, v) => n + (v?.length ?? 0), 0);

/** Values present in the view (each with its count under the OTHER selected facets). */
export function facetOptions(products: Product[], sel: Selection) {
  return facets
    .map((f) => {
      const others = { ...sel, [f.id]: [] };
      const base = products.filter((p) => matches(p, others));
      const values = [...new Set(products.map(f.value).filter((v): v is string => !!v))];
      return { facet: f, options: values.map((v) => ({ value: v, count: base.filter((p) => f.value(p) === v).length })) };
    })
    .filter((g) => g.options.length > 1);
}
