/**
 * DONKOR logo — the single swap point for the mark (Rev 02 §07).
 *
 * Source: the authentic supplied raster
 * (assets/brand/originals/donkor-logo.jpg, SHA-256 2654…8072), served
 * unmodified from /public/media/brand/. The file is never edited.
 *
 * Display: a technical derivative,
 * public/media/brand/derivatives/donkor-logo-mask-800.webp, is used as an
 * alpha mask filled with `currentColor`. It is the supplied raster cropped
 * to the mark's bounding box + 5px safe area (x 40–1214, y 322–933),
 * alpha = 255 − luminance (white ground → transparent, black mark →
 * opaque; JPEG noise ≤ 4 cleared), resized to 800px. Shape and proportions
 * are unchanged. On light surfaces the mark renders in Phantom Black, as
 * supplied; on dark surfaces the header sets Chalk, giving a reversed mark
 * (D-059 — proposal, awaiting founder approval).
 *
 * When the final logo / wordmark is approved (Rev 02 §26), replace SRC and
 * RATIO below — nothing else in the site needs to change.
 */
import type { CSSProperties } from "react";
import styles from "./Logo.module.css";

const SRC = "/media/brand/derivatives/donkor-logo-mask-800.webp";
const RATIO = "1174 / 611";

type Props = {
  className?: string;
  /** Accessible name. Pass "" when a parent link already names it. */
  label?: string;
};

export function Logo({ className, label = "DONKOR" }: Props) {
  const style = {
    "--logo-src": `url("${SRC}")`,
    "--logo-ratio": RATIO,
  } as CSSProperties;
  return (
    <span
      className={[styles.mark, className].filter(Boolean).join(" ")}
      style={style}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      data-logo
    />
  );
}
