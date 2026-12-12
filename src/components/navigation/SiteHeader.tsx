"use client";

/**
 * Top chrome — announcement strip, transparent header bar and Index
 * (Creative Revision 02 §08–§10, D-058).
 *
 * Header (Revision 03 §01): pinned — visible throughout scrolling — and
 * compact. Left Index · Shop, centre the continuously rotating logo, right
 * Bag (n). No solid background: each item samples the surface beneath it,
 * sets its own foreground tone and a tight knockout in that surface colour
 * so page content passing underneath never collides with the labels
 * (src/lib/surface/tone.ts).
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

export function SiteHeader() {
  const [open, setOpen] = useState(false);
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
  }, [pathname, open, sample]);

  // ---- Re-sample tones as the page moves under the pinned header.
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

  // Close the Index on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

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
      data-open={open || undefined}
      data-site-chrome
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
          {/* Two faces so the turntable variant reads correctly from behind. */}
          <span className={styles.spinner} data-logo-spinner>
            <Logo className={styles.logo} label="" />
            <Logo className={`${styles.logo} ${styles.logoBack}`} label="" />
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
