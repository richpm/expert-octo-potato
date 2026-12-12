import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/content/products";
import { AssemblyLineup } from "@/components/assembly/AssemblyLineup";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./collection.module.css";

// Rev 03 §08: the Collections division (name provisional).
export const metadata: Metadata = { title: "Collections" };

export default function CollectionPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <Reveal as="h1" variant="mask" className={`${styles.title} t-display`}>
          Collections
        </Reveal>
      </header>

      <AssemblyLineup products={products} variant="exhibition" />

      <footer className={styles.after}>
        <Link href="/shop" className={styles.shopLink}>
          Shop
        </Link>
      </footer>
    </div>
  );
}
