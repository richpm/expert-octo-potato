import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Editorial.module.css";

/** Shared page frame for editorial destinations. */
export function EditorialPage({
  route,
  title,
  italic,
  intro,
  crumbs,
  surface = "chalk",
  children,
}: {
  route: string;
  title: string;
  italic?: string;
  intro?: ReactNode;
  crumbs?: { href: string; label: string }[];
  surface?: "chalk" | "glacier";
  children: ReactNode;
}) {
  return (
    <div className={`${styles.page} ${surface === "glacier" ? styles.glacier : ""}`} data-surface={surface}>
      {crumbs && (
        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          <ol>
            {crumbs.map((c) => (
              <li key={c.href}>
                <Link href={c.href}>{c.label}</Link>
              </li>
            ))}
            <li aria-current="page">{title}{italic ? ` ${italic}` : ""}</li>
          </ol>
        </nav>
      )}
      <p className="t-annotation">{route}</p>
      <h1 className={styles.pageTitle}>
        {title} {italic && <span className="t-editorial">{italic}</span>}
      </h1>
      {intro && <div className={styles.intro}>{intro}</div>}
      {children}
    </div>
  );
}
