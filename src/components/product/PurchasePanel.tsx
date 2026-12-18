"use client";

/**
 * Floating purchase panel (Technical Brief §15).
 *
 * Desktop (≥1024px): compact fixed panel, bottom-right, always available.
 * The Product World reserves the panel's column so it never covers
 * essential imagery. Mobile: compact bottom bar that expands upward;
 * safe-area aware; sits below the header and directory in z-order.
 *
 * Unknown values stay visibly unknown; demonstration values are labelled.
 * Placeholder products are not purchasable.
 */

import { useId, useState } from "react";
import { useFooterInView } from "@/lib/useFooterInView";
import { SizeGuide } from "./SizeGuide";
import styles from "./PurchasePanel.module.css";

export type PurchaseSummary = {
  slug: string;
  name: string;
  /** True when the product cannot be bought in this preview. */
  placeholder: boolean;
  /** Plain reason shown when not purchasable (e.g. "Coming soon"). */
  unavailableReason?: string;
  /** Official name not yet supplied — the line-sheet working name is shown. */
  temporaryName: boolean;
  price: string;
  /** Confirmed unit price in market currency, or null (to be confirmed). */
  priceAmount: number | null;
  availability: string;
  sizes: { labels: string[]; demonstration: boolean } | null;
  dimensions: string;
  dimensionsDemonstration: boolean;
};

type Props = {
  product: PurchaseSummary;
  /** Called with the chosen size. Returns a short confirmation for the live region. */
  onAdd?: (size: string) => string | void;
};

export function PurchasePanel({ product, onAdd }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [size, setSize] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const id = useId();
  const footerInView = useFooterInView();
  const purchasable = !product.placeholder && !!product.sizes;

  const add = () => {
    if (!size) {
      setMessage("Select a size first.");
      return;
    }
    const res = onAdd?.(size);
    setMessage(res || "");
  };

  return (
    <>
      <aside
        className={styles.panel}
        aria-label="Purchase"
        data-purchase-panel
        data-expanded={expanded ? "true" : "false"}
        data-stepped-aside={footerInView && !expanded ? "true" : "false"}
        data-surface="chalk"
      >
        <div className={styles.summary}>
          <div className={styles.ident}>
            <p className={styles.name}>
              {product.name}
              {product.temporaryName && <span className="t-annotation"> · working name</span>}
            </p>
            <p className={styles.price}>{product.price}</p>
          </div>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={expanded}
            aria-controls={`${id}-details`}
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? "Close" : purchasable ? "Select size" : "Details"}
          </button>
        </div>

        <div id={`${id}-details`} className={styles.details}>
          <p className={styles.availability}>{product.availability}</p>

          {product.sizes ? (
            <fieldset className={styles.sizes}>
              <legend className="t-annotation">
                Size{product.sizes.demonstration ? " · demonstration sizes" : ""}
              </legend>
              <div className={styles.sizeRow}>
                {product.sizes.labels.map((s) => (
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
                    />
                    <span>{s}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="t-annotation">Sizes to be confirmed</p>
          )}

          <button type="button" className={styles.guide} onClick={() => setGuideOpen(true)}>
            Size guide
          </button>

          <button
            type="button"
            className={styles.add}
            onClick={add}
            disabled={!purchasable}
            aria-describedby={!purchasable ? `${id}-why` : undefined}
            data-add-to-bag
          >
            Add to Bag
          </button>
          {!purchasable && (
            <p id={`${id}-why`} className="t-annotation">
              {product.unavailableReason ?? "Not yet available to purchase"}
            </p>
          )}
          <p className={styles.message} role="status" aria-live="polite">
            {message}
          </p>
        </div>
      </aside>

      <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} product={product} />
    </>
  );
}
