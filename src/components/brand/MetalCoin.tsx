/**
 * The original oval DONKOR mark as a three-dimensional metal object
 * (Revision 05 §06, D-082). NOT a redesign: every layer is the unaltered
 * mark (the approved alpha-mask derivative of donkor-logo.jpg), so the
 * lettering, outline and negative spaces are exact.
 *
 * Construction (CSS 3D, no images generated): LAYERS copies of the mark are
 * stacked along Z to give a genuine thickness. The outer two are the faces
 * (satin industrial-silver finish, with a slowly travelling sheen); the
 * inner layers form the gunmetal edge, which reads as a solid side profile
 * when the coin is edge-on. It turns about its vertical axis like an upright
 * spinning coin: front → angled → thick side → mirrored reverse → front.
 * No backing plate, no background, no rectangular boundary.
 *
 * Still (front view) for reduced motion; paused by the site motion stop.
 * Proposed finish — a production-quality logo master is still outstanding.
 */
import type { CSSProperties } from "react";
import styles from "./MetalCoin.module.css";

const SRC = "/media/brand/derivatives/donkor-logo-mask-800.webp";
const LAYERS = 21;

export function MetalCoin({ className }: { className?: string }) {
  const half = (LAYERS - 1) / 2;
  return (
    <span className={[styles.stage, className].filter(Boolean).join(" ")} aria-hidden="true" data-logo data-metal-coin>
      <span className={styles.spin} data-logo-spinner>
        {Array.from({ length: LAYERS }, (_, i) => {
          const face = i === 0 ? "back" : i === LAYERS - 1 ? "front" : null;
          return (
            <span
              key={i}
              className={`${styles.layer} ${face ? styles.face : styles.edge}`}
              style={{ "--z": i - half, "--src": `url("${SRC}")` } as CSSProperties}
              data-face={face ?? undefined}
            >
              {/* Sheen as its own transformed layer (Rev 06 §11): the same
                  travelling highlight, animated on the compositor instead of
                  repainting background-position every frame. */}
              {face ? <span className={styles.sheen} /> : null}
            </span>
          );
        })}
      </span>
    </span>
  );
}
