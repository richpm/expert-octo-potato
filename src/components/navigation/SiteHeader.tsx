"use client";

/**
 * Header — Revision 05 §05 (D-081).
 *
 * ONE navigation system: a thin, translucent Phantom Black bar with
 * compact bold buttons — Shop · Archive · Information … Bag (n). There is
 * no second, departmental menu bar anywhere on the site.
 * - Hides while scrolling down; returns on scrolling up (and whenever a
 *   control inside it has keyboard focus or the Shop menu is open).
 * - The logo is INDEPENDENT of the bar: a 3D metal coin that stays visible.
 * - Homepage only: the studio's date and live time (America/New_York,
 *   provisional), monochrome (Rev 08 Stage 01): inside the bar from 768px,
 *   a thin black line above it on phones. It moves with the bar.
 * - Rev 08 Stage 02: Shop opens a FULL-WIDTH editorial panel under the bar
 *   (it no longer sits over page headings in the corner) (All · Exclusive [1/1, Limited] ·
 *   Ready-to-wear [Collections, Accessories]) on hover, click,
 *   tap and keyboard; it closes when a department is chosen, on Escape,
 *   click outside, focus leaving and pointer leaving. Narrow screens: the
 *   toggle reads "Menu" and Archive / Information join the panel.
 * No announcement, no custom cursor.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { primaryLinks, shopDepartments } from "@/content/navigation";
import { bagUi, itemCount, useBag } from "@/lib/bag/store";
import { MetalCoin } from "@/components/brand/MetalCoin";
import { StudioClock } from "./StudioClock";
import styles from "./SiteHeader.module.css";

const HOVER_CLOSE_DELAY = 220;
const HIDE_AFTER = 80; // px scrolled before the bar may hide

export function SiteHeader() {
  const [open, setOpen] = useState<false | "hover" | "click">(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const home = pathname === "/";
  const menuId = useId();
  const shopRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef(0);
  const count = itemCount(useBag());

  const close = useCallback((restoreFocus: boolean) => {
    window.clearTimeout(closeTimer.current);
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // ---- Hide on scroll down, show on scroll up (one rAF per frame).
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const dy = y - last;
        if (y < HIDE_AFTER) setHidden(false);
        else if (dy > 4) setHidden(true);
        else if (dy < -4) setHidden(false);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Close and reveal on navigation.
  useEffect(() => {
    setOpen(false);
    setHidden(false);
  }, [pathname]);

  // ---- Escape and outside interaction while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (shopRef.current?.contains(e.target as Node)) return;
      close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close]);

  const openWithFocus = () => {
    setOpen("click");
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }));
  };

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setOpen((o) => o || "hover");
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen((o) => (o === "hover" ? false : o)), HOVER_CLOSE_DELAY);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const onBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (!next) return;
    if (shopRef.current?.contains(next)) return;
    setOpen(false);
  };

  const onPanelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("a")).filter((a) => a.offsetParent !== null);
    const i = items.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (e.key === "ArrowDown") next = (i + 1) % items.length;
    else if (e.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      items[next].focus();
    }
  };

  // Choosing a department always closes the menu (also for the current page).
  const choose = () => close(false);

  const isCurrent = (href: string) => pathname === href;
  const inShop = pathname === "/shop" || pathname?.startsWith("/shop/") || pathname?.startsWith("/product/");
  const isHidden = hidden && !open;

  return (
    <>
      <div className={styles.chrome} data-hidden={isHidden || undefined} data-home={home || undefined} data-site-chrome>
        <header className={styles.bar} onFocus={() => setHidden(false)} data-nav-bar>
          <div className={styles.left}>
            <div ref={shopRef} className={styles.shop} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onBlur={onBlur}>
              <button
                ref={toggleRef}
                type="button"
                className={styles.item}
                aria-expanded={!!open}
                aria-controls={menuId}
                data-current={inShop || undefined}
                onClick={() => (open === "click" ? close(false) : openWithFocus())}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" && !open) {
                    e.preventDefault();
                    openWithFocus();
                  }
                }}
                data-shop-toggle
              >
                <span className={styles.wide}>Shop</span>
                <span className={styles.narrow}>Menu</span>
              </button>

              <div ref={panelRef} id={menuId} className={styles.panel} data-open={open ? "" : undefined} onKeyDown={onPanelKeyDown} data-shop-menu data-lenis-prevent>
                <nav aria-label="Shop" className={styles.panelInner}>
                  <ul role="list" className={styles.departments}>
                    {shopDepartments.map((d) => (
                      <li key={d.id}>
                        <Link href={d.href} className={styles.department} data-department={d.id} aria-current={isCurrent(d.href) ? "page" : undefined} tabIndex={open ? undefined : -1} onClick={choose}>
                          {d.label}
                        </Link>
                        {d.children ? (
                          <ul role="list" className={styles.subs}>
                            {d.children
                              .filter((c) => c.href !== d.href || c.label !== d.label)
                              .map((c) => (
                                <li key={c.id}>
                                  <Link href={c.href} className={styles.sub} aria-current={isCurrent(c.href) ? "page" : undefined} tabIndex={open ? undefined : -1} onClick={choose}>
                                    {c.label}
                                  </Link>
                                </li>
                              ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </nav>
                <ul role="list" className={`${styles.more} ${styles.panelInner}`} aria-label="More">
                  {primaryLinks.map((l) => (
                    <li key={l.id}>
                      <Link href={l.href} className={styles.department} tabIndex={open ? undefined : -1} onClick={choose}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {primaryLinks.map((l) => (
              <Link
                key={l.id}
                href={l.href}
                className={`${styles.item} ${styles.wideItem}`}
                aria-current={pathname === l.href || pathname?.startsWith(`${l.href}/`) ? "page" : undefined}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className={styles.right}>
            {/* Rev 08 Stage 01: monochrome — in the bar on wide screens, a thin
                black line above it on phones (no Burgundy strip). */}
            {home ? <StudioClock className={styles.barClock} /> : null}
            <button type="button" className={styles.item} aria-haspopup="dialog" onClick={bagUi.open} data-bag-button>
              Bag <span className={styles.count} data-bag-count>({count})</span>
              <span className="visually-hidden"> {count === 1 ? "item" : "items"}</span>
            </button>
          </div>
        </header>
      </div>

      {/* Independent of the bar: stays visible while the bar hides. */}
      <Link href="/" className={styles.logoLink} aria-label="DONKOR — home" data-home={home || undefined} data-bar-hidden={isHidden || undefined} data-logo-link>
        <MetalCoin className={styles.coin} />
      </Link>
    </>
  );
}
