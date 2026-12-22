/**
 * Homepage modules — Revision 08 Stage 04 order:
 *   landing (HomeLanding) → Slide Swipe → Shop New → Collection →
 *   flagship (FlagshipShop) → footer.
 * Slide Swipe (D-113): the campaign's editorial sequence, continuing the
 * landing reveal — approved photographs and unaltered film stills only (no
 * discontinued brown-jacket photograph). It is the only photography that
 * exists; collection photography replaces it here when supplied.
 * Shop New / Collection (D-112): the shared image-led grid (Catalogue,
 * controls off); garments awaiting photography show their typographic plate
 * in the same square. The flagship jacket is NOT repeated in either.
 * Home Supply is withheld from the homepage. Nothing invented.
 */
import Link from "next/link";
import { LEATHER_COLLECTION, listed } from "@/content/products";
import { filmFullLength, filmMid, filmPortrait, leatherProfile, srcSet, whiteOutfit, type CampaignImage } from "@/content/campaign";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { SlideSwipe, type SlideItem } from "@/components/swipe/SlideSwipe";
import styles from "./HomeModules.module.css";

export const FLAGSHIP_SLUG = "leather-jacket";

/** Other garments for the homepage (never the flagship). */
const others = listed.filter((p) => p.slug !== FLAGSHIP_SLUG && p.division === "ready-to-wear");
const shopNewItems = others.filter((p) => p.status === "available").slice(0, 4);
const collectionItems = [
  ...others.filter((p) => p.collection === LEATHER_COLLECTION && !shopNewItems.includes(p)),
  ...others.filter((p) => p.collection !== LEATHER_COLLECTION && !shopNewItems.includes(p)),
].slice(0, 8);

/* Slide Swipe — approved campaign photography and film stills, varied
   proportions. Awaiting photographs join automatically once supplied
   (campaign.ts). With fewer than three the row is not pinned. */
const editorial: CampaignImage[] = [leatherProfile, filmFullLength, filmMid, filmPortrait, whiteOutfit];

export function HomeSlideSwipe() {
  const sizes = "(max-width: 899px) 82vw, 60vw";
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
      <Catalogue products={shopNewItems} layout="all" label="New" controls={false} />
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
      <Catalogue products={collectionItems} layout="all" label="Collection" controls={false} />
    </section>
  );
}
