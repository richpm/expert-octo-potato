"use client";

/**
 * Homepage flagship shop — Revision 06 §03. Directly beneath the build-out.
 *
 * The approved 120-frame rotation (RotationViewer: drag on desktop, swipe on
 * touch, arrow keys / Home / End on its slider), shown large on the jacket's
 * own product environment (A-01) so the whole garment is visible. Product
 * information and sizes come from the line sheet — unknowns stay "To be
 * confirmed"; demonstration sizes are labelled. Add to Bag uses the existing
 * prototype bag (no payment, no inventory). The full product page is one
 * link away.
 */
import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { bag, bagUi } from "@/lib/bag/store";
import type { ProductEnvironment, RotationManifest } from "@/lib/products/types";
import { RotationViewer } from "@/components/product/RotationViewer";
import styles from "./FlagshipShop.module.css";

export type FlagshipProduct = {
  slug: string;
  name: string;
  temporaryName: boolean;
  price: string;
  priceAmount: number | null;
  availability: string;
  purchasable: boolean;
  sizes: { labels: string[]; demonstration: boolean } | null;
  rotation: { manifest: RotationManifest; alt: string };
  environment: ProductEnvironment;
};

export function FlagshipShop({ product: p }: { product: FlagshipProduct }) {
  const id = useId();
  const [size, setSize] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const add = () => {
    if (!size) {
      setMessage("Select a size first.");
      return;
    }
    const line = bag.add({
      slug: p.slug,
      name: p.name,
      size,
      sizeIsDemonstration: !!p.sizes?.demonstration,
      unitPrice: p.priceAmount,
      href: `/product/${p.slug}`,
    });
    bagUi.added(line);
    setMessage("");
  };

  return (
    <section
      id="flagship"
      tabIndex={-1}
      className={styles.flagship}
      style={{ "--env": p.environment.base } as CSSProperties}
      aria-labelledby={`${id}-name`}
      data-surface="media"
      data-flagship
    >
      <div className={styles.viewer}>
        <RotationViewer
          manifest={p.rotation.manifest}
          alt={p.rotation.alt}
          environment={p.environment}
          showNote={false}
          sizes="(min-width: 1024px) 64vw, 100vw"
          className={styles.rotation}
        />
      </div>

      <div className={styles.info} data-flagship-info>
        <h2 id={`${id}-name`} className={`${styles.name} t-name`}>
          {p.name}
          {p.temporaryName ? <span className={styles.annotation}> · working name</span> : null}
        </h2>
        <p className={`${styles.price} t-price`}>{p.price}</p>
        <p className={styles.availability}>{p.availability}</p>

        {p.sizes ? (
          <fieldset className={styles.sizes}>
            <legend className={styles.annotation}>Size{p.sizes.demonstration ? " · demonstration sizes" : ""}</legend>
            <div className={styles.sizeRow}>
              {p.sizes.labels.map((s) => (
                <label key={s} className={styles.size}>
                  <input
                    type="radio"
                    name={`${id}-size`}
                    value={s}
                    checked={size === s}
                    onChange={() => {
                      setSize(s);
                      setMessage("");
                    }}
                    data-flagship-size={s}
                  />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className={styles.annotation}>Sizes to be confirmed</p>
        )}

        <button type="button" className={styles.add} onClick={add} disabled={!p.purchasable} data-add-to-bag data-flagship-add>
          Add to Bag
        </button>
        <p className={styles.message} role="status" aria-live="polite">
          {message}
        </p>

        <Link href={`/product/${p.slug}`} className={styles.more} data-flagship-product-link>
          View product details
        </Link>
      </div>
    </section>
  );
}
