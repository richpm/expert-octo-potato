import Link from "next/link";
import type { ShopView } from "@/content/shopViews";
import { shopDepartments } from "@/content/navigation";
import { Catalogue } from "./Catalogue";
import { SlideSwipe, type SlideItem } from "@/components/swipe/SlideSwipe";
import { ProductStill } from "@/components/product/ProductStill";
import { displayName, statusLabel } from "@/content/products";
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
      {view.path.join("/") === "exclusive/one-of-one" ? <OneOfOneExhibition view={view} /> : null}
      <Catalogue products={view.items} layout={view.layout} featured={view.featured} label={view.title} />
    </div>
  );
}

/**
 * 1/1 exhibition (Revision 06 §06): every One-of-One piece in one horizontal
 * row (the shared SlideSwipe, `exhibition` variant), each linking to its
 * product; the existing individual presentations follow beneath.
 * Square Chalk frames (D-087) — placeholders stay labelled.
 */
function OneOfOneExhibition({ view }: { view: ShopView }) {
  const items: SlideItem[] = view.items.map((p) => ({
    key: p.slug,
    ratio: 1,
    href: `/product/${p.slug}`,
    label: `${displayName(p)}${statusLabel(p) ? ` — ${statusLabel(p)}` : ""}`,
    media: <ProductStill product={p} sizes="(max-width: 899px) 72vw, 34vw" />,
    caption: (
      <>
        <span className={`${styles.exhibitName} t-name`}>{displayName(p)}</span>
        <span className={`${styles.exhibitMeta} t-price`}>{statusLabel(p) ?? "1/1"}</span>
      </>
    ),
  }));
  return <SlideSwipe items={items} variant="exhibition" ariaLabel="1/1 exhibition" className={styles.exhibition} />;
}
