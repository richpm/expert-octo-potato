"use client";

/** Saved items (Rev 09 §11 A) — this device only; the same grid as Shop. */
import Link from "next/link";
import { listed } from "@/content/products";
import { useSaved } from "@/lib/shop/saved";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { ShopNav } from "@/components/catalogue/ShopNav";
import styles from "@/components/catalogue/ShopPage.module.css";

export function SavedView() {
  const saved = useSaved();
  const items = saved.map((s) => listed.find((p) => p.slug === s)).filter((p) => !!p);
  return (
    <div className={styles.page} data-surface="black" data-shop-view="saved">
      <header className={styles.head}>
        <h1 className={`${styles.title} t-display`}>Saved</h1>
      </header>
      <ShopNav />
      {items.length ? (
        <Catalogue products={items} layout="all" label="Saved" />
      ) : (
        <div className={styles.savedEmpty} data-saved-empty>
          <p>Nothing saved yet. Use the bookmark on any piece to keep it here — on this device only.</p>
          <Link href="/shop">Shop</Link>
        </div>
      )}
    </div>
  );
}
