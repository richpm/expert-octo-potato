"use client";

/**
 * The Assembly — collection navigation through a continuous lineup of
 * exhibited figures (Creative Brief §09, Technical Brief §08).
 *
 * Permanent direction: independently rotating, realistic miniature human
 * models wearing DONKOR garments. No such models exist yet, so:
 *   · entry 01 shows the approved jacket rotation as a TEMPORARY,
 *     garment-only presentation (clearly tagged);
 *   · entries 02–08 are labelled placeholder figures (static — nothing to
 *     rotate until assets exist).
 *
 * Interaction
 *   Desktop: hover/focus selects → selected figure rises, neighbours step
 *     back and dim; a backdrop slot for real material imagery appears behind
 *     it (labelled placeholder until photography exists). Click opens.
 *   Touch: first tap selects, second tap opens. Swipe moves the lineup.
 *   Keyboard: Tab/Shift+Tab move through figures (focus = selection),
 *     Enter opens.
 *   Pause control stops all rotation (WCAG 2.2.2). Reduced motion: paused
 *     by default; the visitor may start it explicitly.
 */

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Product } from "@/lib/products/types";
import { useMotion } from "@/lib/motion/MotionProvider";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import { HorizontalSequence, SequenceItem } from "@/components/motion/HorizontalSequence";
import { ExhibitMedia } from "@/components/media/ExhibitMedia";
import { Placeholder } from "@/components/placeholder/Placeholder";
import styles from "./AssemblyLineup.module.css";

type Props = {
  products: Product[];
  /** "exhibition" = full /collection experience; "preview" = homepage module. */
  variant?: "exhibition" | "preview";
  label?: string;
};

export function AssemblyLineup({ products, variant = "exhibition", label = "The Assembly — collection lineup" }: Props) {
  const { reducedMotion } = useMotion();
  const coarse = useMediaQuery("(hover: none), (pointer: coarse)");
  const [selected, setSelected] = useState<number | null>(null);
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const statusId = useId();

  // Rotation runs by default unless reduced motion; the visitor's choice wins.
  const rotating = userPlay ?? !reducedMotion;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Selection state captured at pointer-down: on touch, focus (which also
  // selects) fires before click, so `selected` alone cannot tell a first tap
  // from a second one.
  const selectedAtPointerDown = useRef<boolean>(true);
  const onPointerDown = (i: number) => () => {
    selectedAtPointerDown.current = selected === i;
  };
  const onActivate = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Touch: first tap selects, second tap enters. Keyboard Enter always enters.
    if (coarse && !selectedAtPointerDown.current) {
      e.preventDefault();
      setSelected(i);
    }
    selectedAtPointerDown.current = true;
  };

  const current = selected !== null ? products[selected] : null;

  const controls = (
        <div className={styles.controls}>
          <p id={statusId} className={`${styles.status} t-annotation`} aria-live="polite">
            {current
              ? `${String(current.index).padStart(2, "0")} / ${String(products.length).padStart(2, "0")} — ${
                  current.kind === "placeholder" ? `Placeholder · ${current.categoryLabel}` : current.name
                }`
              : `${String(products.length).padStart(2, "0")} figures — ${coarse ? "tap to select, tap again to open" : "hover or focus to select"}`}
          </p>
          <button
            type="button"
            className={styles.pause}
            aria-pressed={!rotating}
            onClick={() => setUserPlay(!rotating)}
          >
            {rotating ? "Pause rotation" : "Play rotation"}
          </button>
        </div>
  );

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${styles[variant]}`}
      data-has-selection={selected !== null || undefined}
      onMouseLeave={() => !coarse && setSelected(null)}
    >
      <HorizontalSequence
        label={label}
        pin={variant === "exhibition"}
        trackClassName={styles.track}
        header={controls}
      >
        {products.map((p, i) => {
          const isSel = selected === i;
          const offset = selected === null ? 0 : Math.sign(i - selected);
          const temporary = p.figure.status === "temporary";
          return (
            <SequenceItem key={p.slug} className={styles.station}>
              <Link
                href={`/product/${p.slug}`}
                className={styles.figureLink}
                data-selected={isSel || undefined}
                data-offset={offset}
                data-figure-kind={p.figure.kind}
                style={{ "--offset": offset } as CSSProperties}
                onMouseEnter={() => !coarse && setSelected(i)}
                onFocus={() => setSelected(i)}
                onPointerDown={onPointerDown(i)}
                onClick={onActivate(i)}
                aria-describedby={statusId}
                data-cursor={p.figure.kind === "video" ? "explore" : "open"}
                data-cursor-label={p.figure.kind === "video" ? "Open" : "Placeholder"}
              >
                {/* Backdrop slot: real material imagery behind the selected figure. */}
                <span className={styles.backdrop} aria-hidden="true">
                  <Placeholder
                    subject="Material imagery"
                    reason="Awaiting material photography"
                    ratio="auto"
                    tone="glacier"
                    className={styles.backdropPanel}
                  />
                </span>

                <span className={styles.figure} data-kind={p.figure.kind}>
                  {p.figure.kind === "placeholder" && variant === "preview" ? (
                    <span className={styles.figureShape} role="img" aria-label={`Placeholder — ${p.figure.subject}`} />
                  ) : p.figure.kind === "placeholder" ? (
                    <Placeholder
                      subject={p.figure.subject}
                      reason={p.figure.note}
                      ratio="auto"
                      surface="media"
                      className={styles.figurePlaceholder}
                    />
                  ) : (
                    <ExhibitMedia
                      media={p.figure}
                      active={rotating && inView}
                      allowWithReducedMotion={userPlay === true}
                      className={styles.figureMedia}
                    />
                  )}
                </span>

                <span className={styles.plinth}>
                  <span className="t-annotation">{String(p.index).padStart(2, "0")}</span>
                  <span className={styles.plinthName}>
                    {p.kind === "placeholder" ? p.categoryLabel : p.name}
                  </span>
                  <span className={`${styles.plinthNote} t-annotation`}>
                    {temporary ? "Temporary · garment only" : "Placeholder figure"}
                  </span>
                </span>
              </Link>
            </SequenceItem>
          );
        })}
      </HorizontalSequence>
    </div>
  );
}
