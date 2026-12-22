import type { Metadata } from "next";
import { archiveTestEntries, groupArchive } from "@/content/archive";
import { ArchiveZoom } from "@/components/archive/ArchiveZoom";
import styles from "../archive.module.css";

export const metadata: Metadata = { title: "Archive — interaction test", robots: { index: false, follow: false } };

/**
 * Rev 08 Stage 06: a SEPARATE preview setup for testing the Archive canvas
 * with several photographs (zoom at the cursor, pan, drag between
 * photographs, pinch, overview). Approved campaign material is reused only
 * for the test; the Archive page itself shows supplied archive material only.
 * Not linked from navigation.
 */
export default function ArchiveTestPage() {
  return (
    <div className={styles.page} data-surface="chalk" data-archive-test>
      <h1 className={`${styles.title} t-display`}>Archive</h1>
      <p className="t-annotation" style={{ padding: "0 var(--gutter)", margin: "0 0 var(--space-4)" }}>
        Interaction test — campaign photography reused to test the canvas with {archiveTestEntries.length} images. Not archive content.
      </p>
      <ArchiveZoom groups={groupArchive(archiveTestEntries)} />
    </div>
  );
}
