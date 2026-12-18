import Link from "next/link";
import type { ShopView } from "@/content/shopViews";
import { shopDepartments } from "@/content/navigation";
import { Catalogue } from "./Catalogue";
import styles from "./ShopPage.module.css";

/** One Shop page template for every department view (Rev 04 §06). */
export function ShopPage({ view }: { view: ShopView }) {
  const href = "/shop" + (view.path.length ? `/${view.path.join("/")}` : "");
  const dept = shopDepartments.find((d) => d.href !== "/shop" && href.startsWith(d.href.replace(/\/home$/, "")));
  return (
    <div className={styles.page} data-surface="chalk" data-shop-view={view.path.join("/") || "all"}>
      <header className={styles.head}>
        {view.department ? (
          <p className={`${styles.crumb} t-name`}>
            <Link href={dept?.href ?? "/shop"}>{view.department}</Link>
          </p>
        ) : null}
        <h1 className={`${styles.title} t-display`}>{view.title}</h1>
        <nav aria-label="Departments" className={styles.departments}>
          <ul role="list">
            {shopDepartments.map((d) => (
              <li key={d.id}>
                <Link href={d.href} aria-current={d.href === href ? "page" : undefined}>
                  {d.label}
                </Link>
              </li>
            ))}
            {dept?.children
              ?.filter((c) => c.href !== dept.href)
              .map((c) => (
                <li key={c.id} className={styles.sub}>
                  <Link href={c.href} aria-current={c.href === href ? "page" : undefined}>
                    {c.label}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </header>
      <Catalogue products={view.items} layout={view.layout} featured={view.featured} label={view.title} />
    </div>
  );
}
