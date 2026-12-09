"use client";

/**
 * Sliding Glacier Blue bag (Technical Brief §16; Creative Brief §14).
 * Native modal dialog (focus trap, Escape, inert page); the visitor keeps
 * their place on the page and continues exploring when it closes.
 */

import Link from "next/link";
import { Modal } from "@/components/dialog/Modal";
import { bag, bagUi, itemCount, MAX_QUANTITY, subtotal, useBag, useBagUi } from "@/lib/bag/store";
import { formatMoney } from "@/lib/commerce/market";
import styles from "./BagPanel.module.css";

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
      title={`Bag (${count})`}
      variant="side"
      surface="glacier"
      className={styles.bag}
      footer={
        state.lines.length > 0 ? (
          <div className={styles.foot}>
            <dl className={styles.subtotal}>
              <dt>Subtotal</dt>
              <dd data-bag-subtotal>{subtotalLabel}</dd>
            </dl>
            {sub.unpriced > 0 && (
              <p className="t-annotation">
                {sub.unpriced} {sub.unpriced === 1 ? "item has" : "items have"} no confirmed price
              </p>
            )}
            <Link href="/checkout" className={styles.checkout} onClick={bagUi.close}>
              Checkout — prototype
            </Link>
            <button type="button" className={styles.continue} onClick={bagUi.close}>
              Continue exploring
            </button>
          </div>
        ) : undefined
      }
    >
      {state.lines.length === 0 ? (
        <div className={styles.empty}>
          <p>Your bag is empty.</p>
          <Link href="/shop" onClick={bagUi.close}>
            Shop
          </Link>
        </div>
      ) : (
        <ul className={styles.lines} role="list" data-bag-lines>
          {state.lines.map((l) => (
            <li key={l.id} className={styles.line} data-bag-line={l.id}>
              <div className={styles.lineHead}>
                <Link href={l.href} className={styles.lineName} onClick={bagUi.close}>
                  {l.name}
                </Link>
                <p className={styles.linePrice}>
                  {l.unitPrice == null ? "Price to be confirmed" : formatMoney(l.unitPrice * l.quantity)}
                </p>
              </div>
              <p className="t-annotation">
                Size {l.size}
                {l.sizeIsDemonstration ? " · demonstration size" : ""}
              </p>
              <div className={styles.lineControls}>
                <div className={styles.qty} role="group" aria-label={`Quantity, ${l.name} size ${l.size}`}>
                  <button
                    type="button"
                    onClick={() => bag.setQuantity(l.id, l.quantity - 1)}
                    disabled={l.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <output aria-live="polite" aria-label="Quantity">
                    {l.quantity}
                  </output>
                  <button
                    type="button"
                    onClick={() => bag.setQuantity(l.id, l.quantity + 1)}
                    disabled={l.quantity >= MAX_QUANTITY}
                    aria-label="Increase quantity"
                  >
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
            </li>
          ))}
        </ul>
      )}
      <p className={`${styles.note} t-annotation`}>Prototype bag · stored only in this browser · no stock is reserved</p>
    </Modal>
  );
}
