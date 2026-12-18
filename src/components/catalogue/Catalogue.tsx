"use client";

/**
 * Catalogue — Revision 05 §08–§09 (D-085; from Rev 04 D-076).
 *
 * Uniform Chalk squares on the Phantom Black shop ground. Layouts:
 * - all        — four per row on desktop (smaller, more breathing room),
 *                two on mobile.
 * - exclusive  — one large square per row, grouped 1/1 then Limited;
 *                minimal details; no rotation, no alternate. Auctions only
 *                on eligible 1/1 pieces; Limited is fixed-price.
 * - rtw        — horizontal featured row, then two per row; purchase-ready
 *                details; on-model alternate on hover / swipe.
 * - supply     — "Home Supply": four per row (compact two on mobile); no
 *                prices in the grid; compact purchase.
 * Style filters are generated from the styles actually present.
 * Blur: sold-out imagery is blurred and sharpens temporarily on hover /
 * focus (Rev 05 §09); auctions that ended unsold or whose payment was not
 * recovered STAY blurred (D-080) — a closed listing, not a sold-out one.
 * No rotation anywhere in the catalogue (rotation lives on RTW product pages).
 */

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import type { Product, Style } from "@/lib/products/types";
import { styleLabel } from "@/lib/products/types";
import { displayName, editionLabel, isBlurred, isPurchasable, priceLabel, statusLabel } from "@/content/products";
import { ProductStill } from "@/components/product/ProductStill";
import { AuctionSummary } from "@/components/auction/AuctionSummary";
import { CompactPurchase } from "@/components/product/CompactPurchase";
import { useAuctionBlurred } from "@/components/auction/AuctionBlur";
import styles from "./Catalogue.module.css";

export type CatalogueLayout = "all" | "exclusive" | "rtw" | "supply";

type Props = {
  products: Product[];
  layout: CatalogueLayout;
  /** Products shown in the RTW featured row (slugs). */
  featured?: string[];
  label?: string;
};

const SIZES: Record<CatalogueLayout, string> = {
  all: "(min-width: 1024px) 22vw, 48vw",
  exclusive: "(min-width: 1024px) 40rem, 92vw",
  rtw: "(min-width: 1024px) 34vw, 48vw",
  supply: "(min-width: 1024px) 22vw, 48vw",
};

export function Catalogue({ products, layout, featured = [], label = "Products" }: Props) {
  const [style, setStyle] = useState<Style | "all">("all");
  const styles_ = useMemo(() => {
    const present = new Set(products.map((p) => p.style).filter((s): s is Style => !!s));
    return (Object.keys(styleLabel) as Style[]).filter((s) => present.has(s));
  }, [products]);

  const shown = style === "all" ? products : products.filter((p) => p.style === style);
  const featuredItems = layout === "rtw" ? shown.filter((p) => featured.includes(p.slug)) : [];
  const rest = layout === "rtw" ? shown.filter((p) => !featured.includes(p.slug)) : shown;

  // Exclusive: 1/1 and Limited as visible sub-sections (no extra menu).
  const groups =
    layout === "exclusive"
      ? ([
          ["1/1", rest.filter((p) => p.edition === "one-of-one")],
          ["Limited", rest.filter((p) => p.edition === "limited")],
        ] as const).filter(([, items]) => items.length > 0)
      : null;
  const showGroupHeads = !!groups && groups.length > 1;

  return (
    <div className={styles.catalogue} data-layout={layout}>
      {styles_.length > 1 && layout !== "exclusive" ? (
        <div className={styles.filters} role="group" aria-label="Filter by style">
          {(["all", ...styles_] as const).map((s) => (
            <button key={s} type="button" className={styles.filter} aria-pressed={style === s} onClick={() => setStyle(s)} data-filter={s}>
              {s === "all" ? "All" : styleLabel[s]}
            </button>
          ))}
        </div>
      ) : null}

      {featuredItems.length ? (
        <ul role="list" className={styles.featured} aria-label="Featured" tabIndex={0} data-featured-row>
          {featuredItems.map((p, i) => (
            <Tile key={p.slug} product={p} layout={layout} index={i} featured />
          ))}
        </ul>
      ) : null}

      {groups ? (
        groups.map(([heading, items]) => (
          <section key={heading} className={styles.group} aria-label={heading} data-edition-group={heading}>
            {showGroupHeads ? <h2 className={`${styles.groupHead} t-display`}>{heading}</h2> : null}
            <ul role="list" className={styles.grid} aria-label={heading}>
              {items.map((p, i) => (
                <Tile key={p.slug} product={p} layout={layout} index={i} />
              ))}
            </ul>
          </section>
        ))
      ) : (
        <ul role="list" className={styles.grid} aria-label={label}>
          {rest.map((p, i) => (
            <Tile key={p.slug} product={p} layout={layout} index={i} />
          ))}
        </ul>
      )}
      {shown.length === 0 ? <p className={styles.empty}>Nothing in this view yet.</p> : null}
    </div>
  );
}

