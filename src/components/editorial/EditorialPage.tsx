import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Editorial.module.css";

/** Shared page frame for editorial destinations. Title only — no route captions (Rev 02 §05–§06). */
export function EditorialPage({
  title,
  intro,
  crumbs,
  surface = "chalk",
  children,
}: {
  title: string;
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
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
      )}
      <h1 className={`${styles.pageTitle} t-display`}>{title}</h1>
      {intro && <div className={styles.intro}>{intro}</div>}
      {children}
    </div>
  );
}
