/**
 * Shop views (Rev 05 §08, from Rev 04 §06). "Standalone garments" is
 * removed: independent RTW garments stay in their style categories. Every view filters the one canonical product
 * list; no product is duplicated across departments.
 */
import type { Product } from "@/lib/products/types";
import type { CatalogueLayout } from "@/components/catalogue/Catalogue";
import { LEATHER_COLLECTION, listed } from "./products";

export type ShopView = {
  path: string[];
  title: string;
  /** Department heading shown above a sub-view, e.g. "Exclusive". */
  department?: string;
  layout: CatalogueLayout;
  items: Product[];
  featured?: string[];
};

const rtw = listed.filter((p) => p.division === "ready-to-wear");
const exclusive = listed.filter((p) => p.division === "exclusive");

export const shopViews: ShopView[] = [
  // Shop All (Rev 06 §09): Home Supply is withheld from the public view; its
  // own route below is preserved.
  { path: [], title: "Shop", layout: "all", items: listed.filter((p) => p.division !== "supply") },
  { path: ["exclusive"], title: "Exclusive", layout: "exclusive", items: exclusive },
  { path: ["exclusive", "one-of-one"], title: "1/1", department: "Exclusive", layout: "exclusive", items: exclusive.filter((p) => p.edition === "one-of-one") },
  { path: ["exclusive", "limited"], title: "Limited", department: "Exclusive", layout: "exclusive", items: exclusive.filter((p) => p.edition === "limited") },
  {
    path: ["ready-to-wear"],
    title: "Ready-to-wear",
    layout: "rtw",
    items: rtw,
    featured: rtw.filter((p) => p.collection === LEATHER_COLLECTION).map((p) => p.slug),
  },
  {
    path: ["ready-to-wear", "collections"],
    title: "Collections",
    department: "Ready-to-wear",
    layout: "rtw",
    items: rtw.filter((p) => p.group === "collection"),
    featured: rtw.filter((p) => p.collection === LEATHER_COLLECTION).map((p) => p.slug),
  },
  // Rev 06 §09: Accessories beneath Ready-to-wear (the style filter stays).
  {
    path: ["ready-to-wear", "accessories"],
    title: "Accessories",
    department: "Ready-to-wear",
    layout: "rtw",
    items: rtw.filter((p) => p.style === "accessories"),
  },
  { path: ["supply", "home"], title: "Home Supply", department: "Supply", layout: "supply", items: listed.filter((p) => p.division === "supply") },
];

export const getShopView = (path: string[] = []) => shopViews.find((v) => v.path.join("/") === path.join("/"));
