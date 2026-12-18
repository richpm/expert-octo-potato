import { CollectionLineup, Editorial, Entrance, HomeSupply } from "@/components/home/HomeModules";
import styles from "@/components/home/HomeModules.module.css";

/** Homepage — Revision 04 §05 order. Title: "DONKOR" (layout default). */
export default function HomePage() {
  return (
    <div className={styles.home} data-surface="chalk">
      {/* Background artwork — concept proof, not final (Rev 04 §03). */}
      <div className={styles.artwork} aria-hidden="true" data-background-proof />
      <Entrance />
      <CollectionLineup />
      <Editorial />
      <HomeSupply />
    </div>
  );
}
