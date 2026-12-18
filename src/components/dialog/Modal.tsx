"use client";

/**
 * Accessible modal built on the native <dialog> element:
 * showModal() gives a focus trap, Escape-to-close and an inert background.
 * We add: page-scroll lock (Lenis), focus return to the opener, a visible
 * close control, and `variant="side"` for the sliding panel (bag).
 */

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./Modal.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Heading content (plain text for most dialogs). */
  title: ReactNode;
  children: ReactNode;
  variant?: "centre" | "side";
  /** Surface of the dialog body: Chalk, or the dark translucent drawer (Rev 05 §13). */
  surface?: "chalk" | "dark";
  footer?: ReactNode;
  className?: string;
  /** Label of the visible close control. */
  closeLabel?: string;
};

export function Modal({ open, onClose, title, children, variant = "centre", surface = "chalk", footer, className, closeLabel = "Close" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const { lockScroll } = useMotion();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      d.showModal();
      // Next frame, so the transition starts from the closed position.
      requestAnimationFrame(() => requestAnimationFrame(() => (d.dataset.state = "open")));
      lockScroll(true);
    } else if (!open && d.open) {
      d.dataset.state = "closing";
      const finish = () => {
        d.close();
        delete d.dataset.state;
        lockScroll(false);
        opener.current?.focus?.();
      };
      const dur = parseFloat(getComputedStyle(d).transitionDuration || "0") * 1000;
      if (dur > 0) window.setTimeout(finish, dur);
      else finish();
    }
  }, [open, lockScroll]);

  // Unmount safety.
  useEffect(() => () => lockScroll(false), [lockScroll]);

  return (
    <dialog
      ref={ref}
      className={[styles.dialog, styles[variant], styles[surface], className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
      data-surface={surface === "dark" ? "black" : surface}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog box itself, outside .inner) closes.
        if (e.target === ref.current) onClose();
      }}
    >
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} data-dialog-close>
            {closeLabel}
          </button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.foot}>{footer}</footer>}
      </div>
    </dialog>
  );
}
