/**
 * Clearly identified placeholder for unavailable assets or information.
 * Every placeholder states WHAT is missing so it can never be mistaken for
 * approved artwork (CLAUDE.md "Asset Integrity").
 */
import type { CSSProperties } from "react";
import styles from "./Placeholder.module.css";

type Props = {
  /** What will eventually occupy this space, e.g. "Assembly figure 03". */
  subject: string;
  /** Why it is a placeholder. */
  reason?: string;
  /** CSS aspect-ratio, e.g. "4 / 5". */
  ratio?: string;
  tone?: "chalk" | "glacier" | "black";
  /** Cursor surface override, e.g. "media" for placeholder product imagery. */
  surface?: "chalk" | "black" | "glacier" | "blue" | "media" | "media-dark";
  className?: string;
  style?: CSSProperties;
};

export function Placeholder({
  subject,
  reason = "Awaiting approved asset",
  ratio = "4 / 5",
  tone = "chalk",
  surface,
  className,
  style,
}: Props) {
  return (
    <figure
      className={[styles.placeholder, styles[tone], className].filter(Boolean).join(" ")}
      style={{ aspectRatio: ratio, ...style }}
      data-placeholder
      data-surface={surface ?? tone}
    >
      <figcaption className={styles.caption}>
        <span className="t-annotation">Placeholder</span>
        <span className={styles.subject}>{subject}</span>
        <span className="t-annotation">{reason}</span>
      </figcaption>
    </figure>
  );
}
