import type { Metadata } from "next";
import { products } from "@/content/products";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./shop.module.css";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  const assets = products.filter((p) => p.kind === "asset").length;
  const placeholders = products.length - assets;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <Reveal as="h1" className={`${styles.title} t-display`}>
          Shop
        </Reveal>
        <div className={styles.legend}>
          <p className="t-annotation">
            {String(products.length).padStart(2, "0")} pieces · {assets} temporary asset · {placeholders} placeholders
          </p>
          <p className={styles.explain}>
            Each piece is drawn at its <span className="t-editorial">real</span> proportions, at one shared scale.
          </p>
          <figure className={styles.scale} aria-label="Scale: 10 centimetres">
            <span className={styles.scaleBar} aria-hidden="true" />
            <figcaption className="t-annotation">10 cm</figcaption>
          </figure>
          <p className={`${styles.notice} t-annotation`}>
            Demonstration measurements — actual product dimensions not yet supplied.
          </p>
        </div>
      </header>

      <section aria-label="Catalogue" className={styles.catalogue}>
        <Catalogue products={products} />
      </section>
    </div>
  );
}
