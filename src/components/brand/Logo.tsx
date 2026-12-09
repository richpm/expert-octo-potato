/**
 * Authentic DONKOR logo — supplied raster (assets/brand/originals/donkor-logo.jpg,
 * SHA-256 2654…8072). The file is served unmodified from /public/media/brand/.
 *
 * Display treatment (no change to the file or the mark):
 * - The square canvas has white margins; CSS frames the mark's own bounding
 *   box (measured: x 45–1208, y 327–927 of 1254) with a small safe area.
 *   Aspect ratio is preserved — the mark is never stretched.
 * - mix-blend-mode: multiply removes the white ground on light and mid
 *   surfaces (Chalk, Glacier, DONKOR Blue), leaving the black mark.
 *   It is NOT suitable on Carbon — do not place this component on dark
 *   surfaces until a vector or transparent master is supplied (D-006).
 *
 * The moving-light treatment (Creative Brief §07) is not part of Phase 01.
 */
import styles from "./Logo.module.css";

type Props = {
  className?: string;
  /** Accessible name. Defaults to "DONKOR". */
  label?: string;
};

export function Logo({ className, label = "DONKOR" }: Props) {
  return (
    <span className={[styles.frame, className].filter(Boolean).join(" ")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- original raster served unprocessed by design */}
      <img
        className={styles.image}
        src="/media/brand/donkor-logo.jpg"
        alt={label}
        width={1254}
        height={1254}
        decoding="async"
        draggable={false}
      />
    </span>
  );
}
