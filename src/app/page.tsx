import { CollectionRow, Entrance, HomeSupply, ShopNew } from "@/components/home/HomeModules";
import styles from "@/components/home/HomeModules.module.css";

/** Homepage — Revision 05 §07 order. Title: "DONKOR" (layout default). */
export default function HomePage() {
  return (
    <div className={styles.home} data-surface="black">
      {/* Background artwork — concept proof, not final (Rev 04 §03, Rev 05 §03). */}
      <div className={styles.artwork} aria-hidden="true" data-background-proof />
      <Entrance />
      <ShopNew />
      <CollectionRow />
      <HomeSupply />
    </div>
  );
}
