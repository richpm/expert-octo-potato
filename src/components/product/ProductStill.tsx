/**
 * ProductStill — a product inside a uniform Chalk square (Rev 05 §09, D-087).
 *
 * - Isolated still (product.stills[kind=isolated]) contained whole on Chalk:
 *   proportions, colour, construction and texture untouched.
 * - `alternate`: when an authentic on-model photograph exists, fine-pointer
 *   hover (and keyboard focus on the enclosing link) cross-fades smoothly
 *   to it; on touch screens the two images become a horizontal swipe.
 * - Legacy video media without a still: the approved poster on its A-01
 *   environment (kept only as a fallback).
 * - No approved photography (Rev 08 Stage 05, D-112): a typographic plate in
 *   the SAME square — its category set in the editorial face (the name stays
 *   in the caption beneath, never repeated) — so a grid
 *   of mixed products stays uniform and complete. Never an empty box or a
 *   technical note. `?preview=layout` (private review mode, PreviewMode)
 *   labels each plate with the photography it needs.
 */
import type { CSSProperties } from "react";
import type { Product, ProductImage } from "@/lib/products/types";
import { styleLabel } from "@/lib/products/types";
import { displayName, editionLabel } from "@/content/products";
import styles from "./ProductStill.module.css";

type Props = {
  product: Product;
  /** Responsive sizes hint. */
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Show the on-model alternate (hover on desktop, swipe on touch). */
  alternate?: boolean;
};

function Img({ image, sizes, priority, className, hidden }: { image: ProductImage; sizes?: string; priority?: boolean; className: string; hidden?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? sizes : undefined}
      alt={hidden ? "" : image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={image.focus ? ({ objectPosition: image.focus } as CSSProperties) : undefined}
    />
  );
}

export function ProductStill({ product, sizes = "(min-width: 1024px) 25vw, 50vw", priority = false, className, alternate = false }: Props) {
  const isolated = product.stills?.find((s) => s.kind === "isolated");
  const onModel = alternate ? product.stills?.find((s) => s.kind === "on-model") : undefined;
  const m = product.media;
  const cls = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

  if (isolated) {
    return (
      <span className={cls(styles.square, onModel && styles.hasAlt, className)} data-surface="chalk" data-still="media" data-alternate={onModel ? "" : undefined}>
        <span className={styles.track} data-still-track>
          <span className={styles.slide}>
            <Img image={isolated} priority={priority} className={styles.isolated} sizes={sizes} />
          </span>
          {onModel ? (
            <span className={`${styles.slide} ${styles.alt}`} data-still-alt>
              <Img image={onModel} sizes={sizes} className={styles.onModel} />
            </span>
          ) : null}
        </span>
        {onModel ? (
          <span className={styles.dots} aria-hidden="true">
            <span />
            <span />
          </span>
        ) : null}
      </span>
    );
  }

  if (m.kind === "video") {
    const env = product.world.environment;
    return (
      <span
        className={cls(styles.square, className)}
        style={{ "--env": env.base, "--env-field": env.field ?? "none", "--feather": `${(env.feather ?? 0) * 100}%`, "--ratio": `${m.width} / ${m.height}` } as CSSProperties}
        data-surface="media"
        data-still="media"
      >
        <span className={styles.frame}>
          <span className={styles.field} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.img} src={m.poster} alt={m.alt.replace(", rotating", "")} width={m.width} height={m.height} loading={priority ? "eager" : "lazy"} decoding="async" />
        </span>
      </span>
    );
  }

  const kicker = editionLabel(product) ?? (product.division === "exclusive" ? "Exclusive" : product.division === "supply" ? "Home Supply" : "Ready-to-wear");
  return (
    <span className={cls(styles.square, styles.plate, className)} data-surface="chalk" data-still="plate" data-photography="required" role="img" aria-label={displayName(product)}>
      <span className={styles.plateKicker} aria-hidden="true">{kicker}</span>
      <span className={styles.plateName} aria-hidden="true">{product.style ? styleLabel[product.style] : product.division === "exclusive" ? "Exclusive" : "Ready-to-wear"}</span>
    </span>
  );
}
