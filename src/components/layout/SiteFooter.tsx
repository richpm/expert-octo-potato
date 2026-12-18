import Link from "next/link";
import { MotionControl } from "./MotionControl";
import styles from "./SiteFooter.module.css";

/**
 * Footer, greatly reduced (Rev 04 §04): contact, information, shipping,
 * returns, privacy, copyright and the compact motion stop. No brand
 * statement, no division list (navigation lives in the header).
 */
const links = [
  { label: "Contact", href: "/information#contact" },
  { label: "Information", href: "/information" },
  { label: "Shipping", href: "/information#shipping" },
  { label: "Returns", href: "/information#returns" },
  { label: "Privacy", href: "/information#privacy" },
];

export function SiteFooter() {
  return (
    <footer id="site-footer" className={styles.footer} data-surface="black">
      <nav aria-label="Footer" className={styles.nav}>
        <ul role="list" className={styles.list}>
          {links.map((l) => (
            <li key={l.label}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.end}>
        <MotionControl className={styles.motion} />
        <p className={styles.notice}>© {new Date().getFullYear()} DONKOR · Private preview</p>
      </div>
    </footer>
  );
}
