import { notFound } from "next/navigation";
import { CollectionRow, FLAGSHIP_SLUG, HomeExplore, HomeSlideSwipe, ShopNew } from "@/components/home/HomeModules";
import { HomeLanding } from "@/components/home/HomeLanding";
import { FlagshipShop, type FlagshipProduct } from "@/components/home/FlagshipShop";
import { displayName, getProduct, statusLabel } from "@/content/products";
import { purchaseSummary } from "@/content/purchase";
import styles from "@/components/home/HomeModules.module.css";

/** Homepage — Revision 09 §03 order: entrance → Slide Swipe → Shop New → Collection → flagship → exploration → footer. */
export default function HomePage() {
  const p = getProduct(FLAGSHIP_SLUG);
  if (!p?.world.rotation) notFound();
  const flagship: FlagshipProduct = {
    summary: purchaseSummary(p),
    kicker: statusLabel(p) ?? "Ready-to-wear",
    rotation: { manifest: p.world.rotation.manifest, alt: p.world.rotation.alt },
    environment: p.world.environment,
  };
  return (
    <div className={styles.home} data-surface="black">
      {/* Background artwork — concept proof, not final (Rev 04 §03, Rev 05 §03). */}
      <div className={styles.artwork} aria-hidden="true" data-background-proof />
      <HomeLanding manifest={p.world.rotation.manifest} name={displayName(p)} kicker="Ready-to-wear" />
      <HomeSlideSwipe />
      <ShopNew />
      <CollectionRow />
      <FlagshipShop product={flagship} />
      <HomeExplore />
    </div>
  );
}
