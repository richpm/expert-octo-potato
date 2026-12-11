import Link from "next/link";
import { indexEntries } from "@/content/navigation";
import { PrototypeControls } from "./PrototypeControls";
import styles from "./SiteFooter.module.css";

/** Conventional navigation alternative + prototype notice. No brand statement (Rev 02 §06). */
export function SiteFooter() {
  return (
    <footer id="site-footer" className={styles.footer} data-surface="black">
      <nav aria-label="Footer" className={styles.nav}>
        <ul role="list" className={styles.list}>
          {indexEntries.map((d) => (
            <li key={d.id}>
              <Link href={d.href}>{d.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <PrototypeControls />
      <p className={`${styles.notice} t-annotation`}>
        Independent prototype — not for public release. No real transactions.
      </p>
    </footer>
  );
}
