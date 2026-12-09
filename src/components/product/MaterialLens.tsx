"use client";

/**
 * Material Lens (Technical Brief §12) — reusable magnifier.
 *
 * Built for actual high-resolution material photography. None is supplied
 * yet, so each detail slot shows a CALIBRATION TARGET: a neutral grid and
 * ruler that demonstrates the magnification only. It is deliberately not a
 * textile and must never be read as one (no generated grain or stitching).
 *
 * Input: fine pointer — lens follows the cursor. Touch — drag the lens.
 * Keyboard — the specimen is focusable; arrow keys move the lens
 * (Shift = larger steps); zoom buttons; detail tabs switch the specimen.
 */

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./MaterialLens.module.css";

export type LensDetail = {
  id: string;
  label: string;
  /** Real photograph when available. */
  src?: string;
  /** What the photograph will show (placeholder copy). */
  awaiting: string;
};

type Props = { details: LensDetail[]; title?: string };

const ZOOMS = [2, 3, 4];

export function MaterialLens({ details, title = "Material Lens" }: Props) {
  const [active, setActive] = useState(0);
  const [zoomIdx, setZoomIdx] = useState(1);
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const [engaged, setEngaged] = useState(false);
  const specRef = useRef<HTMLDivElement>(null);
  const tabsId = useId();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const zoom = ZOOMS[zoomIdx];

  useEffect(() => {
    const el = specRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const detail = details[active];

  const moveTo = useCallback((clientX: number, clientY: number) => {
    const r = specRef.current?.getBoundingClientRect();
    if (!r) return;
    setPos({
      x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)),
    });
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.shiftKey ? 0.1 : 0.03;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-d, 0],
      ArrowRight: [d, 0],
      ArrowUp: [0, -d],
      ArrowDown: [0, d],
    };
    if (map[e.key]) {
      e.preventDefault();
      setEngaged(true);
      setPos((p) => ({
        x: Math.min(1, Math.max(0, p.x + map[e.key][0])),
        y: Math.min(1, Math.max(0, p.y + map[e.key][1])),
      }));
    } else if (e.key === "+" || e.key === "=") setZoomIdx((z) => Math.min(ZOOMS.length - 1, z + 1));
    else if (e.key === "-") setZoomIdx((z) => Math.max(0, z - 1));
    else if (e.key === "Escape") setEngaged(false);
  };

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % details.length;
    if (e.key === "ArrowLeft") next = (i - 1 + details.length) % details.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = details.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setActive(next);
      document.getElementById(`${tabsId}-tab-${next}`)?.focus();
    }
  };

  const specimen = (magnified: boolean) => (
    <div className={styles.specimenInner} aria-hidden={magnified || undefined}>
      {detail.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={detail.src} alt="" className={styles.photo} />
      ) : (
        <div className={styles.target}>
          <span className={styles.targetLabel}>
            <span className="t-annotation">Placeholder · calibration target</span>
            <span className={styles.targetSubject}>{detail.label}</span>
            <span className="t-annotation">{detail.awaiting}</span>
          </span>
          <span className={styles.ruler} />
        </div>
      )}
    </div>
  );

  return (
    <div className={styles.lens} data-material-lens>
      <div className={styles.head}>
        <p className="t-annotation">{title}</p>
        <div role="tablist" aria-label="Material details" className={styles.tabs}>
          {details.map((d, i) => (
            <button
              key={d.id}
              id={`${tabsId}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${tabsId}-panel`}
              tabIndex={i === active ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-tab-${active}`}>
        <div
          ref={specRef}
          className={styles.specimen}
          tabIndex={0}
          role="group"
          aria-roledescription="magnifier"
          aria-label={`${detail.label} — ${detail.src ? "material photograph" : "placeholder calibration target, no photograph supplied"}. Arrow keys move the lens; plus and minus change zoom.`}
          data-surface="media"
          data-cursor="inspect"
          data-cursor-label="Inspect"
          data-engaged={engaged ? "true" : "false"}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") {
              setEngaged(true);
              moveTo(e.clientX, e.clientY);
            }
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.buttons) moveTo(e.clientX, e.clientY);
          }}
          onPointerLeave={(e) => e.pointerType === "mouse" && setEngaged(false)}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setEngaged(true);
              moveTo(e.clientX, e.clientY);
            }
          }}
          onFocus={() => setEngaged(true)}
          onBlur={() => setEngaged(false)}
          onKeyDown={onKey}
        >
          {specimen(false)}
          <div
            className={styles.loupe}
            aria-hidden="true"
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
          >
            <div
              className={styles.loupeContent}
              style={{
                width: size.w,
                height: size.h,
                transform: `translate(${-pos.x * size.w * zoom}px, ${-pos.y * size.h * zoom}px) scale(${zoom})`,
              }}
            >
              {specimen(true)}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.zoom} role="group" aria-label="Zoom">
        <button type="button" onClick={() => setZoomIdx((z) => Math.max(0, z - 1))} disabled={zoomIdx === 0} aria-label="Zoom out">
          −
        </button>
        <output aria-live="polite" className="t-annotation">
          {zoom}×
        </output>
        <button
          type="button"
          onClick={() => setZoomIdx((z) => Math.min(ZOOMS.length - 1, z + 1))}
          disabled={zoomIdx === ZOOMS.length - 1}
          aria-label="Zoom in"
        >
          +
        </button>
        <span className={`${styles.hint} t-annotation`}>Hover, drag or focus and use arrow keys</span>
      </div>
    </div>
  );
}
