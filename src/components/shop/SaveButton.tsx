"use client";

/**
 * Save / remove (Revision 09 §11 A): a thin bookmark in the corner of the
 * product image (grid) or beside the purchase controls (product page).
 * aria-pressed carries the state; the label names the product.
 */
import { toggleSaved, useSaved } from "@/lib/shop/saved";
import styles from "./SaveButton.module.css";

export function SaveButton({ slug, name, variant = "corner" }: { slug: string; name: string; variant?: "corner" | "inline" }) {
  const saved = useSaved().includes(slug);
  return (
    <button
      type="button"
      className={`${styles.save} ${styles[variant]}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved items` : `Save ${name}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(slug);
      }}
      data-save={slug}
    >
      <svg viewBox="0 0 16 20" width="14" height="18" aria-hidden="true" className={styles.icon}>
        <path d="M2 1.5h12v17l-6-4.6-6 4.6z" />
      </svg>
      {variant === "inline" ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
