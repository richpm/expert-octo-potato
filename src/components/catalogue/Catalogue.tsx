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
 *
 * Revision 08 Stage 05 (D-112): ONE uniform grid for every product — four
 * per row on desktop, three on tablets, two on phones. Products without
 * approved photography show a typographic plate in the same square
 * (ProductStill), so the collection reads complete. The Rev 07 typographic
 * index remains as an optional view ("Index"). Filters show counts and
 * apply to both views. `controls={false}` renders the grid alone (homepage).
 */

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import type { Product, Style } from "@/lib/products/types";
import { styleLabel } from "@/lib/products/types";
import { displayName, editionLabel, hasPhotography, isBlurred, isPurchasable, priceLabel, statusLabel } from "@/content/products";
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
  /** Filters and the Grid / Index toggle (default on). */
  controls?: boolean;
};

type View = "grid" | "index";

const SIZES: Record<CatalogueLayout, string> = {
  all: "(min-width: 1024px) 22vw, 48vw",
  exclusive: "(min-width: 1024px) 40rem, 92vw",
  rtw: "(min-width: 1024px) 34vw, 48vw",
  supply: "(min-width: 1024px) 22vw, 48vw",
};

export function Catalogue({ products, layout, featured = [], label = "Products", controls = true }: Props) {
  const [style, setStyle] = useState<Style | "all">("all");
  const [view, setView] = useState<View>("grid");
  const styles_ = useMemo(() => {
    const present = new Set(products.map((p) => p.style).filter((s): s is Style => !!s));
    return (Object.keys(styleLabel) as Style[]).filter((s) => present.has(s));
  }, [products]);

  const shown = style === "all" ? products : products.filter((p) => p.style === style);
  const featuredItems = layout === "rtw" ? shown.filter((p) => featured.includes(p.slug) && hasPhotography(p)) : [];
  const rest = layout === "rtw" ? shown.filter((p) => !featuredItems.includes(p)) : shown;
  const count = (s: Style | "all") => (s === "all" ? products.length : products.filter((p) => p.style === s).length);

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
    <div className={styles.catalogue} data-layout={layout} data-view={view}>
      {controls ? (
        <div className={styles.controls}>
          {styles_.length > 1 && layout !== "exclusive" ? (
            <div className={styles.filters} role="group" aria-label="Filter by style">
              {(["all", ...styles_] as const).map((s) => (
                <button key={s} type="button" className={styles.filter} aria-pressed={style === s} onClick={() => setStyle(s)} data-filter={s}>
                  <span className={styles.filterLabel}>{s === "all" ? "All" : styleLabel[s]}</span>
                  <span className={styles.count} aria-label={`, ${count(s)} products`}>
                    {count(s)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          <div className={styles.views} role="group" aria-label="View">
            {(["grid", "index"] as const).map((v) => (
              <button key={v} type="button" className={styles.viewBtn} aria-pressed={view === v} onClick={() => setView(v)} data-view={v}>
                {v === "grid" ? "Grid" : "Index"}
              </button>
            ))}
          </div>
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
            {showGroupHeads ? <h2 className={`${styles.groupHead} t-section`}>{heading}</h2> : null}
            {view === "grid" ? (
              <ul role="list" className={styles.grid} aria-label={heading} key={style} data-product-grid>
                {items.map((p, i) => (
                  <Tile key={p.slug} product={p} layout={layout} index={i} />
                ))}
              </ul>
            ) : (
              <IndexList products={items} label={heading} supply={layout === "supply"} />
            )}
          </section>
        ))
      ) : (
        <>
          {view === "grid" ? (
            rest.length ? (
              <ul role="list" className={styles.grid} aria-label={label} key={style} data-product-grid>
                {rest.map((p, i) => (
                  <Tile key={p.slug} product={p} layout={layout} index={i} />
                ))}
              </ul>
            ) : null
          ) : (
            <IndexList products={rest} label={label} supply={layout === "supply"} />
          )}
        </>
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

/**
 * Typographic index (Rev 07 §10) for products whose photography has not been
 * approved yet: a numbered list of full-width links — name, category,
 * price or status. Same data attributes as tiles, so filters, tests and
 * analytics treat them alike.
 */
/** `supply`: Home Supply rows carry the compact purchase and no price (Rev 05 §08). */
export function IndexList({ products, label, supply = false }: { products: Product[]; label: string; supply?: boolean }) {
  if (!products.length) return null;
  return (
    <ol className={styles.index} aria-label={`${label} — index`} data-product-index>
      {products.map((p, i) => (
        <IndexRow key={p.slug} product={p} n={i + 1} supply={supply} />
      ))}
    </ol>
  );
}

function IndexRow({ product: p, n, supply }: { product: Product; n: number; supply: boolean }) {
  const status = statusLabel(p);
  const edition = editionLabel(p);
  const category = [edition ?? (p.division === "ready-to-wear" ? "Ready-to-wear" : p.division === "exclusive" ? "Exclusive" : "Home Supply"), p.style ? styleLabel[p.style] : null]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className={styles.row} data-status={p.status} data-division={p.division} data-style={p.style ?? undefined} data-product={p.slug} data-index-row>
      <Link href={`/product/${p.slug}`} className={styles.rowLink} data-product-card>
        <span className={styles.rowN} aria-hidden="true">
          {String(n).padStart(2, "0")}
        </span>
        <span className={styles.rowName}>{displayName(p)}</span>
        <span className={styles.rowCat}>{category}</span>
        <span className={`${styles.rowPrice} t-price`}>
          {p.auction ? <AuctionSummary slug={p.slug} config={p.auction} compact /> : status ?? (supply ? null : priceLabel(p))}
        </span>
        <span className={styles.rowGo} aria-hidden="true">
          View
        </span>
      </Link>
      {supply && isPurchasable(p) ? (
        <CompactPurchase slug={p.slug} name={displayName(p)} unitPrice={p.price ? p.price.amount : null} className={styles.rowAdd} withName />
      ) : null}
    </li>
  );
}
