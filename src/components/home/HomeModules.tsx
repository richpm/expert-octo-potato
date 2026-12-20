/**
 * Homepage — Revision 05 §07, §12 (D-084). Predominantly Phantom Black:
 *   thin chrome (Burgundy studio strip + translucent bar; independent
 *   metal logo) → unframed campaign film (silent loop) → SHOP NEW →
 *   authentic photography row → collection row → concise Home Supply →
 *   compact footer.
 * Mobile "Editorial Flow": taller film composition centred on the garment;
 * rows swipe horizontally with the next item visibly previewed.
 * Image sizes follow the composition (D-090): one shared height per row,
 * whole frames, consistent gaps, no overlap.
 * No statements or slogans. No rotating garments on the homepage. The
 * chandelier is deferred (proof of concept kept at /prototype/chandelier).
 */
import type { CSSProperties } from "react";
import Link from "next/link";
import { LEATHER_COLLECTION, displayName, listed, priceLabel, statusLabel } from "@/content/products";
import { leatherCloseUp, leatherProfile, srcSet } from "@/content/campaign";
import { ProductStill } from "@/components/product/ProductStill";
import type { Product } from "@/lib/products/types";
import { CampaignFilm } from "./CampaignFilm";
import styles from "./HomeModules.module.css";

/* 1 · Campaign film -------------------------------------------------------- */
export function Entrance() {
  return (
    <section className={styles.entrance} aria-labelledby="home-title" data-campaign>
      <h1 id="home-title" className="visually-hidden">
        DONKOR
      </h1>
      <CampaignFilm />
    </section>
  );
}

/* 2 · SHOP NEW + authentic photography ------------------------------------- */
/** Composition ratio of a row item (width / height): every image keeps its
 *  own whole frame, and the row gives each item a width proportional to its
 *  ratio so all items share one height (D-090: composition-led sizing, not
 *  garment measurements; no crop, no overlap, one gap). */
const ratio = (r: number) => ({ "--r": r }) as CSSProperties;

export function ShopNew() {
  const jacket = listed.find((p) => p.slug === "leather-jacket");
  const profile = leatherProfile.status === "supplied" ? leatherProfile : null;
  return (
    <section className={styles.shopNew} aria-labelledby="shop-new" data-shop-new>
      <h2 id="shop-new" className={`${styles.shopNewTitle} t-display`}>
        <Link href="/shop/ready-to-wear" className={styles.shopNewLink}>
          Shop <span className={styles.blue}>New</span>
        </Link>
      </h2>
      <ul role="list" className={`${styles.row} ${styles.photoRow}`} aria-label="Leather jacket" data-editorial data-swipe-row>
        {profile ? (
          <li style={ratio(profile.width / profile.height)}>
            <Link href="/product/leather-jacket" className={styles.photoLink}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.src[0].url}
                srcSet={srcSet(profile)}
                sizes="(max-width: 767px) 52vw, 25vw"
                alt={profile.alt}
                width={profile.width}
                height={profile.height}
                loading="lazy"
                decoding="async"
              />
            </Link>
          </li>
        ) : null}
        {jacket ? (
          <li style={ratio(1)}>
            <Link href="/product/leather-jacket" className={styles.photoLink}>
              <ProductStill product={jacket} sizes="(max-width: 767px) 80vw, 38vw" />
            </Link>
          </li>
        ) : null}
        <li style={ratio(1)}>
          <Link href="/product/leather-jacket" className={styles.photoLink}>
            {/* Authentic crop of the side profile (asset manifest). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={leatherCloseUp.src} alt={leatherCloseUp.alt} width={460} height={460} loading="lazy" decoding="async" />
          </Link>
        </li>
      </ul>
    </section>
  );
}

function ProductRow({ items, label }: { items: Product[]; label: string }) {
  return (
    <ul role="list" className={`${styles.row} ${styles.productRow}`} aria-label={label} data-swipe-row>
      {items.map((p) => (
        <li key={p.slug}>
          <Link href={`/product/${p.slug}`} className={styles.look}>
            <ProductStill product={p} sizes="(max-width: 767px) 44vw, 22vw" />
            <span className={`${styles.lookName} t-name`}>{displayName(p)}</span>
            <span className={`${styles.lookMeta} t-price`}>{statusLabel(p) ?? priceLabel(p)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* 3 · Collection ------------------------------------------------------------ */
export function CollectionRow() {
  const collection = listed.filter((p) => p.collection === LEATHER_COLLECTION);
  const others = listed.filter((p) => p.division === "ready-to-wear" && p.collection !== LEATHER_COLLECTION && p.status === "available");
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
      <ProductRow items={[...collection, ...others].slice(0, 4)} label="Collection" />
    </section>
  );
}

/* 4 · Home Supply discovery (concise) ------------------------------------- */
export function HomeSupply() {
  const items = listed.filter((p) => p.division === "supply");
  return (
    <section className={styles.section} aria-labelledby="supply-title" data-home-supply>
      <div className={styles.head}>
        <h2 id="supply-title" className={`${styles.title} t-display`}>
          Home <span className={styles.light}>Supply</span>
        </h2>
        <Link href="/shop/supply/home" className={styles.headLink}>
          Shop
        </Link>
      </div>
      <ProductRow items={items} label="Home Supply" />
    </section>
  );
}
