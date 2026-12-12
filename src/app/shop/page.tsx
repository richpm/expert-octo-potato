import type { Metadata } from "next";
import { products } from "@/content/products";
import { Catalogue } from "@/components/catalogue/Catalogue";
import styles from "./shop.module.css";

export const metadata: Metadata = { title: "Shop" };

/** Shop — uniform floating presentation (Revision 03 §05). */
export default function ShopPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={`${styles.title} t-display`}>Shop</h1>
      </header>

      <section aria-label="Catalogue" className={styles.catalogue}>
        <Catalogue products={products} />
      </section>
    </div>
  );
}
