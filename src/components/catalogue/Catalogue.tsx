"use client";

/**
 * Catalogue — Revision 04 §06 (D-076).
 *
 * Square product containers; media contained; no scale legend. Desktop
 * layouts by division:
 * - all        — unified catalogue, uniform grid.
 * - exclusive  — one large square per row; minimal name + type + status /
 *                auction (current bid, time remaining). No spin.
 * - rtw        — a horizontal featured row, then two per row; name, price,
 *                size/availability, action. Alternate view: the 360° spin
 *                where real media exists.
 * - supply     — four per row; no price in the grid; compact purchase.
 * Style filters are generated from the styles actually present.
 * Sold-out and ended-unsold imagery is blurred and STAYS blurred on hover
 * and focus, with plain status text. No backorders, waitlists or restock
 * notices exist anywhere.
 */

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import type { Product, Style } from "@/lib/products/types";
import { styleLabel } from "@/lib/products/types";
import { displayName, editionLabel, isBlurred, isPurchasable, priceLabel, statusLabel } from "@/content/products";
import { ProductStill } from "@/components/product/ProductStill";
import { AuctionSummary } from "@/components/auction/AuctionSummary";
import { CompactPurchase } from "@/components/product/CompactPurchase";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import { HoverSpin } from "./HoverSpin";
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

export function Catalogue({ products, layout, featured = [], label = "Products" }: Props) {
  const [style, setStyle] = useState<Style | "all">("all");
  const styles_ = useMemo(() => {
    const present = new Set(products.map((p) => p.style).filter((s): s is Style => !!s));
    return (Object.keys(styleLabel) as Style[]).filter((s) => present.has(s));
  }, [products]);

  const shown = style === "all" ? products : products.filter((p) => p.style === style);
  const featuredItems = layout === "rtw" ? shown.filter((p) => featured.includes(p.slug)) : [];
  const rest = layout === "rtw" ? shown.filter((p) => !featured.includes(p.slug)) : shown;

  return (
    <div className={styles.catalogue} data-layout={layout}>
      {styles_.length > 1 ? (
        <div className={styles.filters} role="group" aria-label="Filter by style">
          {(["all", ...styles_] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={styles.filter}
              aria-pressed={style === s}
              onClick={() => setStyle(s)}
              data-filter={s}
            >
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

      <ul role="list" className={styles.grid} aria-label={label}>
        {rest.map((p, i) => (
          <Tile key={p.slug} product={p} layout={layout} index={i} />
        ))}
      </ul>
      {shown.length === 0 ? <p className={styles.empty}>Nothing in this view yet.</p> : null}
    </div>
  );
}

function Tile({ product: p, layout, index, featured = false }: { product: Product; layout: CatalogueLayout; index: number; featured?: boolean }) {
  const [active, setActive] = useState(false);
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const blurred = useAuctionBlurred(p.slug, p.auction, isBlurred(p));
  const status = statusLabel(p);
  const name = displayName(p);
  const href = `/product/${p.slug}`;
  // Spin only for Ready-to-wear with real 360° media (never Exclusive/Supply).
  const spin = (layout === "rtw" || layout === "all") && p.division === "ready-to-wear" && !!p.world.rotation && p.media.kind === "video";

  return (
    <li
      className={styles.tile}
      style={{ "--i": index } as CSSProperties}
      data-status={p.status}
      data-blurred={blurred || undefined}
      data-division={p.division}
      data-style={p.style ?? undefined}
      data-featured={featured || undefined}
      data-product={p.slug}
    >
      <Link
        href={href}
        className={styles.link}
        onPointerEnter={(e) => e.pointerType === "mouse" && setActive(true)}
        onPointerLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
      >
        <span className={styles.frame} data-frame>
          <ProductStill
            product={p}
            priority={index < 2 && (featured || layout !== "rtw")}
            overlay={spin && p.media.kind === "video" ? <HoverSpin media={p.media} active={active && finePointer} /> : undefined}
          />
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
    // No price in the Supply grid (§06).
    return status ? <span className={`${styles.meta} t-price`}>{status}</span> : null;
  }
  if (layout === "exclusive") {
    return (
      <span className={`${styles.meta} t-price`}>
        {edition ? <span>{edition}</span> : null}
        {status ? <span>{status}</span> : null}
      </span>
    );
  }
  const sizes = p.sizes ? `${p.sizes.labels[0]}–${p.sizes.labels[p.sizes.labels.length - 1]}${p.sizes.source === "demonstration" ? " (demonstration)" : ""}` : "Sizes to be confirmed";
  return (
    <span className={`${styles.meta} t-price`}>
      {edition ? <span>{edition}</span> : null}
      {status ? <span>{status}</span> : <span>{priceLabel(p)}</span>}
      {layout === "rtw" && !status ? <span>{sizes}</span> : null}
      {layout === "rtw" && p.status === "available" ? <span className={styles.action}>Select size</span> : null}
    </span>
  );
}
