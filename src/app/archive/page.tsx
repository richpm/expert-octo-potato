import type { Metadata } from "next";
import { archiveEntries, groupArchive } from "@/content/archive";
import { ArchiveZoom } from "@/components/archive/ArchiveZoom";
import styles from "./archive.module.css";

export const metadata: Metadata = { title: "Archive" };

/** Archive — historical record, not a Shop department (Rev 04 §09). */
export default function ArchivePage() {
  return (
    <div className={styles.page} data-surface="chalk">
      <h1 className={`${styles.title} t-display`}>Archive</h1>
      <ArchiveZoom groups={groupArchive(archiveEntries)} />
    </div>
  );
}
