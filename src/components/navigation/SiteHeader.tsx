"use client";

/**
 * Header — Revision 04 §04 (D-074).
 *
 * Only the main header is pinned (no announcement). Compact bar, small
 * bold type: Shop · Archive · Information — centred mark — Bag (n).
 * No solid background: each item samples the surface beneath it and sets a
 * tight knockout in that colour (src/lib/surface/tone.ts), so moving page
 * content never collides with a label.
 *
 * Shop opens a COMPACT dropdown (not full-screen) listing every selling
 * department. It opens on hover (fine pointers) and on click/tap/Enter/
 * Space; closes on Escape (focus returns to Shop), click or tap outside,
 * focus leaving it, pointer leaving it (hover-opened only) and navigation.
 * ArrowUp/ArrowDown/Home/End move between its links.
 * On narrow screens Archive and Information move into the same panel and
 * the toggle reads "Menu" (they remain outside the Shop group).
 *
 * Logo: the unaltered mark turns like an upright coin about its vertical
 * axis — a full 360°, the reverse face visible — orthographic (no
 * perspective, so no keystone distortion). Still for reduced motion and
 * when motion is paused.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { primaryLinks, shopDepartments } from "@/content/navigation";
import { bagUi, itemCount, useBag } from "@/lib/bag/store";
import { updateTones } from "@/lib/surface/tone";
import { Logo } from "@/components/brand/Logo";
import styles from "./SiteHeader.module.css";

const HOVER_CLOSE_DELAY = 220;

export function SiteHeader() {
  const [open, setOpen] = useState<false | "hover" | "click">(false);
  const pathname = usePathname();
  const menuId = useId();
  const chromeRef = useRef<HTMLDivElement>(null);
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

  // ---- Adaptive tone: sample on scroll/resize/route, one rAF per frame.
  const frame = useRef(0);
  const sample = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (chromeRef.current) updateTones([chromeRef.current]);
    });
  }, []);

  useEffect(() => {
    sample();
    const t = window.setTimeout(sample, 250);
    return () => window.clearTimeout(t);
  }, [pathname, sample]);

  useEffect(() => {
    window.addEventListener("scroll", sample, { passive: true });
    window.addEventListener("resize", sample);
    return () => {
      window.removeEventListener("scroll", sample);
      window.removeEventListener("resize", sample);
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [sample]);

  // Close on navigation.
  useEffect(() => {
    setOpen(false);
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

  // Keyboard/click opening moves focus to the first link.
  const openWithFocus = () => {
    setOpen("click");
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }));
  };

  // ---- Hover (fine pointers only; touch uses click/tap).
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
    if (!next) return; // a click on the page body — handled by pointerdown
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

  const isCurrent = (href: string) => pathname === href;
  const inShop = pathname === "/shop" || pathname?.startsWith("/shop/") || pathname?.startsWith("/product/");

  return (
    <div ref={chromeRef} className={styles.chrome} data-open={open ? "" : undefined} data-site-chrome>
      <header className={styles.bar}>
        <div className={styles.left}>
          <div
            ref={shopRef}
            className={styles.shop}
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            onBlur={onBlur}
          >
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
              data-tone-probe
              data-shop-toggle
            >
              <span className={styles.wide}>Shop</span>
              <span className={styles.narrow}>Menu</span>
            </button>

            <div
              ref={panelRef}
              id={menuId}
              className={styles.panel}
              data-open={open ? "" : undefined}
              data-surface="chalk"
              onKeyDown={onPanelKeyDown}
              data-shop-menu
            >
              <nav aria-label="Shop">
                <ul role="list" className={styles.departments}>
                  {shopDepartments.map((d) => (
                    <li key={d.id}>
                      <Link
                        href={d.href}
                        className={styles.department}
                        aria-current={isCurrent(d.href) ? "page" : undefined}
                        tabIndex={open ? undefined : -1}
                      >
                        {d.label}
                      </Link>
                      {d.children ? (
                        <ul role="list" className={styles.subs}>
                          {d.children
                            .filter((c) => c.href !== d.href)
                            .map((c) => (
                              <li key={c.id}>
                                <Link
                                  href={c.href}
                                  className={styles.sub}
                                  aria-current={isCurrent(c.href) ? "page" : undefined}
                                  tabIndex={open ? undefined : -1}
                                >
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
              {/* Narrow screens only: the independent entries, outside the Shop group. */}
              <ul role="list" className={styles.more} aria-label="More">
                {primaryLinks.map((l) => (
                  <li key={l.id}>
                    <Link href={l.href} className={styles.department} tabIndex={open ? undefined : -1}>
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
              data-tone-probe
            >
              {l.label}
            </Link>
          ))}
        </div>

        <Link href="/" className={styles.logoLink} aria-label="DONKOR — home" data-tone-probe>
          <span className={styles.coin} data-logo-spinner>
            <Logo className={styles.logo} label="" />
          </span>
        </Link>

        <div className={styles.right}>
          <button
            type="button"
            className={styles.item}
            aria-haspopup="dialog"
            onClick={bagUi.open}
            data-bag-button
            data-tone-probe
          >
            Bag <span data-bag-count>({count})</span>
            <span className="visually-hidden"> {count === 1 ? "item" : "items"}</span>
          </button>
        </div>
      </header>
    </div>
  );
}
