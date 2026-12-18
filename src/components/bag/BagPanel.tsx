"use client";

/**
 * Bag drawer — Revision 05 §13 (D-086; bag approved by the founder after
 * Rev 04 review).
 *
 * A right-hand, dark, subtly blurred translucent drawer (native modal dialog:
 * focus trap, Escape, inert page). The page beneath stays recognisable and
 * keeps its scroll position (Lenis is stopped, not reset). Contents only:
 * genuine thumbnails, name, size, quantity, remove, actual price, subtotal,
 * a DONKOR Blue checkout control, continue shopping and close. No
 * recommendations, promotions or unrelated merchandise.
 */

import Link from "next/link";
import { Modal } from "@/components/dialog/Modal";
import { bag, bagUi, itemCount, MAX_QUANTITY, subtotal, useBag, useBagUi } from "@/lib/bag/store";
import { formatMoney } from "@/lib/commerce/market";
import { getProduct } from "@/content/products";
import styles from "./BagPanel.module.css";

/** Genuine product image only; otherwise a labelled empty square. */
function Thumb({ slug, name }: { slug: string; name: string }) {
  const still = getProduct(slug)?.stills?.find((s) => s.kind === "isolated");
  if (still) {
    return (
      <span className={styles.thumb} data-bag-thumb="media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={still.src} alt="" width={still.width} height={still.height} loading="lazy" decoding="async" />
      </span>
    );
  }
  return (
    <span className={`${styles.thumb} ${styles.noThumb}`} data-bag-thumb="placeholder" title={`${name}: awaiting photography`}>
      <span aria-hidden="true">No image</span>
    </span>
  );
}

export function BagPanel() {
  const state = useBag();
  const { open } = useBagUi();
  const count = itemCount(state);
  const sub = subtotal(state);

  const subtotalLabel =
    state.lines.length === 0 ? formatMoney(0) : sub.unpriced > 0 ? "To be confirmed" : formatMoney(sub.amount);

  return (
    <Modal
      open={open}
      onClose={bagUi.close}
      title={
        <span className={styles.heading}>
          Bag <span className={styles.headingCount} data-bag-heading-count>{count}</span>
          <span className="visually-hidden">{count === 1 ? " item" : " items"}</span>
        </span>
      }
      variant="side"
      surface="dark"
      className={styles.bag}
      footer={
        state.lines.length > 0 ? (
          <div className={styles.foot}>
            <dl className={styles.subtotal}>
              <dt>Subtotal</dt>
              <dd data-bag-subtotal>{subtotalLabel}</dd>
            </dl>
            {sub.unpriced > 0 && (
              <p className={styles.small}>
                {sub.unpriced} {sub.unpriced === 1 ? "item has" : "items have"} no confirmed price
              </p>
            )}
            <Link href="/checkout" className={styles.checkout} onClick={bagUi.close} data-bag-checkout>
              Checkout
            </Link>
            <button type="button" className={styles.continue} onClick={bagUi.close} data-bag-continue>
              Continue shopping
            </button>
            <p className={styles.small}>Prototype · no payment is taken · stored only in this browser</p>
          </div>
        ) : undefined
      }
    >
      {state.lines.length === 0 ? (
        <div className={styles.empty}>
          <p>Your bag is empty.</p>
          <button type="button" className={styles.continue} onClick={bagUi.close} data-bag-continue>
            Continue shopping
          </button>
        </div>
      ) : (
        <ul className={styles.lines} role="list" data-bag-lines>
          {state.lines.map((l) => (
            <li key={l.id} className={styles.line} data-bag-line={l.id}>
              <Thumb slug={l.slug} name={l.name} />
              <div className={styles.lineBody}>
                <div className={styles.lineHead}>
                  <Link href={l.href} className={styles.lineName} onClick={bagUi.close}>
                    {l.name}
                  </Link>
                  <p className={styles.linePrice}>
                    {l.unitPrice == null ? "To be confirmed" : formatMoney(l.unitPrice * l.quantity)}
                  </p>
                </div>
                <p className={styles.small}>
                  Size {l.size}
                  {l.sizeIsDemonstration ? " · demonstration size" : ""}
                </p>
                <div className={styles.lineControls}>
                  <div className={styles.qty} role="group" aria-label={`Quantity, ${l.name} size ${l.size}`}>
                    <button type="button" onClick={() => bag.setQuantity(l.id, l.quantity - 1)} disabled={l.quantity <= 1} aria-label="Decrease quantity">
                      −
                    </button>
                    <output aria-live="polite" aria-label="Quantity">
                      {l.quantity}
                    </output>
                    <button type="button" onClick={() => bag.setQuantity(l.id, l.quantity + 1)} disabled={l.quantity >= MAX_QUANTITY} aria-label="Increase quantity">
                      +
                    </button>
                  </div>
                  <button type="button" className={styles.remove} onClick={() => bag.remove(l.id)}>
                    Remove<span className="visually-hidden">
                      {" "}
                      {l.name}, size {l.size}
                    </span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
