import type { Metadata } from "next";
import { products } from "@/content/products";
import { Catalogue } from "@/components/catalogue/Catalogue";
import styles from "./shop.module.css";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={`${styles.title} t-display`}>Shop</h1>
        <div className={styles.legend}>
          <figure className={styles.scale} aria-label="Scale: 10 centimetres">
            <span className={styles.scaleBar} aria-hidden="true" />
            <figcaption className="t-annotation">10 cm</figcaption>
          </figure>
          <p className={`${styles.notice} t-annotation`}>
            Shown at relative scale. Demonstration dimensions — actual dimensions not yet supplied.
          </p>
        </div>
      </header>

      <section aria-label="Catalogue" className={styles.catalogue}>
        <Catalogue products={products} />
      </section>
    </div>
  );
}
