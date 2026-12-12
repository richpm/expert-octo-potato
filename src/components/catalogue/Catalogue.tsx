"use client";

/**
 * Catalogue — uniform, floating presentation (Revision 03 §05).
 * The proportional (physical-scale) grid is retired by founder decision.
 * Every product sits in the same square container on a consistent grid; the
 * media is shown whole (contain), so garment proportions are untouched. The
 * container takes the product's own environment colour (A-01), so the
 * frame's photographed background meets it and the garment reads as a
 * floating silhouette — no background is removed or altered.
 * No borders, cards or index numbers; restrained name + necessary price;
 * sold-out imagery blurred with a clear, unblurred label (preserved).
 * Ambient: a slow, staggered float (paused by the site control).
 */

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Product } from "@/lib/products/types";
import { availabilityLabel, priceLabel } from "@/content/products";
import { ExhibitMedia } from "@/components/media/ExhibitMedia";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import styles from "./Catalogue.module.css";

export function Catalogue({ products }: { products: Product[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");

  return (
    <ul role="list" className={styles.floor} aria-label="Products">
      {products.map((p, i) => {
        const soldOut = p.availability.state === "sold-out";
        return (
          <li
            key={p.slug}
            className={styles.tile}
            style={{ "--env": p.world.environment.base, "--i": i } as CSSProperties}
            data-kind={p.kind}
            data-sold-out={soldOut || undefined}
            data-category={p.category}
          >
            <Link
              href={`/product/${p.slug}`}
              className={styles.link}
              data-cursor="open"
              data-cursor-label={p.kind === "placeholder" ? "Placeholder" : "Open"}
              onMouseEnter={() => setHovered(p.slug)}
              onMouseLeave={() => setHovered((s) => (s === p.slug ? null : s))}
              onFocus={() => setHovered(p.slug)}
              onBlur={() => setHovered((s) => (s === p.slug ? null : s))}
            >
              <span className={styles.frameZone}>
                <span className={styles.frame} data-frame>
                  <span className={styles.float}>
                  <ExhibitMedia
                    media={p.media}
                    active={finePointer && hovered === p.slug}
                    placeholderStyle="shape"
                    className={styles.media}
                  />
                  </span>
                </span>
                {soldOut ? <span className={`${styles.soldOutTag} t-annotation`}>Sold out</span> : null}
              </span>

              <span className={styles.caption}>
                <span className={`${styles.name} t-name`}>
                  {p.kind === "placeholder" ? `${p.categoryLabel} (placeholder)` : p.name}
                </span>
                <span className={`${styles.meta} t-annotation`}>
                  {soldOut ? `${availabilityLabel(p)} · ` : ""}
                  {priceLabel(p)}
                  {p.kind === "asset" && p.media.status === "temporary" ? " · Temporary asset" : ""}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
