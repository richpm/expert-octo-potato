/**
 * Homepage flagship — Revision 07 §07 (supersedes Rev 06 §03 placement):
 * after the collection offerings, an interactive exhibition where the
 * garment can be bought.
 *
 * Shares its parts with the product page: the RotationViewer on the
 * transparent-ground frames (drag on desktop, swipe on touch, keyboard on
 * the hairline scrubber, accessible Pause) and the inline PurchasePanel
 * (name, price, availability, sizes, size guide, Add to Bag through the
 * prototype bag, drawer confirmation). No degree readouts, no boxed
 * controls. Nothing invented: unknowns stay "To be confirmed".
 */
import Link from "next/link";
import type { ProductEnvironment, RotationManifest } from "@/lib/products/types";
import type { PurchaseSummary } from "@/components/product/PurchasePanel";
import { RotationViewer } from "@/components/product/RotationViewer";
import { AddToBagPanel } from "@/components/product/AddToBagPanel";
import styles from "./FlagshipShop.module.css";

export type FlagshipProduct = {
  summary: PurchaseSummary;
  kicker: string;
  rotation: { manifest: RotationManifest; alt: string };
  environment: ProductEnvironment;
};

export function FlagshipShop({ product: p }: { product: FlagshipProduct }) {
  return (
    <section id="flagship" tabIndex={-1} className={styles.flagship} aria-label={p.summary.name} data-surface="chalk" data-flagship>
      <div className={styles.viewer}>
        <RotationViewer
          manifest={p.rotation.manifest}
          alt={p.rotation.alt}
          environment={p.environment}
          ground="transparent"
          sizes="(min-width: 1024px) 62vw, 100vw"
          className={styles.rotation}
        />
      </div>
      <div className={styles.info} data-flagship-info>
        <AddToBagPanel product={p.summary} layout="inline" nameAs="h2" kicker={p.kicker}>
          <Link href={`/product/${p.summary.slug}`} className={styles.more} data-flagship-product-link>
            View product details
          </Link>
        </AddToBagPanel>
      </div>
    </section>
  );
}
