import type { Metadata } from "next";
import { getShopView } from "@/content/shopViews";
import { ShopPage } from "@/components/catalogue/ShopPage";

export const metadata: Metadata = { title: "Shop" };

/** Shop › All — the unified catalogue (Rev 04 §06). */
export default function Shop() {
  return <ShopPage view={getShopView([])!} />;
}
