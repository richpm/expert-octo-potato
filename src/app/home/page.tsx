import type { Metadata } from "next";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { products } from "@/content/products";

export const metadata: Metadata = { title: "Home" };

/**
 * Home (formerly Objects — Rev 02 §17, D-058): décor, household design,
 * sculptural objects, lighting and physical design. No Home work has been
 * supplied; the catalogue shows the labelled placeholder only.
 */
export default function HomePage() {
  const items = products.filter((p) => p.category === "home");
  return (
    <EditorialPage title="Home">
      <Catalogue products={items} />
    </EditorialPage>
  );
}
