import { notFound } from "next/navigation";
import { CollectionRow, FLAGSHIP_SLUG, HomeSlideSwipe, ShopNew } from "@/components/home/HomeModules";
import { CampaignBuild } from "@/components/home/CampaignBuild";
import { FlagshipShop, type FlagshipProduct } from "@/components/home/FlagshipShop";
import { TBC, displayName, getProduct, isPurchasable, priceLabel, statusLabel } from "@/content/products";
import styles from "@/components/home/HomeModules.module.css";

/** Homepage — Revision 06 order (§02–§07). Title: "DONKOR" (layout default). */
export default function HomePage() {
  const p = getProduct(FLAGSHIP_SLUG);
  if (!p?.world.rotation) notFound();
  const flagship: FlagshipProduct = {
    slug: p.slug,
    name: displayName(p),
    temporaryName: !p.officialName,
    price: priceLabel(p),
    priceAmount: p.price ? p.price.amount : null,
    availability: statusLabel(p) ?? (p.status === "available" ? "Available" : TBC),
    purchasable: isPurchasable(p) && !!p.sizes,
    sizes: p.sizes ? { labels: p.sizes.labels, demonstration: p.sizes.source === "demonstration" } : null,
    rotation: { manifest: p.world.rotation.manifest, alt: p.world.rotation.alt },
    environment: p.world.environment,
  };
  return (
    <div className={styles.home} data-surface="black">
      {/* Background artwork — concept proof, not final (Rev 04 §03, Rev 05 §03). */}
      <div className={styles.artwork} aria-hidden="true" data-background-proof />
      <CampaignBuild environment={p.world.environment.base} />
      <FlagshipShop product={flagship} />
      <HomeSlideSwipe />
      <ShopNew />
      <CollectionRow />
    </div>
  );
}
