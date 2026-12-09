import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/content/products";
import { AssemblyLineup } from "@/components/assembly/AssemblyLineup";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./collection.module.css";

export const metadata: Metadata = { title: "Collection — The Assembly" };

export default function CollectionPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className="t-annotation">Collection · The Assembly</p>
        <Reveal as="h1" variant="mask" className={`${styles.title} t-display`}>
          The <span className="t-editorial">Assembly</span>
        </Reveal>
        <div className={styles.note}>
          <p>
            Each figure leads to its piece. Scroll to move along the lineup.
          </p>
          <p className="t-annotation">
            Temporary presentation — final direction: rotating miniature models wearing DONKOR garments (awaiting
            approval). Entry 01 is the approved jacket rotation, garment only.
          </p>
        </div>
      </header>

      <AssemblyLineup products={products} variant="exhibition" />

      <footer className={styles.after}>
        <Link href="/shop" className={styles.shopLink}>
          View every piece in the catalogue
        </Link>
      </footer>
    </div>
  );
}
