"use client";

/**
 * Site header + exhibition directory (Technical Brief §05).
 *
 * Accessibility
 * - Toggle: <button aria-expanded aria-controls>.
 * - Open directory is a modal region: page content behind it is made
 *   `inert`, scroll is locked, focus moves to the first entry.
 * - Escape closes and returns focus to the toggle.
 * - ArrowUp/ArrowDown/Home/End move between entries.
 * - Fully functional with animation disabled (reduced motion collapses all
 *   durations to 0 via tokens; visibility is never animation-dependent).
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { directory } from "@/content/navigation";
import { useMotion } from "@/lib/motion/MotionProvider";
import { bagUi, itemCount, useBag } from "@/lib/bag/store";
import { Logo } from "@/components/brand/Logo";
import { Placeholder } from "@/components/placeholder/Placeholder";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(directory[0].id);
  const pathname = usePathname();
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const { lockScroll } = useMotion();
  const count = itemCount(useBag());

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Close on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Modal side effects.
  useEffect(() => {
    const main = document.getElementById("main");
    const footer = document.getElementById("site-footer");
    if (open) {
      main?.setAttribute("inert", "");
      footer?.setAttribute("inert", "");
      lockScroll(true);
      // Focus the first entry after the panel becomes visible.
      requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("a, button")?.focus());
    } else {
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      lockScroll(false);
    }
  }, [open, lockScroll]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("a, button"));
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

  const active = directory.find((d) => d.id === activeId) ?? directory[0];

  return (
    <>
      <header className={styles.header} data-surface="chalk" data-open={open}>
        <Link href="/" className={styles.logoLink} aria-label="DONKOR — home">
          <Logo className={styles.logo} label="" />
        </Link>

        <span className={`${styles.status} t-annotation`} aria-hidden="true">
          Prototype V.01
        </span>

        <div className={styles.actions}>
          <Link href="/shop" className={styles.shop} aria-current={pathname === "/shop" ? "page" : undefined}>
            Shop
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => (open ? close() : setOpen(true))}
            data-cursor={open ? "close" : "open"}
          >
            <span className={styles.toggleLabel}>{open ? "Close" : "Index"}</span>
            <span className={`${styles.toggleCount} t-annotation`} aria-hidden="true">
              01—07
            </span>
          </button>
          <button
            type="button"
            className={styles.bag}
            aria-haspopup="dialog"
            onClick={bagUi.open}
            data-bag-button
          >
            Bag <span className="t-annotation" data-bag-count>({count})</span>
            <span className="visually-hidden"> {count === 1 ? "item" : "items"}</span>
          </button>
        </div>
      </header>

      <div
        id={panelId}
        className={styles.directory}
        data-open={open}
        data-surface="chalk"
        role="dialog"
        aria-modal="true"
        aria-label="Site directory"
        data-lenis-prevent
      >
        <nav aria-label="Primary" className={styles.directoryNav}>
          <ul ref={listRef} role="list" className={styles.list} onKeyDown={onListKeyDown}>
            {directory.map((entry, i) => {
              const current = pathname === entry.href || pathname?.startsWith(`${entry.href}/`);
              return (
                <li key={entry.id} className={styles.entry} style={{ "--i": i } as CSSProperties}>
                  <Link
                    href={entry.href}
                    className={styles.entryLink}
                    aria-current={current ? "page" : undefined}
                    onMouseEnter={() => setActiveId(entry.id)}
                    onFocus={() => setActiveId(entry.id)}
                    onClick={() => close(false)}
                    data-cursor="open"
                  >
                    <span className={`${styles.entryIndex} t-annotation`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={`${styles.entryLabel} t-display`}>{entry.label}</span>
                    <span className={`${styles.entryAnnotation} t-editorial`}>{entry.annotation}</span>
                  </Link>
                </li>
              );
            })}
            <li className={styles.entry} style={{ "--i": directory.length } as CSSProperties}>
              <button
                type="button"
                className={styles.entryLink}
                aria-haspopup="dialog"
                onFocus={() => setActiveId("bag")}
                onMouseEnter={() => setActiveId("bag")}
                onClick={() => {
                  close(false);
                  // After the directory has released scroll and inert.
                  requestAnimationFrame(() => bagUi.open());
                }}
              >
                <span className={`${styles.entryIndex} t-annotation`}>07</span>
                <span className={`${styles.entryLabel} t-display`}>Bag</span>
                <span className={`${styles.entryAnnotation} t-editorial`}>({count})</span>
              </button>
            </li>
          </ul>
        </nav>

        <aside className={styles.preview} aria-hidden="true">
          <Placeholder
            subject={activeId === "bag" ? "Bag" : `${active.label} — editorial preview`}
            reason={activeId === "bag" ? "Prototype shopping bag" : `Preview imagery not yet approved · ${active.preview}`}
            ratio="4 / 5"
            tone="glacier"
          />
        </aside>
      </div>
    </>
  );
}
