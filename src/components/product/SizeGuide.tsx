"use client";

import { Modal } from "@/components/dialog/Modal";
import type { PurchaseSummary } from "./PurchasePanel";
import styles from "./SizeGuide.module.css";

/**
 * Size guide. No garment measurements have been supplied, so the chart is a
 * labelled placeholder: sizes are demonstration labels and every value is
 * "TBC". Nothing is estimated.
 */
export function SizeGuide({ open, onClose, product }: { open: boolean; onClose: () => void; product: PurchaseSummary }) {
  const sizes = product.sizes?.labels ?? [];
  const rows = ["Chest", "Body length", "Shoulder", "Sleeve"];
  return (
    <Modal open={open} onClose={onClose} title={`Size guide — ${product.name}`}>
      <div className={styles.guide}>
        <p className={styles.flag}>
          <span className="t-annotation">Placeholder</span> Garment measurements have not been supplied. Values will
          be published once confirmed.
        </p>
        {sizes.length > 0 ? (
          <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Size chart (placeholder)">
            <table className={styles.table}>
              <caption className="t-annotation">
                Centimetres · {product.sizes?.demonstration ? "demonstration size run" : "size run"} · all values to be confirmed
              </caption>
              <thead>
                <tr>
                  <th scope="col">Measurement</th>
                  {sizes.map((s) => (
                    <th scope="col" key={s}>
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r}>
                    <th scope="row">{r}</th>
                    {sizes.map((s) => (
                      <td key={s}>TBC</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Sizes to be confirmed.</p>
        )}
        <p className="t-annotation">
          Displayed dimensions: {product.dimensions}
          {product.dimensionsDemonstration ? " — demonstration values used for the proportional catalogue" : ""}
        </p>
        <p className="t-annotation">Measurement points shown are a standard outerwear template, pending confirmation.</p>
      </div>
    </Modal>
  );
}
