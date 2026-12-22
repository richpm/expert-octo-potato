/**
 * Homepage modules — Revision 07 §06 order:
 *   landing (HomeLanding) → Slide Swipe → Shop New + Collection →
 *   flagship (FlagshipShop) → footer.
 * The flagship jacket appears ONLY in the landing and the flagship (§10).
 * Home Supply is withheld from the homepage. Garments without approved
 * photography are presented typographically (the shared index rows), never
 * as empty boxes (§10). No statements or slogans; nothing invented.
 */
import Link from "next/link";
import { LEATHER_COLLECTION, hasPhotography, listed } from "@/content/products";
import { brownJacket, srcSet, whiteOutfit, type CampaignImage } from "@/content/campaign";
import { ProductStill } from "@/components/product/ProductStill";
import { IndexList } from "@/components/catalogue/Catalogue";
import { SlideSwipe, type SlideItem } from "@/components/swipe/SlideSwipe";
import { displayName, priceLabel, statusLabel } from "@/content/products";
import type { Product } from "@/lib/products/types";
import styles from "./HomeModules.module.css";

export const FLAGSHIP_SLUG = "leather-jacket";

/** Other garments for the homepage (never the flagship). */
const others = listed.filter((p) => p.slug !== FLAGSHIP_SLUG && p.division === "ready-to-wear");
const shopNewItems = others.filter((p) => p.status === "available").slice(0, 4);
const collectionItems = [
  ...others.filter((p) => p.collection === LEATHER_COLLECTION && !shopNewItems.includes(p)),
  ...others.filter((p) => p.collection !== LEATHER_COLLECTION && !shopNewItems.includes(p)),
].slice(0, 6);

/* Slide Swipe — supplied editorial photography of the wider collection only.
   Awaiting photographs join automatically once supplied (campaign.ts). With
   fewer than three photographs the row is not pinned (no empty scroll). */
const editorial: CampaignImage[] = [brownJacket, whiteOutfit];

export function HomeSlideSwipe() {
  const sizes = "(max-width: 899px) 78vw, 40vw";
  const items: SlideItem[] = editorial.flatMap((img) =>
    img.status === "supplied"
      ? [
          {
            key: img.id,
            ratio: img.width / img.height,
            media: (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img.src[0].url} srcSet={srcSet(img)} sizes={sizes} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
            ),
          },
        ]
      : [],
  );
  if (!items.length) return null;
  return <SlideSwipe items={items} variant="editorial" ariaLabel="Photography" pin={items.length >= 3} className={styles.swipe} />;
}

/** Photographed garments as image cards, the rest as index rows. */
function Offer({ items, label }: { items: Product[]; label: string }) {
  const pictured = items.filter(hasPhotography);
  const indexed = items.filter((p) => !hasPhotography(p));
  return (
    <>
      {pictured.length ? (
        <ul role="list" className={styles.cards} aria-label={label}>
          {pictured.map((p) => (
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
      ) : null}
      <IndexList products={indexed} label={label} />
    </>
  );
}

export function ShopNew() {
  return (
    <section className={styles.section} aria-labelledby="shop-new" data-shop-new>
      <div className={styles.head}>
        <h2 id="shop-new" className={`${styles.title} t-display`}>
          Shop New
        </h2>
        <Link href="/shop/ready-to-wear" className={styles.headLink}>
          Ready-to-wear
        </Link>
      </div>
      <Offer items={shopNewItems} label="New" />
    </section>
  );
}

export function CollectionRow() {
  return (
    <section className={styles.section} aria-labelledby="collection-title" data-collection>
      <div className={styles.head}>
        <h2 id="collection-title" className={`${styles.title} t-section`}>
          Collection
        </h2>
        <Link href="/shop" className={styles.headLink}>
          Shop all
        </Link>
      </div>
      <Offer items={collectionItems} label="Collection" />
    </section>
  );
}
