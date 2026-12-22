"use client";

/**
 * Purchase panel (Technical Brief §15) — ONE component for the product page
 * and the homepage flagship (Rev 07 §07–§08).
 *
 * layout="inline" (Rev 07 default for RTW): part of the exhibition column —
 * no box, extended product name, price, availability, sizes, size guide,
 * a neutral Add to Bag, confirmation. layout="floating" keeps the earlier
 * fixed panel (desktop) / expanding bar (mobile).
 *
 * Floating (legacy):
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
  layout?: "inline" | "floating";
  /** Inline: element for the product name (h1 on the product page). */
  nameAs?: "h1" | "h2" | "p";
  /** Inline: secondary line under the name, e.g. the department. */
  kicker?: string;
  /** Inline: extra content after the purchase controls (e.g. a link). */
  children?: React.ReactNode;
};

export function PurchasePanel({ product, onAdd, layout = "floating", nameAs = "p", kicker, children }: Props) {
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

  const sizeField = product.sizes ? (
    <fieldset className={styles.sizes}>
      <legend className={styles.legend}>
        Size{product.sizes.demonstration ? <span className={styles.qualifier}> · demonstration sizes</span> : null}
      </legend>
      <div className={styles.sizeRow}>
        {product.sizes.labels.map((s) => (
          <label key={s} className={styles.size}>
            <input
              type="radio"
              name={`${id}-size`}
              value={s}
              checked={size === s}
              data-size-option={s}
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
    <p className={styles.legend}>Sizes to be confirmed</p>
  );

  if (layout === "inline") {
    const Name = nameAs;
    return (
      <>
        <div className={styles.inline} aria-label="Purchase" role="group" data-purchase-panel data-layout="inline">
          <div className={styles.head}>
            {kicker ? <p className={styles.kicker}>{kicker}</p> : null}
            <Name className={styles.inlineName} data-product-name>
              {product.name}
            </Name>
            {product.temporaryName ? <p className={styles.qualifier}>Working name</p> : null}
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Price</dt>
              <dd className="t-price">{product.price}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{product.availability}</dd>
            </div>
          </dl>
          {sizeField}
          <button type="button" className={styles.guide} onClick={() => setGuideOpen(true)}>
            Size guide
          </button>
          <button
            type="button"
            className={`action ${styles.inlineAdd}`}
            onClick={add}
            disabled={!purchasable}
            aria-describedby={!purchasable ? `${id}-why` : undefined}
            data-add-to-bag
          >
            Add to Bag
          </button>
          {!purchasable && (
            <p id={`${id}-why`} className={styles.qualifier}>
              {product.unavailableReason ?? "Not yet available to purchase"}
            </p>
          )}
          <p className={styles.message} role="status" aria-live="polite">
            {message}
          </p>
          {children}
        </div>
        <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} product={product} />
      </>
    );
  }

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

          {sizeField}

          <button type="button" className={styles.guide} onClick={() => setGuideOpen(true)}>
            Size guide
          </button>

          <button
            type="button"
            className={`action ${styles.add}`}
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
