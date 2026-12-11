import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { availabilityLabel, getProduct, measurementLabel, priceLabel, products } from "@/content/products";
import { spreadMedia, spreadSlots } from "@/content/productWorld";
import { defaultMarket } from "@/lib/commerce/market";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { RotationViewer } from "@/components/product/RotationViewer";
import { CloseUp } from "@/components/product/CloseUp";
import { ProductInformation, type InfoGroup } from "@/components/product/ProductInformation";
import { WorldSections, type WorldSection } from "@/components/product/WorldSections";
import { AddToBagPanel } from "@/components/product/AddToBagPanel";
import type { PurchaseSummary } from "@/components/product/PurchasePanel";
import styles from "@/components/product/ProductWorld.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? (p.kind === "placeholder" ? `${p.categoryLabel} (placeholder)` : p.name) : "Product" };
}

const TBC = "To be confirmed";

/**
 * Product page — a continuous editorial spread (Creative Revision 02 §16).
 * 1. The product: name + interactive 360° presentation (preserved).
 * 2. The spread: on-body photography, alternative angles, a natural
 *    material close-up (integrated magnifier) and construction detail.
 * 3. Product information: Product Details · Size & Fit · Shipping & Returns.
 * The floating purchase panel (desktop) / expandable bar (mobile) is kept.
 */
export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const placeholder = p.kind === "placeholder";
  const displayName = placeholder ? p.categoryLabel : p.name;
  const env = p.world.environment;
  const demoSizes = p.world.sizes?.source === "demonstration";
  // Supplied campaign photography where it exists (brief 2026-12-11 §03).
  // Otherwise the approved rotation's first frame stands in for close-up
  // photography (labelled) so the magnifier can be reviewed on real imagery.
  const media = spreadMedia[p.slug];
  const rotationFrame = p.world.rotation
    ? p.world.rotation.manifest.path.replace("{size}", "lg").replace("{index}", "000")
    : undefined;
  const closeUpSrc = media?.closeUp?.src ?? rotationFrame;
  const closeUpIsStandIn = !media?.closeUp && !!rotationFrame;

  const sections: WorldSection[] = [
    { id: "product", label: displayName, background: env.base },
    { id: "spread", label: "Photography", background: "#F1F0EA" },
    { id: "information", label: "Information", background: "#F1F0EA" },
  ];

  const summary: PurchaseSummary = {
    slug: p.slug,
    name: displayName,
    placeholder,
    temporaryName: !placeholder,
    price: priceLabel(p),
    priceAmount: p.price ? p.price.amount : null,
    availability: availabilityLabel(p),
    sizes: p.world.sizes ? { labels: p.world.sizes.labels, demonstration: demoSizes } : null,
    dimensions: measurementLabel(p),
    dimensionsDemonstration: p.measurements.source === "demonstration",
  };

  const info: InfoGroup[] = [
    {
      id: "details",
      title: "Product Details",
      rows: [
        ["Name", placeholder ? "Placeholder product" : `${p.name} — temporary descriptive name`],
        ["Composition", TBC],
        ["Specifications", TBC],
        ["Care", TBC],
      ],
    },
    {
      id: "size-fit",
      title: "Size & Fit",
      rows: [
        ["Sizes", p.world.sizes ? `${p.world.sizes.labels.join(" · ")}${demoSizes ? " — demonstration sizes" : ""}` : TBC],
        ["Measurements", TBC],
        ["Fit", TBC],
        ["Displayed dimensions", `${measurementLabel(p)}${p.measurements.source === "demonstration" ? " — demonstration values" : ""}`],
      ],
    },
    {
      id: "shipping-returns",
      title: "Shipping & Returns",
      rows: [
        ["Shipping", `${TBC}. Prototype market: ${defaultMarket.country} (${defaultMarket.currency}).`],
        ["Returns", TBC],
      ],
    },
  ];

  return (
    <>
      <WorldSections sections={sections}>
        <section id="product" className={`${styles.section} ${styles.product}`} aria-labelledby="product-title" data-surface="glacier">
          <div className={styles.ident}>
            <h1 id="product-title" className={`${styles.name} t-name`}>
              {displayName}
            </h1>
            <p className={styles.status}>
              {placeholder ? "Placeholder product" : "Temporary name · temporary asset"}
            </p>
          </div>
          <div className={styles.exhibit}>
            {p.world.rotation ? (
              <RotationViewer
                manifest={p.world.rotation.manifest}
                alt={p.world.rotation.alt}
                environment={env}
                statusLabel={p.world.rotation.status === "temporary" ? "Temporary asset" : undefined}
              />
            ) : (
              <Placeholder
                subject={`${p.categoryLabel} — 360° presentation`}
                reason="Placeholder product · awaiting approved garment"
                ratio="910 / 512"
                tone="glacier"
                surface="media"
              />
            )}
          </div>
        </section>

        <section id="spread" className={`${styles.section} ${styles.spread}`} aria-label="Photography" data-surface="chalk">
          <ul role="list" className={styles.spreadGrid}>
            {spreadSlots.map((slot) => (
              <li
                key={slot.id}
                className={styles.spreadItem}
                style={{ "--span": slot.span, "--drop": slot.drop ?? 0 } as CSSProperties}
                data-spread-slot={slot.id}
              >
                <Reveal>
                {slot.closeUp ? (
                  <CloseUp
                    src={closeUpSrc}
                    alt={media?.closeUp?.alt ?? `${displayName} — close-up`}
                    ratio={slot.ratio}
                    note={closeUpIsStandIn ? "Temporary — rotation frame stands in for close-up photography" : undefined}
                    placeholderSubject={slot.subject}
                  />
                ) : media?.slots[slot.id] ? (
                  <EditorialPhoto
                    image={media.slots[slot.id]!}
                    sizes={`(max-width: 1023px) 100vw, ${Math.round((slot.span / 12) * 70)}vw`}
                    drift={0}
                    reveal={false}
                  />
                ) : (
                  <Placeholder subject={slot.subject} reason="Awaiting photography" ratio={slot.ratio} surface="media" />
                )}
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section id="information" className={`${styles.section} ${styles.information}`} aria-labelledby="information-title" data-surface="chalk">
          <h2 id="information-title" className="visually-hidden">
            Product information
          </h2>
          <ProductInformation groups={info} />
          <p className={styles.back}>
            <Link href="/collection">Collection</Link>
            <Link href="/shop">Shop</Link>
          </p>
        </section>
      </WorldSections>
      <AddToBagPanel product={summary} />
    </>
  );
}
