/**
 * Adaptive foreground contrast (Rev 02 §08, §10).
 *
 * Fixed chrome (header items, Index entries) samples the page region
 * directly beneath it and reads that region's `data-surface`:
 *
 *   chalk | glacier | media  → "dark"   (Phantom Black foreground)
 *   black | media-dark       → "light"  (Chalk foreground)
 *   blue                     → "assist" (Phantom Black on a Chalk chip —
 *                                        small text is never set on Blue)
 *
 * `media` is light product imagery (e.g. the jacket environment);
 * mark dark footage with `data-surface="media-dark"`.
 * The surface itself is written to `data-under`, so an element can use a
 * knockout in the colour of what is behind it (Index entries over text).
 * The tone is written to `data-tone` directly (no React re-render), so it
 * can run on every scroll frame without affecting INP.
 */

export type Tone = "dark" | "light" | "assist";

export function toneForSurface(surface: string | undefined): Tone {
  switch (surface) {
    case "black":
    case "media-dark":
      return "light";
    case "blue":
      return "assist";
    default:
      return "dark";
  }
}

/** Surface under the centre of `el`, ignoring anything inside `ignore`. */
export function surfaceBeneath(el: Element, ignore: Element[]): string | undefined {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return undefined;
  const x = Math.min(window.innerWidth - 1, Math.max(0, r.left + r.width / 2));
  const y = Math.min(window.innerHeight - 1, Math.max(0, r.top + r.height / 2));
  for (const hit of document.elementsFromPoint(x, y)) {
    if (ignore.some((i) => i.contains(hit))) continue;
    const s = hit.closest<HTMLElement>("[data-surface]")?.dataset.surface;
    if (s) return s;
  }
  return undefined;
}

/** Sample and write `data-tone` on every `[data-tone-probe]` inside `roots`. */
export function updateTones(roots: Element[]) {
  for (const root of roots) {
    root.querySelectorAll<HTMLElement>("[data-tone-probe]").forEach((probe) => {
      const surface = surfaceBeneath(probe, roots) ?? "chalk";
      const tone = toneForSurface(surface);
      if (probe.dataset.tone !== tone) probe.dataset.tone = tone;
      if (probe.dataset.under !== surface) probe.dataset.under = surface;
    });
  }
}
