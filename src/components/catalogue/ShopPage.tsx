import Link from "next/link";
import type { ShopView } from "@/content/shopViews";
import { shopDepartments } from "@/content/navigation";
import { Catalogue } from "./Catalogue";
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
      <Catalogue products={view.items} layout={view.layout} featured={view.featured} label={view.title} />
    </div>
  );
}
