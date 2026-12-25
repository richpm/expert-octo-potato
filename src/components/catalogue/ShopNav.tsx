"use client";

/**
 * Compact secondary category navigation inside shopping (Revision 09 §04):
 * one line of the Shop departments plus Saved, beneath the page title.
 * The header's full-width Shop panel stays the primary navigation; this
 * line lets a customer move sideways without reopening it. Home Supply is
 * withheld (D-081). Scrolls horizontally on phones, never wraps.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSaved } from "@/lib/shop/saved";
import styles from "./ShopNav.module.css";

const LINKS = [
  { href: "/shop", label: "All" },
  { href: "/shop/exclusive/one-of-one", label: "1/1" },
  { href: "/shop/exclusive/limited", label: "Limited" },
  { href: "/shop/ready-to-wear", label: "Ready-to-wear" },
  { href: "/shop/ready-to-wear/collections", label: "Collections" },
  { href: "/shop/ready-to-wear/accessories", label: "Accessories" },
];

export function ShopNav() {
  const path = usePathname();
  const saved = useSaved().length;
  return (
    <nav className={styles.nav} aria-label="Shop categories" data-shop-nav>
      <ul role="list">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={path === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          </li>
        ))}
        <li className={styles.saved}>
          <Link href="/saved" aria-current={path === "/saved" ? "page" : undefined} data-saved-link>
            Saved <span className={styles.n} data-saved-count>{saved}</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
