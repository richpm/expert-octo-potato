import type { Metadata } from "next";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { HomewareField } from "@/components/homeware/HomewareField";
import { products } from "@/content/products";

export const metadata: Metadata = { title: "Homeware" };

/**
 * Homeware (Revision 03 §09; formerly Home / Objects). Its own experience,
 * given the same consideration as the garments: the provisional category
 * field first, then the (placeholder) catalogue. The catalogue is still
 * being finalised — nothing is invented.
 */
export default function HomewarePage() {
  const items = products.filter((p) => p.category === "home");
  return (
    <EditorialPage title="Homeware" bleed={<HomewareField />}>
      <Catalogue products={items} />
    </EditorialPage>
  );
}
