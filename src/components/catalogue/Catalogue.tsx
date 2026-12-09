"use client";

/**
 * Proportional Catalogue (Creative Brief §09, Technical Brief §09).
 * Tiles stand on a shared floor line, drawn at one physical scale, so each
 * product's real form and size reads directly. See lib/products/proportion.ts.
 */

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Product } from "@/lib/products/types";
import { availabilityLabel, measurementLabel, priceLabel } from "@/content/products";
import { frameGeometry } from "@/lib/products/proportion";
import { ExhibitMedia } from "@/components/media/ExhibitMedia";
import { useMediaQuery } from "@/lib/motion/useReducedMotion";
import styles from "./Catalogue.module.css";

export function Catalogue({ products }: { products: Product[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");

  return (
    <ul role="list" className={styles.floor} aria-label="Products, displayed at relative physical scale">
      {products.map((p, i) => {
        const g = frameGeometry(p);
        const soldOut = p.availability.state === "sold-out";
        const demoMeasure = p.measurements.source === "demonstration";
        return (
          <li
            key={p.slug}
            className={styles.tile}
            style={{ "--frame-w": g.cssWidth, "--frame-ar": g.aspect, "--i": i } as CSSProperties}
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
              <span className={`${styles.index} t-annotation`}>{String(p.index).padStart(2, "0")}</span>

              <span className={styles.frameZone}>
                <span className={styles.frame} data-frame>
                  <ExhibitMedia
                    media={p.media}
                    active={finePointer && hovered === p.slug}
                    placeholderStyle="shape"
                    className={styles.media}
                  />
                </span>
                {soldOut ? <span className={`${styles.soldOutTag} t-annotation`}>Sold out</span> : null}
              </span>

              <span className={styles.caption}>
                <span className={styles.name}>
                  {p.kind === "placeholder" ? (
                    <>
                      <span className="t-annotation">Placeholder · </span>
                      {p.categoryLabel}
                    </>
                  ) : (
                    p.name
                  )}
                </span>
                <span className={`${styles.meta} t-annotation`}>
                  {measurementLabel(p)}
                  {demoMeasure ? " · demonstration values" : ""}
                </span>
                <span className={`${styles.meta} t-annotation`}>
                  {priceLabel(p)} · {availabilityLabel(p)}
                </span>
                {p.kind === "asset" ? (
                  <span className={`${styles.meta} t-annotation`}>Temporary asset · garment-only rotation</span>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
