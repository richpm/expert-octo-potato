/**
 * Homepage — Revision 04 §05 (D-078):
 *   pinned header → entrance (date/time/location box + inset 16:9 film)
 *   → Collection (leather jacket + trousers, still) → editorial (real
 *   photographs only) → Home Supply discovery → compact footer.
 * The chandelier installation is a separate checkpoint (asset, emblem and
 * timing pending); its proof of concept stays at /prototype/chandelier.
 * No statements or slogans. No rotation or jacket spin on the homepage.
 */
import Link from "next/link";
import { LEATHER_COLLECTION, displayName, listed } from "@/content/products";
import { leatherCloseUp, leatherProfile } from "@/content/campaign";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { ProductStill } from "@/components/product/ProductStill";
import { CampaignFilm } from "./CampaignFilm";
import { StudioClock } from "./StudioClock";
import styles from "./HomeModules.module.css";

/* 1 · Entrance ------------------------------------------------------------- */
export function Entrance() {
  return (
    <section className={styles.entrance} aria-labelledby="home-title" data-campaign>
      <h1 id="home-title" className="visually-hidden">
        DONKOR
      </h1>
      <StudioClock />
      <CampaignFilm />
    </section>
  );
}

/* 2 · Collection: the lineup, still ---------------------------------------- */
export function CollectionLineup() {
  const items = listed.filter((p) => p.collection === LEATHER_COLLECTION);
  return (
    <section className={styles.collection} aria-labelledby="collection-title" data-collection>
      <div className={styles.head}>
        <h2 id="collection-title" className={`${styles.title} t-display`}>
          Collection
        </h2>
        <Link href="/shop/ready-to-wear/collections" className={styles.headLink}>
          Ready-to-wear
        </Link>
      </div>
      <ul role="list" className={styles.lineup}>
        {items.map((p) => (
          <li key={p.slug}>
            <Link href={`/product/${p.slug}`} className={styles.look}>
              <ProductStill product={p} />
              <span className={`${styles.lookName} t-name`}>{displayName(p)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 3 · Editorial: supplied photography only --------------------------------- */
export function Editorial() {
  return (
    <section aria-label="Editorial" className={styles.editorial} data-editorial>
      <div className={styles.feature}>
        <EditorialPhoto image={leatherProfile} sizes="(max-width: 767px) 88vw, 42vw" drift={8} />
      </div>
      <figure className={styles.detail} data-surface="media">
        {/* Authentic crop of the side profile (asset manifest). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={leatherCloseUp.src} alt={leatherCloseUp.alt} width={460} height={460} loading="lazy" decoding="async" />
      </figure>
    </section>
  );
}

/* 4 · Home Supply discovery ------------------------------------------------ */
export function HomeSupply() {
  const items = listed.filter((p) => p.division === "supply");
  return (
    <section className={styles.supply} aria-labelledby="supply-title" data-home-supply>
      <div className={styles.head}>
        <h2 id="supply-title" className={`${styles.titleSmall} t-display`}>
          Home
        </h2>
        <Link href="/shop/supply/home" className={styles.headLink}>
          Supply
        </Link>
      </div>
      <ul role="list" className={styles.supplyRow}>
        {items.map((p) => (
          <li key={p.slug}>
            <Link href={`/product/${p.slug}`} className={styles.look}>
              <ProductStill product={p} />
              <span className={`${styles.lookName} t-name`}>{displayName(p)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
