/**
 * Homepage — Revision 06 §02–§07.
 *   editorial build-out (CampaignBuild) → flagship shop (FlagshipShop) →
 *   Slide Swipe (other garments; never the flagship jacket) → SHOP NEW →
 *   Collection → footer.
 * The flagship jacket appears ONLY in the build-out and the flagship shop
 * (§04). Home Supply is withheld from the homepage (§09). No statements or
 * slogans; no invented products, names or prices.
 */
import Link from "next/link";
import { LEATHER_COLLECTION, displayName, listed, priceLabel, statusLabel } from "@/content/products";
import { brownJacket, srcSet, whiteOutfit, type CampaignImage } from "@/content/campaign";
import { ProductStill } from "@/components/product/ProductStill";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { SlideSwipe, type SlideItem } from "@/components/swipe/SlideSwipe";
import type { Product } from "@/lib/products/types";
import styles from "./HomeModules.module.css";

export const FLAGSHIP_SLUG = "leather-jacket";

/** Other garments for the homepage (never the flagship). */
const others = listed.filter((p) => p.slug !== FLAGSHIP_SLUG && p.division === "ready-to-wear");
const shopNewItems = others.filter((p) => p.status === "available").slice(0, 4);
const collectionItems = [
  ...others.filter((p) => p.collection === LEATHER_COLLECTION && !shopNewItems.includes(p)),
  ...others.filter((p) => p.collection !== LEATHER_COLLECTION && !shopNewItems.includes(p)),
].slice(0, 4);

/* Slide Swipe — editorial photography of the wider collection ------------ */
const ratioOf = (r: string) => {
  const [a, b] = r.split("/").map((n) => Number(n.trim()));
  return a / b;
};

function photo(img: CampaignImage, sizes: string): SlideItem {
  if (img.status === "supplied") {
    return {
      key: img.id,
      ratio: img.width / img.height,
      media: (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.src[0].url} srcSet={srcSet(img)} sizes={sizes} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
      ),
    };
  }
  return {
    key: img.id,
    ratio: ratioOf(img.ratio),
    media: <Placeholder subject={img.subject} reason="Supplied photograph not yet received" ratio={img.ratio} tone="black" />,
  };
}

/** Labelled slots for collection photography that has not been supplied. */
const pendingSlot = (key: string, subject: string, ratio: string): SlideItem => ({
  key,
  ratio: ratioOf(ratio),
  media: <Placeholder subject={subject} reason="Awaiting approved photography" ratio={ratio} tone="black" />,
});

export function HomeSlideSwipe() {
  const sizes = "(max-width: 899px) 70vw, 40vw";
  const items: SlideItem[] = [
    photo(brownJacket, sizes),
    photo(whiteOutfit, sizes),
    pendingSlot("rtw-photography", "Collection photography — Ready-to-wear", "3 / 2"),
    pendingSlot("exclusive-photography", "Collection photography — Exclusive", "4 / 5"),
    pendingSlot("detail-photography", "Collection photography — detail", "1 / 1"),
    pendingSlot("campaign-photography", "Collection photography — campaign", "3 / 2"),
  ];
  return <SlideSwipe items={items} variant="editorial" ariaLabel="Photography" className={styles.swipe} />;
}

/* SHOP NEW — other new garments; clearly interactive product cards -------- */
export function ShopNew() {
  return (
    <section className={styles.shopNew} aria-labelledby="shop-new" data-shop-new>
      <div className={styles.head}>
        <h2 id="shop-new" className={`${styles.shopNewTitle} t-display`}>
          <Link href="/shop/ready-to-wear" className={styles.shopNewLink}>
            Shop <span className={styles.blue}>New</span>
          </Link>
        </h2>
      </div>
      <ul role="list" className={styles.cards} aria-label="New" data-shop-new-grid>
        {shopNewItems.map((p) => (
          <li key={p.slug}>
            <Link href={`/product/${p.slug}`} className={styles.card} data-product-card={p.slug}>
              <ProductStill product={p} sizes="(max-width: 767px) 46vw, 23vw" />
              <span className={styles.cardText}>
                <span className={`${styles.lookName} t-name`}>{displayName(p)}</span>
                <span className={`${styles.lookMeta} t-price`}>{statusLabel(p) ?? priceLabel(p)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProductRow({ items, label }: { items: Product[]; label: string }) {
  return (
    <ul role="list" className={`${styles.row} ${styles.productRow}`} aria-label={label} data-swipe-row>
      {items.map((p) => (
        <li key={p.slug}>
          <Link href={`/product/${p.slug}`} className={styles.look} data-product-card={p.slug}>
            <ProductStill product={p} sizes="(max-width: 767px) 44vw, 22vw" />
            <span className={`${styles.lookName} t-name`}>{displayName(p)}</span>
            <span className={`${styles.lookMeta} t-price`}>{statusLabel(p) ?? priceLabel(p)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Collection ---------------------------------------------------------------- */
export function CollectionRow() {
  return (
    <section className={styles.section} aria-labelledby="collection-title" data-collection>
      <div className={styles.head}>
        <h2 id="collection-title" className={`${styles.title} t-display`}>
          Collection
        </h2>
        <Link href="/shop/ready-to-wear" className={styles.headLink}>
          Ready-to-wear
        </Link>
      </div>
      <ProductRow items={collectionItems} label="Collection" />
    </section>
  );
}
