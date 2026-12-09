"use client";

/**
 * Floating confirmation after Add to Bag. A polite status message — focus
 * stays where the visitor is. Dismisses after 6 s (paused while hovered or
 * focused); "View bag" opens the panel.
 */

import { useEffect, useRef, useState } from "react";
import { bagUi, useBagUi } from "@/lib/bag/store";
import styles from "./BagToast.module.css";

const DURATION = 6000;

export function BagToast() {
  const { toast } = useBagUi();
  const [hold, setHold] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!toast || hold) return;
    timer.current = window.setTimeout(bagUi.dismissToast, DURATION);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [toast, hold]);

  return (
    <div className={styles.region} role="status" aria-live="polite" data-bag-toast-region>
      {toast && (
        <div
          key={toast.key}
          className={styles.toast}
          data-surface="chalk"
          data-bag-toast
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
        >
          <p className={styles.title}>Added to bag</p>
          <p className={styles.detail}>
            {toast.line.name} · Size {toast.line.size}
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.view} onClick={bagUi.open}>
              View bag
            </button>
            <button type="button" className={styles.dismiss} onClick={bagUi.dismissToast}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
