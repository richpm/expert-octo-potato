/**
 * ProductStill — the still presentation of a product inside a square
 * container (Rev 04 §05 collection, §06 Shop).
 *
 * Real media: the approved poster frame, whole (contain), never cropped,
 * filtered or recoloured. The container reproduces the frame's measured
 * background field (Amendment A-01) — the same 2W × 3H field and side
 * feather as the rotation viewer — so the poster's blue ground meets the
 * container with no visible rectangle.
 * No media: a clearly labelled placeholder (CLAUDE.md "Placeholders").
 */
import type { CSSProperties, ReactNode } from "react";
import type { Product } from "@/lib/products/types";
import { Placeholder } from "@/components/placeholder/Placeholder";
import styles from "./ProductStill.module.css";

type Props = {
  product: Product;
  /** Responsive sizes hint for the poster. */
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Alternate view layered exactly over the still (e.g. RTW hover spin). */
  overlay?: ReactNode;
};

export function ProductStill({ product, priority = false, className, overlay }: Props) {
  const m = product.media;
  const env = product.world.environment;
  if (m.kind !== "video") {
    return (
      <span className={[styles.square, styles.pending, className].filter(Boolean).join(" ")} data-still="placeholder">
        <Placeholder
          subject={product.officialName ?? product.workingName}
          reason="Awaiting photography"
          ratio="1 / 1"
          tone="glacier"
          surface="media"
          className={styles.placeholder}
        />
      </span>
    );
  }
  return (
    <span
      className={[styles.square, className].filter(Boolean).join(" ")}
      style={
        {
          "--env": env.base,
          "--env-field": env.field ?? "none",
          "--feather": `${(env.feather ?? 0) * 100}%`,
          "--ratio": `${m.width} / ${m.height}`,
        } as CSSProperties
      }
      data-surface="media"
      data-still="media"
    >
      <span className={styles.frame}>
        <span className={styles.field} aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.img}
          src={m.poster}
          alt={m.alt.replace(", rotating", "")}
          width={m.width}
          height={m.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
        {overlay}
      </span>
    </span>
  );
}
