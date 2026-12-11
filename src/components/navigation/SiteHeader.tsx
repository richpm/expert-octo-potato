"use client";

/**
 * Top chrome — announcement strip, transparent header bar and Index
 * (Creative Revision 02 §08–§10, D-058).
 *
 * Header: left Index · Shop, centre logo, right Bag (n). No solid
 * background: each item samples the surface beneath it and sets its own
 * foreground tone (src/lib/surface/tone.ts). It slides away while scrolling
 * down and returns on scrolling up; the announcement strip moves with it.
 * It never hides while the Index is open, while focus is inside it, or near
 * the top of the page.
 *
 * Index: a disclosure, not a modal. Entries appear directly over the page —
 * no overlay, no darkening, no blur, no scroll lock — so the artwork behind
 * stays visible and moving. Entries are staggered in and take their tone
 * from what is behind each of them. Closes on Escape (focus returns to the
 * toggle), outside pointer interaction, focus leaving it, or navigation.
 * ArrowUp/ArrowDown/Home/End move between entries.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { indexEntries } from "@/content/navigation";
import { bagUi, itemCount, useBag } from "@/lib/bag/store";
import { updateTones } from "@/lib/surface/tone";
import { Logo } from "@/components/brand/Logo";
import { Announcement } from "./Announcement";
import styles from "./SiteHeader.module.css";

const HIDE_AFTER_PX = 120;
const SCROLL_DELTA_PX = 6;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const indexId = useId();
  const chromeRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const count = itemCount(useBag());

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // ---- Adaptive tone: sample on scroll/resize/route/open, one rAF per frame.
  const frame = useRef(0);
  const sample = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const roots = [chromeRef.current].filter(Boolean) as Element[];
      updateTones(roots);
    });
  }, []);

  useEffect(() => {
    sample();
    // Re-sample after route content and media have laid out.
    const t = window.setTimeout(sample, 250);
    return () => window.clearTimeout(t);
  }, [pathname, open, hidden, sample]);

  // ---- Hide on scroll down, return on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) >= SCROLL_DELTA_PX) {
        // Keyboard users keep the header while they are in it.
        const holding = !!chromeRef.current?.querySelector(":focus-visible");
        if (y < HIDE_AFTER_PX || delta < 0) setHidden(false);
        else if (!holding) setHidden(true);
        last = y;
      }
      sample();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sample);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", sample);
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [sample]);

  // Close the Index and show the header on navigation.
  useEffect(() => {
    setOpen(false);
    setHidden(false);
  }, [pathname]);

  // Keep the header visible while the Index is open.
  useEffect(() => {
    if (open) setHidden(false);
  }, [open]);

  // ---- Index: focus, Escape, outside interaction.
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => navRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }));

    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (navRef.current?.contains(t) || toggleRef.current?.contains(t)) return;
      close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close]);

  const onIndexBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (!next) return; // focus went to the page body (e.g. a click) — handled by pointerdown
    if (navRef.current?.contains(next) || toggleRef.current?.contains(next)) return;
    setOpen(false);
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("a"));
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

  return (
    <div
      ref={chromeRef}
      className={styles.chrome}
      data-hidden={hidden || undefined}
      data-open={open || undefined}
      data-site-chrome
      onFocus={() => setHidden(false)}
    >
      <Announcement />

      <header className={styles.bar}>
        <div className={styles.left}>
          <button
            ref={toggleRef}
            type="button"
            className={styles.item}
            aria-expanded={open}
            aria-controls={indexId}
            onClick={() => (open ? close(false) : setOpen(true))}
            data-tone-probe
            data-index-toggle
          >
            Index
          </button>
          <Link
            href="/shop"
            className={styles.item}
            aria-current={pathname === "/shop" ? "page" : undefined}
            data-tone-probe
          >
            Shop
          </Link>
        </div>

        <Link href="/" className={styles.logoLink} aria-label="DONKOR — home" data-tone-probe>
          <Logo className={styles.logo} label="" />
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

      <nav
        ref={navRef}
        id={indexId}
        className={styles.index}
        aria-label="Index"
        data-open={open || undefined}
        onBlur={onIndexBlur}
      >
        <ul role="list" className={styles.list} onKeyDown={onListKeyDown}>
          {indexEntries.map((entry, i) => {
            const current = pathname === entry.href || pathname?.startsWith(`${entry.href}/`);
            return (
              <li key={entry.id} className={styles.entry} style={{ "--i": i } as CSSProperties}>
                <Link
                  href={entry.href}
                  className={`${styles.entryLink} t-display`}
                  aria-current={current ? "page" : undefined}
                  onClick={() => close(false)}
                  tabIndex={open ? undefined : -1}
                  data-tone-probe
                >
                  {entry.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
