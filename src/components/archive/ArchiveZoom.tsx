"use client";

/**
 * Archive — dense continuous-zoom grid (Rev 04 §09), in the manner of a
 * photo library: years → months/collections → pieces.
 *
 * Density levels change the column count. Input:
 * - Zoom in / out buttons (discoverable, always visible);
 * - keyboard: + / − (or = / -) while the grid has focus;
 * - trackpad pinch (wheel + ctrlKey) and two-finger touch pinch on the grid.
 * Ordinary scrolling is never intercepted (no scroll trap) and page zoom is
 * never disabled globally — only pinches that start on the grid are used.
 * The tile nearest the viewport centre keeps its on-screen position when
 * the density changes. No captions under tiles.
 */
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { ArchiveGroup } from "@/content/archive";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./ArchiveZoom.module.css";

const LEVELS = [2, 3, 4, 6, 8, 12];
const DEFAULT = 3; // index → 6 columns

export function ArchiveZoom({ groups }: { groups: ArchiveGroup[] }) {
  const [level, setLevel] = useState(DEFAULT);
  const [selected, setSelected] = useState<string | null>(null);
  const { scrollTo } = useMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ id: string; top: number } | null>(null);
  const pinch = useRef<{ d: number; level: number } | null>(null);
  const wheelAcc = useRef(0);

  const zoomTo = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, next));
    setLevel((cur) => {
      if (clamped === cur) return cur;
      // Remember the tile nearest the viewport centre.
      const mid = window.innerHeight / 2;
      let best: { id: string; top: number; dist: number } | null = null;
      gridRef.current?.querySelectorAll<HTMLElement>("[data-archive-tile]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - mid);
        if (!best || dist < best.dist) best = { id: el.dataset.archiveTile!, top: r.top, dist };
      });
      anchor.current = best ? { id: (best as { id: string }).id, top: (best as { top: number }).top } : null;
      return clamped;
    });
  }, []);

  // Restore the anchor's position after the new layout.
  useLayoutEffect(() => {
    const a = anchor.current;
    if (!a) return;
    anchor.current = null;
    const el = gridRef.current?.querySelector<HTMLElement>(`[data-archive-tile="${a.id}"]`);
    if (!el) return;
    const delta = el.getBoundingClientRect().top - a.top;
    // Through the motion layer so smooth scrolling (Lenis) agrees.
    if (Math.abs(delta) > 1) scrollTo(window.scrollY + delta, { immediate: true });
  }, [level, scrollTo]);

  // Trackpad pinch arrives as wheel + ctrlKey; plain wheel scrolls normally.
  useLayoutEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      wheelAcc.current += e.deltaY;
      if (Math.abs(wheelAcc.current) > 40) {
        setLevelBy(wheelAcc.current > 0 ? 1 : -1);
        wheelAcc.current = 0;
      }
    };
    const setLevelBy = (dir: number) => zoomTo(LEVELS.indexOf(LEVELS[levelRef.current]) + dir);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomTo]);

  const levelRef = useRef(level);
  levelRef.current = level;

  // Two-finger touch pinch on the grid.
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const dist = () => {
    const [a, b] = [...touches.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 2) pinch.current = { d: dist(), level: levelRef.current };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!touches.current.has(e.pointerId)) return;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = pinch.current;
    if (!p || touches.current.size !== 2) return;
    const ratio = dist() / p.d;
    // Spread fingers → fewer columns (zoom in); pinch → more columns.
    const steps = Math.round(Math.log(ratio) / Math.log(1.35));
    zoomTo(p.level - steps);
  };
  const onPointerEnd = (e: React.PointerEvent) => {
    touches.current.delete(e.pointerId);
    if (touches.current.size < 2) pinch.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomTo(level - 1);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoomTo(level + 1);
    }
  };

  const cols = LEVELS[level];

  return (
    <div className={styles.archive}>
      <div className={styles.controls} role="group" aria-label="Archive zoom">
        <button type="button" onClick={() => zoomTo(level - 1)} disabled={level === 0} aria-label="Zoom in" data-zoom-in>
          +
        </button>
        <button type="button" onClick={() => zoomTo(level + 1)} disabled={level === LEVELS.length - 1} aria-label="Zoom out" data-zoom-out>
          −
        </button>
        <span className={styles.hint} aria-live="polite" data-zoom-level={cols}>
          {cols} per row
        </span>
      </div>

      <div
        ref={gridRef}
        className={styles.grid}
        style={{ "--cols": cols } as CSSProperties}
        tabIndex={0}
        role="region"
        aria-label="Archive — press + or − to change density"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        data-archive-grid
        data-cols={cols}
      >
        {groups.map((g) => (
          <section key={g.key} className={styles.group} aria-label={g.label}>
            <h2 className={styles.groupLabel}>{g.label}</h2>
            <ul role="list" className={styles.tiles}>
              {g.entries.map((e) => (
                <li
                  key={e.id}
                  className={styles.tile}
                  data-archive-tile={e.id}
                  data-kind={e.kind}
                  data-selected={selected === e.id || undefined}
                  // Location tag (Rev 05 §11): hover, keyboard focus or tap — verified data only.
                  tabIndex={e.location ? 0 : undefined}
                  aria-describedby={e.location ? `loc-${e.id}` : undefined}
                  onClick={e.location ? () => setSelected((s) => (s === e.id ? null : e.id)) : undefined}
                  onKeyDown={
                    e.location
                      ? (ev) => {
                          if (ev.key === "Enter" || ev.key === " ") {
                            ev.preventDefault();
                            setSelected((s) => (s === e.id ? null : e.id));
                          }
                        }
                      : undefined
                  }
                >
                  {e.location ? (
                    <span id={`loc-${e.id}`} className={styles.locationTag} data-location-tag>
                      {e.location}
                    </span>
                  ) : null}
                  {e.kind === "photo" && e.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={e.src}
                      srcSet={e.srcSet}
                      sizes={`${Math.ceil(100 / cols)}vw`}
                      alt={e.alt}
                      width={e.width}
                      height={e.height}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className={styles.placeholder} role="img" aria-label={e.alt}>
                      {cols <= 6 ? <span>Placeholder</span> : null}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
