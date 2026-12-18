"use client";

/**
 * Page transition (Rev 02 §13 "transitional motion").
 *
 * On client-side navigation a Phantom Black panel (Rev 05 §03: Glacier
 * removed) lifts away from the new page — weighted, no bounce. It is
 * NOT shown on the first load (nothing to transition from), never blocks
 * input (pointer-events: none) and only animates transform, so it adds no
 * layout shift and does not hide content from LCP measurement. Reduced
 * motion: no panel.
 */
import { useEffect, useState, type ReactNode } from "react";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./template.module.css";

let firstLoad = true;

export default function Template({ children }: { children: ReactNode }) {
  const { reducedMotion } = useMotion();
  const [transition] = useState(() => !firstLoad);

  useEffect(() => {
    firstLoad = false;
  }, []);

  return (
    <>
      {transition && !reducedMotion && <div className={styles.curtain} aria-hidden="true" data-page-transition />}
      {children}
    </>
  );
}
