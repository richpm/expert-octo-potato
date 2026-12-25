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
 *
 * Revision 09 §10–§11: a continuous hairline grid (cells share one 1px line —
 * no doubled borders, no cards, no shadows); a live product count; grid
 * density (four / two per row on desktop, two / one on phones — remembered
 * on this device); a floating Filter button opening a drawer of the facets
 * backed by real data (src/lib/shop/facets.ts); Save in the image corner;
 * Notify me under eligible unavailable pieces.
 */

import Link from "next/link";
import { startTransition, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Product, Style } from "@/lib/products/types";
import { styleLabel } from "@/lib/products/types";
import { displayName, editionLabel, hasPhotography, isBlurred, isPurchasable, priceLabel, saleState, statusLabel } from "@/content/products";
import { facetOptions, matches, selectedCount, type FacetId, type Selection } from "@/lib/shop/facets";
import { SaveButton } from "@/components/shop/SaveButton";
import { NotifyMe } from "@/components/shop/NotifyMe";
import { Modal } from "@/components/dialog/Modal";
import { useFooterInView } from "@/lib/useFooterInView";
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
type Density = "compact" | "large";
const DENSITY_KEY = "donkor-prototype:density:v1";

const SIZES: Record<CatalogueLayout, string> = {
  all: "(min-width: 1024px) 22vw, 48vw",
  exclusive: "(min-width: 1024px) 40rem, 92vw",
  rtw: "(min-width: 1024px) 34vw, 48vw",
  supply: "(min-width: 1024px) 22vw, 48vw",
};

