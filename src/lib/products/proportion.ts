/**
 * Proportional display — founder direction (Phase 02):
 *   "Prioritize the real-world proportions of each product rather than
 *    relative area alone … Apply reasonable minimum and maximum tile
 *    dimensions … Preserve the actual product's aspect ratio within its tile."
 *
 * Method
 * 1. One physical scale for every product: `--cm` (CSS px per centimetre,
 *    responsive, defined in Catalogue.module.css). A 118 cm coat is drawn
 *    exactly 118/16 × taller than a 16 cm hat — relative real size, not area.
 * 2. Each frame keeps the product's own aspect ratio (CSS aspect-ratio).
 * 3. Usability clamps scale the WHOLE frame (both dimensions together), so
 *    the aspect ratio is always preserved:
 *      · minimum: long side ≥ MIN_LONG_PX and short side ≥ MIN_SHORT_PX
 *      · maximum: long side ≤ var(--max-long); width ≤ var(--row-max)
 *    When a clamp applies, that product is no longer at the shared scale
 *    (e.g. the belt on narrow screens); its aspect ratio still is.
 * 4. Video media: the frame is the video's own frame. It is scaled so the
 *    GARMENT inside it (measured subject height) matches the physical scale.
 */

import type { Product } from "./types";

export const MIN_LONG_PX = 72;
export const MIN_SHORT_PX = 10;

export type FrameGeometry = {
  /** Aspect ratio (w/h) of the frame. */
  aspect: number;
  /** Frame width in physical cm at the shared scale. */
  widthCm: number;
  /** CSS width expression. */
  cssWidth: string;
};

export function frameGeometry(p: Product): FrameGeometry {
  let widthCm: number;
  let aspect: number;

  if (p.media.kind === "video") {
    const frameHeightCm = p.measurements.heightCm / p.media.subjectHeightFraction;
    aspect = p.media.width / p.media.height;
    widthCm = frameHeightCm * aspect;
  } else {
    aspect = p.measurements.widthCm / p.measurements.heightCm;
    widthCm = p.measurements.widthCm;
  }

  const minWidthPx =
    aspect >= 1 ? Math.max(MIN_SHORT_PX * aspect, MIN_LONG_PX) : Math.max(MIN_SHORT_PX, MIN_LONG_PX * aspect);
  const maxWidth = aspect >= 1 ? "var(--max-long)" : `calc(var(--max-long) * ${aspect.toFixed(4)})`;

  // No percentages: tiles are flex items sized by this value, and a
  // percentage would be cyclic. --row-max is the usable row width.
  const cssWidth = `clamp(min(${minWidthPx.toFixed(1)}px, var(--row-max)), calc(${widthCm.toFixed(2)} * var(--cm)), min(var(--row-max), ${maxWidth}))`;

  return { aspect, widthCm, cssWidth };
}
