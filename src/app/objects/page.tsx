import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { products } from "@/content/products";
import styles from "@/components/editorial/Editorial.module.css";

export const metadata: Metadata = { title: "Objects" };

/** Objects — physical products available for purchase (D-009). Same proportional rules as Shop. */
export default function ObjectsPage() {
  const objects = products.filter((p) => p.category === "object");
  return (
    <EditorialPage
      route="/objects"
      title="Objects"
      intro={
        <>
          <p>Physical objects available for purchase.</p>
          <p className="t-annotation">
            No DONKOR object has been supplied yet. The entry below is a labelled placeholder shown at its demonstration
            size, on the same physical scale as the Shop catalogue.
          </p>
        </>
      }
    >
      <Catalogue products={objects} />
      <nav className={styles.related} aria-label="Related">
        <Link href="/shop">Shop — all products</Link>
        <Link href="/design-studies/experiments">Experiments</Link>
      </nav>
    </EditorialPage>
  );
}