function Tile({ product: p, layout, index, featured = false }: { product: Product; layout: CatalogueLayout; index: number; featured?: boolean }) {
  const blurred = useAuctionBlurred(p.slug, p.auction, isBlurred(p));
  const blurKind = blurred ? (p.auction ? "closed" : "sold-out") : undefined;
  const status = statusLabel(p);
  const name = displayName(p);
  const href = `/product/${p.slug}`;
  // On-model alternate: available Ready-to-wear only (never Exclusive / Supply / sold out).
  const alternate = p.division === "ready-to-wear" && p.status === "available" && layout !== "exclusive";

  return (
    <li
      className={styles.tile}
      style={{ "--i": index } as CSSProperties}
      data-status={p.status}
      data-blurred={blurKind}
      data-division={p.division}
      data-style={p.style ?? undefined}
      data-featured={featured || undefined}
      data-product={p.slug}
    >
      <Link href={href} className={styles.link}>
        <span className={styles.frame} data-frame>
          <ProductStill product={p} priority={index < 2 && (featured || layout !== "rtw")} alternate={alternate} sizes={SIZES[layout]} />
        </span>
        <span className={styles.caption}>
          <span className={`${styles.name} t-name`}>{name}</span>
          <Meta product={p} layout={layout} status={status} />
        </span>
      </Link>
      {layout === "supply" && isPurchasable(p) ? (
        <CompactPurchase slug={p.slug} name={name} unitPrice={p.price ? p.price.amount : null} className={styles.add} withName />
      ) : null}
    </li>
  );
}

function Meta({ product: p, layout, status }: { product: Product; layout: CatalogueLayout; status: string | null }) {
  const edition = editionLabel(p);
  if (p.auction) {
    return (
      <span className={`${styles.meta} t-price`}>
        {edition ? <span>{edition}</span> : null}
        <AuctionSummary slug={p.slug} config={p.auction} compact />
      </span>
    );
  }
  if (layout === "supply") {
    // No price in the Home Supply grid (§08).
    return status ? <span className={`${styles.meta} t-price`}>{status}</span> : null;
  }
  if (layout === "exclusive") {
    return (
      <span className={`${styles.meta} t-price`}>
        {edition ? <span>{edition}</span> : null}
        {status ? <span>{status}</span> : <span>{priceLabel(p)}</span>}
      </span>
    );
  }
  const sizes = p.sizes ? `${p.sizes.labels[0]}–${p.sizes.labels[p.sizes.labels.length - 1]}${p.sizes.source === "demonstration" ? " (demonstration)" : ""}` : "Sizes to be confirmed";
  return (
    <span className={`${styles.meta} t-price`}>
      {edition ? <span>{edition}</span> : null}
      {status ? <span>{status}</span> : <span>{priceLabel(p)}</span>}
      {layout === "rtw" && !status ? <span>{sizes}</span> : null}
    </span>
  );
}
