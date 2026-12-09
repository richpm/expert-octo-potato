import Link from "next/link";
import { directory } from "@/content/navigation";
import styles from "./SiteFooter.module.css";

/** Conventional navigation alternative + prototype notice. */
export function SiteFooter() {
  return (
    <footer id="site-footer" className={styles.footer} data-surface="carbon">
      <p className={`${styles.statement} t-display`}>
        Experimental <span className="t-editorial">Design</span> &amp; Supply
      </p>
      <nav aria-label="Footer" className={styles.nav}>
        <ul role="list" className={styles.list}>
          {directory.map((d) => (
            <li key={d.id}>
              <Link href={d.href}>{d.label}</Link>
            </li>
          ))}
          <li>
            <Link href="/foundation">Foundation review</Link>
          </li>
        </ul>
      </nav>
      <p className={`${styles.notice} t-annotation`}>
        Independent prototype V.01 — not for public release. No real transactions.
      </p>
    </footer>
  );
}
