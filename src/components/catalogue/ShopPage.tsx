import Link from "next/link";
import type { ShopView } from "@/content/shopViews";
import { shopDepartments } from "@/content/navigation";
import { Catalogue } from "./Catalogue";
import { ShopNav } from "./ShopNav";
import { SlideSwipe, type SlideItem } from "@/components/swipe/SlideSwipe";
import { ProductStill } from "@/components/product/ProductStill";
import { AuctionPhaseLabel } from "@/components/auction/AuctionSummary";
import { displayName, hasPhotography, statusLabel } from "@/content/products";
import styles from "./ShopPage.module.css";

/**
 * One Shop page template for every department view (Rev 05 §05, §08).
 * No departmental menu here: the header's Shop dropdown is the single
 * navigation system. A sub-view shows its department as a quiet link back.
 */
export function ShopPage({ view }: { view: ShopView }) {
  const href = "/shop" + (view.path.length ? `/${view.path.join("/")}` : "");
  const dept = shopDepartments.find((d) => d.id === view.path[0] || (d.children ?? []).some((c) => c.href === href));
  const showCrumb = !!view.department && dept && dept.href !== href;
  return (
    <div className={styles.page} data-surface="black" data-shop-view={view.path.join("/") || "all"}>
      <header className={styles.head}>
        {showCrumb ? (
          <p className={styles.crumb}>
            <Link href={dept.href}>{view.department}</Link>
          </p>
        ) : null}
        <h1 className={`${styles.title} t-display`}>{view.title}</h1>
      </header>
      <ShopNav />
      {view.path.join("/") === "exclusive/one-of-one" ? <OneOfOneExhibition view={view} /> : null}
      <Catalogue products={view.items} layout={view.layout} featured={view.featured} label={view.title} />
    </div>
  );
}

/**
 * 1/1 exhibition (Revision 06 §06, refined Rev 07 §11): every One-of-One
 * piece in one horizontal row (the shared SlideSwipe, `exhibition` variant),
 * each linking to its product; the individual presentations follow beneath.
 * A piece with approved photography shows its Chalk still; a piece still
 * awaiting photography is presented typographically (number, name, edition,
 * status) — never an empty box. With no photography in the row, the row is
 * not held (no empty scroll distance).
 */
function OneOfOneExhibition({ view }: { view: ShopView }) {
  const total = String(view.items.length).padStart(2, "0");
  const items: SlideItem[] = view.items.map((p, i) => ({
    key: p.slug,
    ratio: hasPhotography(p) ? 1 : 0.78,
    href: `/product/${p.slug}`,
    label: displayName(p),
    media: hasPhotography(p) ? (
      <ProductStill product={p} sizes="(max-width: 899px) 72vw, 34vw" />
    ) : (
      <span className={styles.plate} data-exhibit-plate>
        <span className={styles.plateN}>
          {String(i + 1).padStart(2, "0")} / {total}
        </span>
        <span className={styles.plateName}>{displayName(p)}</span>
        <span className={styles.plateMeta}>
          1/1 · {p.auction ? <AuctionPhaseLabel slug={p.slug} config={p.auction} fallback={statusLabel(p) ?? "Auction"} /> : statusLabel(p) ?? "One piece"}
        </span>
      </span>
    ),
  }));
  return (
    <SlideSwipe
      items={items}
      variant="exhibition"
      ariaLabel="1/1 exhibition"
      className={styles.exhibition}
      pin={view.items.some(hasPhotography)}
    />
  );
}
