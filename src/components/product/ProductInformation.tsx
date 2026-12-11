/**
 * Product information — restrained expandable sections (Rev 02 §16):
 * Product Details · Size & Fit · Shipping & Returns.
 * Composition and specifications live here (no standalone Materials
 * section). Native <details>/<summary>: keyboard and screen-reader
 * support without script. Nothing is invented — unknown values say so.
 */
import styles from "./ProductInformation.module.css";

export type InfoGroup = { id: string; title: string; rows: [string, string][] };

export function ProductInformation({ groups }: { groups: InfoGroup[] }) {
  return (
    <div className={styles.info} data-product-information>
      {groups.map((g, i) => (
        <details key={g.id} className={styles.group} open={i === 0} data-info-group={g.id}>
          <summary className={styles.summary}>
            <span>{g.title}</span>
            <span className={styles.sign} aria-hidden="true" />
          </summary>
          <dl className={styles.rows}>
            {g.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </div>
  );
}
