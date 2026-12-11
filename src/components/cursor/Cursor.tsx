"use client";

/**
 * Reactive cursor (desktop, fine pointer only) — Technical Brief §06.
 *
 * Surface rule (Decision D-004, founder-approved):
 *   data-surface="chalk" | "black" (or no surface) → inverting cursor
 *   data-surface="glacier"                          → solid Black (no invert)
 *   data-surface="blue"                             → solid Chalk  (no invert)
 *   data-surface="media"                            → outline + label, never
 *                                                     inverts product imagery
 * Inverting over DONKOR Blue / Glacier would introduce off-palette colours (#0066ED inverts to #FF9912),
 * and inverting over product media would visibly recolour the garment.
 *
 * Contextual states: set data-cursor on any element.
 *   explore | rotate | inspect | drag | open | close
 * Optional data-cursor-label overrides the label text.
 *
 * Never active on touch devices, in forced-colours mode, or over text entry
 * (inputs, textareas, selects, contenteditable, [data-native-cursor]).
 * The element is pointer-events:none and aria-hidden, so it can never
 * intercept clicks, selection or assistive technology.
 */

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { cursor as cursorTokens } from "@/lib/tokens";
import { useMediaQuery, useReducedMotion } from "@/lib/motion/useReducedMotion";
import styles from "./Cursor.module.css";

export type CursorState = "default" | "interactive" | "explore" | "rotate" | "inspect" | "drag" | "open" | "close";
type Surface = "invert" | "glacier" | "blue" | "media";

const LABELS: Record<string, string> = {
  explore: "Explore",
  rotate: "Rotate",
  inspect: "Inspect",
  drag: "Drag",
  open: "Open",
  close: "Close",
};

const NATIVE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [data-native-cursor], iframe';
const INTERACTIVE_SELECTOR = 'a[href], button:not([disabled]), [role="button"], summary, label[for]';

function resolveSurface(el: Element | null): Surface {
  const s = el?.closest<HTMLElement>("[data-surface]")?.dataset.surface;
  if (s === "glacier" || s === "blue" || s === "media") return s;
  if (s === "media-dark") return "media"; // never invert imagery, light or dark
  return "invert";
}

export function Cursor() {
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const forcedColors = useMediaQuery("(forced-colors: active)");
  const reducedMotion = useReducedMotion();
  const enabled = fine && !forcedColors;

  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CursorState>("default");
  const [label, setLabel] = useState("");
  const [surface, setSurface] = useState<Surface>("invert");
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!enabled) {
      html.classList.remove("has-custom-cursor");
      return;
    }
    html.classList.add("has-custom-cursor");

    const root = rootRef.current!;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    const follow = reducedMotion ? 1 : cursorTokens.follow;
    let overNative = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!overNative) setVisible(true);
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = e.target as Element | null;
      if (!el || !(el instanceof Element)) return;

      overNative = el.closest(NATIVE_SELECTOR) !== null;
      if (overNative) {
        setVisible(false);
        return;
      }
      setVisible(true);
      setSurface(resolveSurface(el));

      const ctx = el.closest<HTMLElement>("[data-cursor]");
      const ctxState = ctx?.dataset.cursor as CursorState | undefined;
      if (ctxState && ctxState in LABELS) {
        setState(ctxState);
        setLabel(ctx?.dataset.cursorLabel ?? LABELS[ctxState]);
      } else if (el.closest(INTERACTIVE_SELECTOR)) {
        setState("interactive");
        setLabel("");
      } else {
        setState("default");
        setLabel("");
      }
    };

    const onLeaveWindow = (e: PointerEvent) => {
      if (!e.relatedTarget) setVisible(false);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onBlur = () => setVisible(false);

    const tick = () => {
      pos.x += (target.x - pos.x) * follow;
      pos.y += (target.y - pos.y) * follow;
      root.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeaveWindow, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", onBlur);
    gsap.ticker.add(tick);

    return () => {
      html.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onBlur);
      gsap.ticker.remove(tick);
    };
  }, [enabled, reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      className={styles.cursor}
      data-state={state}
      data-surface={surface}
      data-visible={visible}
      data-pressed={pressed}
      data-labelled={label ? "true" : "false"}
      aria-hidden="true"
    >
      <span className={styles.shape} />
      {label ? <span className={`${styles.label} t-annotation`}>{label}</span> : null}
    </div>
  );
}
