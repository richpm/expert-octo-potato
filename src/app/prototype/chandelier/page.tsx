import type { Metadata } from "next";
import { ChandelierPoC } from "@/components/installation/ChandelierPoC";
import styles from "./chandelier.module.css";

export const metadata: Metadata = { title: "Chandelier — proof of concept" };

/**
 * Isolated technical proof of concept (Rev 02 §12). Not linked from public
 * navigation (reachable from /foundation); placement in the homepage is
 * open. Assessment: docs/chandelier-assessment.md.
 */
export default function ChandelierPage() {
  return (
    <>
      <div className={styles.intro} data-surface="chalk">
        <h1 className="t-display">Chandelier — technical proof of concept</h1>
        <p>
          Temporary geometry. Not the chandelier design and not a DONKOR symbol — neither is approved. Demonstrates the
          four stages, scroll scrubbing, timing and performance only. No sound.
        </p>
      </div>
      <ChandelierPoC />
      <div id="after-installation" tabIndex={-1} className={styles.after} data-surface="chalk">
        <p>End of proof of concept.</p>
      </div>
    </>
  );
}
