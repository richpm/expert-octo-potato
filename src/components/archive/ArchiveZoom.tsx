"use client";

/**
 * Archive — interactive photographic canvas (Revision 06 §08; from the
 * Rev 04 §09 photo-library grid).
 *
 * The Archive is laid out as one map (groups → tiles, unchanged order and
 * structure) inside a framed viewport. Visitors move the camera, not the
 * page:
 * - Zoom toward any point: trackpad pinch / Ctrl (⌘) + wheel at the cursor,
 *   double-click (Shift + double-click zooms out), two-finger pinch at the
 *   touch midpoint, the + / − buttons (viewport centre), keys + / −.
 * - Pan in every direction while zoomed: click-and-drag, one-finger drag,
 *   arrow keys. Moving to another photograph keeps the current zoom.
 * - "Overview" (or key 0) returns to the whole Archive.
 * Ordinary page scrolling is never intercepted: a plain wheel scrolls the
 * page, and at overview a one-finger swipe scrolls the page on touch. Page
 * zoom is never disabled globally.
 *
 * The camera is applied straight to the map's transform (no React render per
 * frame); button / key / double-click moves ease in briefly.
 *
 * Revision 09 §01 — restored Photos-style density on /archive itself:
 * square tiles, 2px gutters, 8 / 6 / 5 columns; the canvas is as tall as
 * its photographs (no empty band); optional category filter; a small
 * floating label (verified location, or the provenance of a preview sample)
 * on hover / focus / selection, kept at a constant size while zoomed; the
 * title and details appear only on intentional selection, beneath the
 * canvas; double-tap zooms on touch screens.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { archiveCategoryLabel, groupArchive, type ArchiveCategory, type ArchiveEntry } from "@/content/archive";
import { useMotion } from "@/lib/motion/MotionProvider";
import styles from "./ArchiveZoom.module.css";

const MAX_ZOOM = 8; // relative to the overview
const STEP = 1.6;
const DRAG_SLOP = 4;

type Cam = { x: number; y: number; s: number };

export function ArchiveZoom({ entries }: { entries: ArchiveEntry[] }) {
  const [category, setCategory] = useState<ArchiveCategory | "all">("all");
  const categories = (Object.keys(archiveCategoryLabel) as ArchiveCategory[]).filter((c) => entries.some((e) => e.category === c));
  const shownEntries = category === "all" ? entries : entries.filter((e) => e.category === category);
  const groups = groupArchive(shownEntries);
  const sparse = entries.length <= 3;
  const hasSample = entries.some((e) => e.sample);
  const { reducedMotion } = useMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const cam = useRef<Cam>({ x: 0, y: 0, s: 1 });
  const fit = useRef(1); // overview scale
  const tween = useRef<gsap.core.Tween | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const zoomedRef = useRef(false);

  /* ---------- camera ---------- */
  const clamp = useCallback((c: Cam): Cam => {
    const view = viewRef.current;
    const map = mapRef.current;
    if (!view || !map) return c;
    const vw = view.clientWidth;
    const vh = view.clientHeight;
    const s = Math.max(fit.current, Math.min(fit.current * MAX_ZOOM, c.s));
    const mw = map.offsetWidth * s;
    const mh = map.offsetHeight * s;
    // Rev 08: the empty margin the overview leaves around a small map stays
    // available while zoomed, so a zoom near the map's edge stays anchored on
    // the cursor instead of jumping to the edge.
    const padX = Math.max(0, (vw - map.offsetWidth * fit.current) / 2);
    const padY = Math.max(0, (vh - map.offsetHeight * fit.current) / 2);
    // At the overview scale both bounds meet at the centred position.
    const x = Math.min(Math.max(padX, (vw - mw) / 2), Math.max(Math.min(vw - mw - padX, (vw - mw) / 2), c.x));
    const y = Math.min(Math.max(padY, (vh - mh) / 2), Math.max(Math.min(vh - mh - padY, (vh - mh) / 2), c.y));
    return { x, y, s };
  }, []);

  const apply = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const { x, y, s } = cam.current;
    map.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    // Labels on the map keep a constant on-screen size at any zoom.
    map.style.setProperty("--inv", String(1 / s));
    const rel = s / fit.current;
    const pct = `${Math.round(rel * 100)}%`;
    if (readoutRef.current && readoutRef.current.textContent !== pct) readoutRef.current.textContent = pct;
    map.dataset.zoom = rel.toFixed(2);
    const z = rel > 1.01;
    if (z !== zoomedRef.current) {
      zoomedRef.current = z;
      setZoomed(z);
    }
  }, []);

  const set = useCallback(
    (next: Cam, animate = false) => {
      tween.current?.kill();
      const target = clamp(next);
      if (!animate || reducedMotion) {
        cam.current = target;
        apply();
        return;
      }
      const from = { ...cam.current };
      const p = { t: 0 };
      tween.current = gsap.to(p, {
        t: 1,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: () => {
          // Interpolate in log-scale so the zoom feels uniform.
          const s = from.s * Math.pow(target.s / from.s, p.t);
          cam.current = { x: from.x + (target.x - from.x) * p.t, y: from.y + (target.y - from.y) * p.t, s };
          apply();
        },
      });
    },
    [apply, clamp, reducedMotion],
  );

  /** Zoom by `factor` keeping the map point under (px, py) — viewport coords — fixed. */
  const zoomAt = useCallback(
    (factor: number, px: number, py: number, animate = false) => {
      const c = tween.current?.isActive() ? clamp(cam.current) : cam.current;
      const s = Math.max(fit.current, Math.min(fit.current * MAX_ZOOM, c.s * factor));
      const k = s / c.s;
      set({ s, x: px - (px - c.x) * k, y: py - (py - c.y) * k }, animate);
    },
    [clamp, set],
  );

  const centre = () => {
    const v = viewRef.current!;
    return [v.clientWidth / 2, v.clientHeight / 2] as const;
  };

  const overview = useCallback(
    (animate = true) => {
      const view = viewRef.current;
      const map = mapRef.current;
      if (!view || !map) return;
      fit.current = Math.min(1, view.clientHeight / map.offsetHeight, view.clientWidth / map.offsetWidth);
      set({ s: fit.current, x: 0, y: 0 }, animate);
    },
    [set],
  );

  // Fit on mount and when the viewport changes size; keep the zoom level.
  useEffect(() => {
    const view = viewRef.current;
    const map = mapRef.current;
    if (!view || !map) return;
    let first = true;
    const ro = new ResizeObserver(() => {
      // The canvas is only as tall as its photographs (capped by the screen).
      view.style.setProperty("--map-h", `${Math.ceil(map.offsetHeight)}px`);
      const rel = cam.current.s / fit.current;
      fit.current = Math.min(1, view.clientHeight / map.offsetHeight, view.clientWidth / map.offsetWidth);
      if (first) {
        first = false;
        overview(false);
      } else set({ ...cam.current, s: fit.current * rel });
    });
    ro.observe(view);
    ro.observe(map);
    return () => ro.disconnect();
  }, [overview, set]);

  // A new filter is a new map: return to its overview.
  useEffect(() => {
    setSelected(null);
    const id = requestAnimationFrame(() => overview(false));
    return () => cancelAnimationFrame(id);
  }, [category, overview]);

  /* ---------- wheel: pinch / Ctrl + wheel zooms; plain wheel scrolls the page ---------- */
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return; // page scroll stays native
      e.preventDefault();
      const r = view.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    };
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => view.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  /* ---------- pointers: drag to pan, two-finger pinch ---------- */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; d: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const mid = () => {
    const ps = [...pointers.current.values()];
    const x = ps.reduce((a, p) => a + p.x, 0) / ps.length;
    const y = ps.reduce((a, p) => a + p.y, 0) / ps.length;
    const d = ps.length > 1 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0;
    return { x, y, d };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    downAt.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    // At overview, a single touch belongs to the page (vertical scroll).
    if (e.pointerType === "touch" && !zoomedRef.current && pointers.current.size === 0) {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      gesture.current = null;
      return;
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    tween.current?.kill();
    const m = mid();
    gesture.current = { x: m.x, y: m.y, d: m.d, moved: false };
    suppressClick.current = false;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && !gesture.current) {
      const m0 = mid();
      gesture.current = { x: m0.x, y: m0.y, d: m0.d, moved: true };
    }
    const g = gesture.current;
    if (!g) return;
    const m = mid();
    const dx = m.x - g.x;
    const dy = m.y - g.y;
    if (!g.moved && Math.hypot(dx, dy) < DRAG_SLOP && pointers.current.size < 2) return;
    if (!g.moved) {
      g.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    suppressClick.current = true;
    const r = viewRef.current!.getBoundingClientRect();
    const c = cam.current;
    let next: Cam = { ...c, x: c.x + dx, y: c.y + dy };
    if (pointers.current.size === 2 && g.d > 0 && m.d > 0) {
      const s = Math.max(fit.current, Math.min(fit.current * MAX_ZOOM, c.s * (m.d / g.d)));
      const k = s / c.s;
      const px = m.x - r.left;
      const py = m.y - r.top;
      next = { s, x: px - (px - next.x) * k, y: py - (py - next.y) * k };
    }
    cam.current = clamp(next);
    apply();
    g.x = m.x;
    g.y = m.y;
    g.d = m.d;
  };

  // Double-tap (touch): zoom in at the tap; at full zoom, back to the overview.
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const downAt = useRef<{ x: number; y: number; t: number } | null>(null);
  const onPointerEnd = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" && e.type === "pointerup" && pointers.current.size === 1 && !suppressClick.current) {
      const now = performance.now();
      const d = downAt.current;
      const tap = d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && now - d.t < 300;
      const prev = lastTap.current;
      if (tap && prev && now - prev.t < 320 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 30) {
        lastTap.current = null;
        const r = viewRef.current!.getBoundingClientRect();
        if (cam.current.s >= fit.current * MAX_ZOOM * 0.98) overview();
        else zoomAt(2, e.clientX - r.left, e.clientY - r.top, true);
        suppressClick.current = true;
      } else if (tap) lastTap.current = { t: now, x: e.clientX, y: e.clientY };
    }
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) gesture.current = null;
    else {
      const m = mid();
      gesture.current = { x: m.x, y: m.y, d: m.d, moved: true };
    }
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const r = viewRef.current!.getBoundingClientRect();
    zoomAt(e.shiftKey ? 1 / 2 : 2, e.clientX - r.left, e.clientY - r.top, true);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const [cx, cy] = centre();
    const pan = 80;
    const c = cam.current;
    switch (e.key) {
      case "+":
      case "=":
        zoomAt(STEP, cx, cy, true);
        break;
      case "-":
      case "_":
        zoomAt(1 / STEP, cx, cy, true);
        break;
      case "0":
        overview();
        break;
      case "ArrowLeft":
        if (!zoomedRef.current) return;
        set({ ...c, x: c.x + pan }, true);
        break;
      case "ArrowRight":
        if (!zoomedRef.current) return;
        set({ ...c, x: c.x - pan }, true);
        break;
      case "ArrowUp":
        if (!zoomedRef.current) return;
        set({ ...c, y: c.y + pan }, true);
        break;
      case "ArrowDown":
        if (!zoomedRef.current) return;
        set({ ...c, y: c.y - pan }, true);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const toggleTag = (id: string) => {
    if (suppressClick.current) return;
    setSelected((s) => (s === id ? null : id));
  };

  return (
    <div className={styles.archive}>
      {hasSample ? (
        <p className={styles.sampleNote} data-archive-sample-note>
          Private preview — sample from approved campaign and product material, not archival history
        </p>
      ) : null}
      <div className={styles.bar}>
      {categories.length > 1 ? (
        <div className={styles.filters} role="group" aria-label="Filter the Archive">
          {(["all", ...categories] as const).map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} data-archive-filter={c}>
              {c === "all" ? "All" : archiveCategoryLabel[c]}
              <span className={styles.count}>{c === "all" ? entries.length : entries.filter((e) => e.category === c).length}</span>
            </button>
          ))}
        </div>
      ) : (
        <span />
      )}
      <div className={styles.controls} role="group" aria-label="Archive zoom">
        <button type="button" onClick={() => zoomAt(STEP, ...centre(), true)} aria-label="Zoom in" data-zoom-in>
          +
        </button>
        <button type="button" onClick={() => zoomAt(1 / STEP, ...centre(), true)} disabled={!zoomed} aria-label="Zoom out" data-zoom-out>
          −
        </button>
        <button type="button" className={styles.overview} onClick={() => overview()} disabled={!zoomed} data-zoom-overview>
          Overview
        </button>
        <span ref={readoutRef} className={styles.hint} aria-hidden="true" data-zoom-readout>
          100%
        </span>
      </div>
      </div>


      <div
        ref={viewRef}
        className={styles.viewport}
        tabIndex={0}
        role="region"
        aria-label="Archive canvas — + and − zoom, arrow keys move, 0 returns to the overview"
        aria-describedby="archive-help"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={onDoubleClick}
        data-archive-canvas
        data-zoomed={zoomed || undefined}
      >
        <div ref={mapRef} className={styles.map} data-archive-grid data-archive-map>
          {groups.map((g, gi) => (
            <section key={g.key} className={styles.group} aria-label={g.label}>
              <h2 className={styles.groupLabel}>{g.label}</h2>
              <ul
                role="list"
                className={styles.tiles}
                // Rev 07 §10: with only a few supplied photographs, show them at a
                // readable size rather than as specks in an empty grid.
                data-sparse={sparse ? "" : undefined}
                style={{ "--n": g.entries.length } as CSSProperties}
              >
                {g.entries.map((e, ei) => (
                  <li
                    key={e.id}
                    className={styles.tile}
                    data-archive-tile={e.id}
                    data-kind={e.kind}
                    data-selected={selected === e.id || undefined}
                    data-sample={e.sample || undefined}
                    data-fit={e.fit ?? "cover"}
                    // Floating label (Rev 05 §11, Rev 09 §01): hover, keyboard focus or
                    // tap — verified location, else the sample's provenance. Details on selection.
                    tabIndex={0}
                    aria-describedby={label(e) ? `loc-${e.id}` : undefined}
                    onClick={() => toggleTag(e.id)}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        setSelected((s) => (s === e.id ? null : e.id));
                      }
                    }}
                  >
                    {label(e) ? (
                      <span
                        id={`loc-${e.id}`}
                        className={styles.locationTag}
                        // Verified locations only carry data-location-tag; sample provenance is a separate label.
                        data-location-tag={e.location ? "" : undefined}
                        data-archive-label={e.location ? undefined : ""}
                      >
                        {label(e)}
                      </span>
                    ) : null}
                    {e.kind === "photo" && e.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={e.src}
                        srcSet={e.srcSet}
                        // Sharp when zoomed: request a generous size.
                        // Sparse archive at overview: a light file first (LCP on phones);
                        // once zoomed, the larger file is requested for sharp detail.
                        sizes={zoomed ? "(max-width: 767px) 100vw, 50vw" : sparse ? "(max-width: 767px) 40vw, 24rem" : "(max-width: 767px) 22vw, 14vw"}
                        alt={e.alt}
                        width={e.width}
                        height={e.height}
                        // The first photograph is the page's largest element (LCP).
                        loading={gi === 0 && ei === 0 ? "eager" : "lazy"}
                        fetchPriority={gi === 0 && ei === 0 ? "high" : undefined}
                        decoding="async"
                        draggable={false}
                      />
                    ) : (
                      <span className={styles.placeholder} role="img" aria-label={e.alt}>
                        <span>Placeholder</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <p className={styles.help} id="archive-help">
        <span className={styles.fine}>Ctrl + scroll or double-click to zoom at the pointer · drag to move</span>
        <span className={styles.touch}>Pinch to zoom · drag to move</span>
      </p>
      <Details entry={entries.find((e) => e.id === selected) ?? null} onClose={() => setSelected(null)} />
    </div>
  );
}

/** Small floating label: verified location only; for a preview sample, its provenance. */
function label(e: ArchiveEntry): string | null {
  if (e.location) return e.location;
  if (e.sample) return `Sample · ${e.source ?? "approved material"}`;
  return e.source ?? null;
}

/** Title and details — only after an intentional selection (click / Enter / tap). */
function Details({ entry, onClose }: { entry: ArchiveEntry | null; onClose: () => void }) {
  return (
    <div className={styles.details} aria-live="polite" data-archive-details={entry ? entry.id : undefined}>
      {entry ? (
        <>
          <p className={styles.detailsTitle}>{entry.alt}</p>
          <dl className={styles.detailsList}>
            <div>
              <dt>Source</dt>
              <dd>{entry.source ?? "To be confirmed"}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{entry.date ?? "Not verified"}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{entry.location ?? "Not verified"}</dd>
            </div>
            {entry.sample ? (
              <div>
                <dt>Status</dt>
                <dd>Private-preview sample — not archival history</dd>
              </div>
            ) : null}
          </dl>
          <button type="button" className={styles.detailsClose} onClick={onClose}>
            Close
          </button>
        </>
      ) : null}
    </div>
  );
}