export function Catalogue({ products, layout, featured = [], label = "Products", controls = true }: Props) {
  const [sel, setSel] = useState<Selection>({});
  const [view, setView] = useState<View>("grid");
  const [density, setDensityState] = useState<Density>("compact");
  const [drawer, setDrawer] = useState(false);
  const styles_ = useMemo(() => {
    const present = new Set(products.map((p) => p.style).filter((s): s is Style => !!s));
    return (Object.keys(styleLabel) as Style[]).filter((s) => present.has(s));
  }, [products]);

  // Remembered density (this device only).
  useEffect(() => {
    if (!controls) return;
    const d = localStorage.getItem(DENSITY_KEY);
    if (d === "large" || d === "compact") setDensityState(d);
  }, [controls]);
  const setDensity = (d: Density) => {
    setDensityState(d);
    try {
      localStorage.setItem(DENSITY_KEY, d);
    } catch {}
  };

  // Quick type chips and the drawer share ONE selection.
  const typeSel = sel.type ?? [];
  const style: Style | "all" = typeSel.length === 1 ? (styles_.find((s) => styleLabel[s] === typeSel[0]) ?? "all") : "all";
  // A tap that changes nothing does not re-render (and remount) the grid (INP).
  const setStyle = (s: Style | "all") => {
    const next = s === "all" ? [] : [styleLabel[s]];
    if (next.join() === typeSel.join()) return; // already shown
    setSel((x) => ({ ...x, type: next }));
  };
  const shown = products.filter((p) => matches(p, sel));
  const nSelected = selectedCount(sel);
  // Key on the effective selection only (empty facets ignored), so a tap that
  // changes nothing never remounts the grid.
  const selKey = JSON.stringify(Object.entries(sel).filter(([, v]) => v?.length).sort());
  const featuredItems = layout === "rtw" ? shown.filter((p) => featured.includes(p.slug) && hasPhotography(p)) : [];
  const rest = layout === "rtw" ? shown.filter((p) => !featuredItems.includes(p)) : shown;
  const base = products.filter((p) => matches(p, { ...sel, type: [] }));
  const count = (s: Style | "all") => (s === "all" ? base.length : base.filter((p) => p.style === s).length);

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
    <div className={styles.catalogue} data-layout={layout} data-view={view} data-density={density} data-catalogue>
      {controls ? (
        <div className={styles.controls} data-catalogue-controls>
          {styles_.length > 1 && layout !== "exclusive" ? (
            <div className={styles.filters} role="group" aria-label="Filter by style">
              {(["all", ...styles_] as const).map((s) => (
                <button key={s} type="button" className={styles.filter} aria-pressed={style === s && (s !== "all" || typeSel.length === 0)} onClick={() => setStyle(s)} data-filter={s}>
                  <span className={styles.filterLabel}>{s === "all" ? "All types" : styleLabel[s]}</span>
                  <span className={styles.count} aria-label={`, ${count(s)} products`}>
                    {count(s)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          <div className={styles.tools}>
          <p className={styles.total} aria-live="polite" data-product-count={shown.length}>
            {shown.length} {shown.length === 1 ? "product" : "products"}
          </p>
          <button type="button" className={styles.filterInline} onClick={() => setDrawer(true)} aria-haspopup="dialog" data-filter-open="inline">
            Filter{nSelected ? ` (${nSelected})` : ""}
          </button>
          {layout !== "exclusive" ? (
            <div className={styles.density} role="group" aria-label="Image size">
              {(["compact", "large"] as const).map((d) => (
                <button key={d} type="button" aria-pressed={density === d} aria-label={d === "compact" ? "Smaller images, more per row" : "Larger images, fewer per row"} onClick={() => setDensity(d)} data-density-option={d}>
                  <DensityIcon kind={d} />
                </button>
              ))}
            </div>
          ) : null}
          <div className={styles.views} role="group" aria-label="View">
            {(["grid", "index"] as const).map((v) => (
              <button key={v} type="button" className={styles.viewBtn} aria-pressed={view === v} onClick={() => setView(v)} data-view={v}>
                {v === "grid" ? "Grid" : "Index"}
              </button>
            ))}
          </div>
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
              <ul role="list" className={styles.grid} aria-label={heading} key={selKey} data-product-grid>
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
              <ul role="list" className={styles.grid} aria-label={label} key={selKey} data-product-grid>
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
      {shown.length === 0 ? (
        <div className={styles.empty} data-empty>
          <p>{nSelected ? "No pieces match these filters." : "Nothing in this view yet."}</p>
          {nSelected ? (
            <button type="button" className={styles.clear} onClick={() => setSel({})}>
              Clear filters
            </button>
          ) : (
            <Link href="/shop">Back to Shop</Link>
          )}
        </div>
      ) : null}
      {controls ? (
        <>
          <FloatingFilter count={nSelected} onOpen={() => setDrawer(true)} />
          <FilterDrawer open={drawer} onClose={() => setDrawer(false)} products={products} sel={sel} setSel={setSel} total={shown.length} />
        </>
      ) : null}
    </div>
  );
}

function DensityIcon({ kind }: { kind: Density }) {
  return kind === "compact" ? (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      {[0, 9].flatMap((y) => [0, 9].map((x) => <rect key={`${x}${y}`} x={x + 0.5} y={y + 0.5} width="6" height="6" fill="none" stroke="currentColor" />))}
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <rect x="0.5" y="0.5" width="15" height="15" fill="none" stroke="currentColor" />
    </svg>
  );
}

/**
 * Floating Filter button (Airbnb-map pattern): bottom centre, inside the
 * safe area, shown only while the grid is on screen and the footer is not
 * — it never covers the footer, product information or purchase controls
 * (the Shop grid carries none; product pages have no floating button).
 */
function FloatingFilter({ count, onOpen }: { count: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [gridInView, setGridInView] = useState(false);
  const [controlsInView, setControlsInView] = useState(true);
  const footer = useFooterInView();
  useEffect(() => {
    const grid = ref.current?.closest("[data-catalogue]");
    const controls = grid?.querySelector("[data-catalogue-controls]");
    if (!grid || !controls) return;
    const a = new IntersectionObserver(([e]) => setGridInView(e.isIntersecting), { rootMargin: "0px 0px -15% 0px" });
    const b = new IntersectionObserver(([e]) => setControlsInView(e.isIntersecting));
    a.observe(grid);
    b.observe(controls);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);
  // Shown once the inline controls have scrolled away, while the grid is on screen.
  const show = gridInView && !controlsInView && !footer;
  return (
    <button
      ref={ref}
      type="button"
      className={styles.floating}
      data-show={show || undefined}
      aria-hidden={!show || undefined}
      tabIndex={show ? 0 : -1}
      onClick={onOpen}
      aria-haspopup="dialog"
      data-filter-open="floating"
    >
      <svg viewBox="0 0 16 12" width="14" height="11" aria-hidden="true">
        <path d="M0 2h16M3 6h10M6 10h4" stroke="currentColor" strokeWidth="1.4" fill="none" />
      </svg>
      Filter{count ? ` · ${count}` : ""}
    </button>
  );
}

function FilterDrawer({
  open,
  onClose,
  products,
  sel,
  setSel,
  total,
}: {
  open: boolean;
  onClose: () => void;
  products: Product[];
  sel: Selection;
  setSel: (f: (s: Selection) => Selection) => void;
  total: number;
}) {
  // Counts are built only while the drawer is open.
  const groups = open ? facetOptions(products, sel) : [];
  const toggle = (id: FacetId, v: string) =>
    startTransition(() =>
      setSel((s) => {
        const cur = s[id] ?? [];
        return { ...s, [id]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
      }),
    );
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Filter"
      variant="side"
      surface="dark"
      className={styles.drawer}
      footer={
        <div className={styles.drawerFoot}>
          <button type="button" className={styles.clear} onClick={() => setSel(() => ({}))} disabled={!selectedCount(sel)} data-filter-clear>
            Clear all
          </button>
          <button type="button" className={styles.apply} onClick={onClose} data-filter-apply>
            Show {total} {total === 1 ? "product" : "products"}
          </button>
        </div>
      }
    >
      <div data-filter-drawer>
        {groups.map(({ facet, options }) => (
          <fieldset key={facet.id} className={styles.facet} data-facet={facet.id}>
            <legend>{facet.label}</legend>
            <div className={styles.options}>
              {options.map((o) => {
                const on = (sel[facet.id] ?? []).includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    className={styles.option}
                    aria-pressed={on}
                    disabled={!on && o.count === 0}
                    onClick={() => toggle(facet.id, o.value)}
                    data-facet-option={o.value}
                  >
                    <span>{o.value}</span>
                    <span className={styles.optionCount}>{o.count}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        <p className={styles.facetNote}>Size and colour filters appear once verified sizes and colours are on file.</p>
      </div>
    </Modal>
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
      <SaveButton slug={p.slug} name={name} />
      {layout !== "supply" ? (
        <span className={styles.notify}>
          <NotifyMe product={p} />
        </span>
      ) : null}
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
  // Rev 09 §10: price, then availability (the one sale state, D-114).
  const sale = saleState(p);
  return (
    <span className={`${styles.meta} t-price`}>
      {edition ? <span>{edition}</span> : null}
      {status ? <span>{status}</span> : <span className={styles.price}>{priceLabel(p)}</span>}
      {!status ? <span data-availability>{sale.label}</span> : null}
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
