import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TBC, displayName, editionLabel, getProduct, isPurchasable, listed, priceLabel, statusLabel } from "@/content/products";
import type { Product } from "@/lib/products/types";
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
import { ProductStill } from "@/components/product/ProductStill";
import { CompactPurchase } from "@/components/product/CompactPurchase";
import { AuctionPanel } from "@/components/auction/AuctionPanel";
import { AuctionBlur } from "@/components/auction/AuctionBlur";
import type { PurchaseSummary } from "@/components/product/PurchasePanel";
import styles from "@/components/product/ProductWorld.module.css";
import page from "@/components/product/ProductPage.module.css";

type Params = { params: Promise<{ slug: string }> };

/** One canonical record and URL per listed product (Rev 04 §07). */
export function generateStaticParams() {
  return listed.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return { title: p ? displayName(p) : "Product" };
}

const shippingRow = (p: Product): [string, string] => [
  "Shipping",
  p.shipping ?? `${TBC}. Prototype market: ${defaultMarket.country} (${defaultMarket.currency}).`,
];

/** Expandable information (§07). No fabric-origin field. Missing data stays pending. */
function information(p: Product): InfoGroup[] {
  const groups: InfoGroup[] = [
    {
      id: "details",
      title: "Product Details",
      rows: [
        ["Name", p.officialName ?? `${p.workingName} — working name`],
        ["Composition", p.composition ?? TBC],
      ],
    },
    p.division === "supply"
      ? { id: "dimensions", title: "Dimensions", rows: [["Dimensions", p.dimensions ?? TBC]] }
      : {
          id: "size-fit",
          title: "Size & Fit",
          rows: [
            ["Sizes", p.sizes ? `${p.sizes.labels.join(" · ")}${p.sizes.source === "demonstration" ? " — demonstration sizes" : ""}` : TBC],
            ["Measurements", TBC],
            ["Fit", TBC],
          ],
        },
    { id: "care", title: "Care", rows: [["Care", p.care ?? TBC]] },
    { id: "shipping-returns", title: "Shipping & Returns", rows: [shippingRow(p), ["Returns", TBC]] },
  ];
  if (p.edition !== "standard") {
    groups.push({
      id: "edition",
      title: "Edition",
      rows: [
        ["Edition", p.edition === "one-of-one" ? "1/1 — one piece" : "Limited — finite quantity, no restock"],
        ...(p.edition === "limited" ? ([["Edition size", p.editionSize != null ? String(p.editionSize) : TBC]] as [string, string][]) : []),
      ],
    });
  }
  return groups;
}

export default async function ProductPage({ params }: Params) {
  const p = getProduct((await params).slug);
  if (!p || p.status === "draft" || p.status === "archived") notFound();
  if (p.division === "ready-to-wear") return <ReadyToWear p={p} />;
  if (p.division === "supply") return <SupplyHome p={p} />;
  return <Exclusive p={p} />;
}

/* ---- Exclusive: large editorial photography, no rotation, minimal ------- */
function Exclusive({ p }: { p: Product }) {
  const name = displayName(p);
  const status = statusLabel(p);
  return (
    <article className={page.page} data-surface="chalk" data-product-variant="exclusive" data-status={p.status}>
      <AuctionBlur slug={p.slug} config={p.auction} fallback={p.status === "ended-unsold" || p.status === "sold-out"} className={page.media}>
        <Placeholder subject={`${name} — editorial photograph`} reason="Awaiting photography" ratio="1 / 1" surface="chalk" />
        <Placeholder subject={`${name} — detail`} reason="Awaiting photography" ratio="1 / 1" surface="chalk" />
      </AuctionBlur>
      <aside className={page.aside}>
        <h1 className={`${page.name} t-name`}>{name}</h1>
        <p className={`${page.meta} t-price`}>
          <span>{editionLabel(p)}</span>
          {status && !p.auction ? <span>{status}</span> : null}
          {!p.auction && !status ? <span>{priceLabel(p)}</span> : null}
        </p>
        {p.auction ? (
          <AuctionPanel slug={p.slug} config={p.auction} />
        ) : (
          <details className={page.purchase}>
            <summary>Purchase</summary>
            <p>{p.sizes ? "Select a size" : "Sizes to be confirmed"}</p>
            <p className="t-annotation">Not yet available to purchase in this preview.</p>
          </details>
        )}
        <ProductInformation groups={information(p)} />
        <p className={page.back}>
          <Link href={p.edition === "one-of-one" ? "/shop/exclusive/one-of-one" : "/shop/exclusive/limited"}>
            Exclusive · {editionLabel(p)}
          </Link>
        </p>
      </aside>
    </article>
  );
}

/* ---- Home Supply (Rev 05 §08): shop-first, compact purchase ----------------------- */
function SupplyHome({ p }: { p: Product }) {
  const name = displayName(p);
  return (
    <article className={page.page} data-surface="chalk" data-product-variant="supply">
      <div className={page.mediaSingle}>
        <ProductStill product={p} priority />
      </div>
      <aside className={page.aside}>
        <h1 className={`${page.name} t-name`}>{name}</h1>
        <dl className={page.facts}>
          <div>
            <dt>Price</dt>
            <dd className="t-price">{priceLabel(p)}</dd>
          </div>
          <div>
            <dt>Dimensions</dt>
            <dd>{p.dimensions ?? TBC}</dd>
          </div>
          <div>
            <dt>Materials</dt>
            <dd>{p.composition ?? TBC}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>{p.shipping ?? TBC}</dd>
          </div>
        </dl>
        {isPurchasable(p) ? (
          <CompactPurchase slug={p.slug} name={name} unitPrice={p.price ? p.price.amount : null} className={page.add} />
        ) : (
          <p className="t-price">{statusLabel(p)}</p>
        )}
        <ProductInformation groups={information(p)} />
        <p className={page.back}>
          <Link href="/shop/supply/home">Home Supply</Link>
        </p>
      </aside>
    </article>
  );
}

/* ---- Ready-to-wear: 360° (real media only), photography, panel beside -- */
function ReadyToWear({ p }: { p: Product }) {
  const name = displayName(p);
  const env = p.world.environment;
  const demoSizes = p.world.sizes?.source === "demonstration" || p.sizes?.source === "demonstration";
  const media = spreadMedia[p.slug];
  const rotationFrame = p.world.rotation ? p.world.rotation.manifest.path.replace("{size}", "lg").replace("{index}", "000") : undefined;
  const closeUpSrc = media?.closeUp?.src ?? rotationFrame;
  const closeUpIsStandIn = !media?.closeUp && !!rotationFrame;
  const purchasable = isPurchasable(p) && !!p.sizes;

  const sections: WorldSection[] = [
    { id: "product", label: name, background: env.base },
    { id: "spread", label: "Photography", background: "#F1F0EA" },
    { id: "information", label: "Information", background: "#F1F0EA" },
  ];

  const summary: PurchaseSummary = {
    slug: p.slug,
    name,
    placeholder: !purchasable,
    unavailableReason: p.status === "coming-soon" ? "Coming soon — not purchasable" : p.status === "sold-out" ? "Sold out" : undefined,
    temporaryName: !p.officialName,
    price: priceLabel(p),
    priceAmount: p.price ? p.price.amount : null,
    availability: statusLabel(p) ?? (p.status === "available" ? "Available" : TBC),
    sizes: p.sizes ? { labels: p.sizes.labels, demonstration: demoSizes } : null,
    dimensions: TBC,
    dimensionsDemonstration: false,
  };

  return (
    <>
      <WorldSections sections={sections}>
        <section id="product" className={`${styles.section} ${styles.product}`} aria-labelledby="product-title" data-surface="media" data-product-variant="rtw">
          <div className={styles.ident}>
            <h1 id="product-title" className={`${styles.name} t-name`}>
              {name}
            </h1>
            <p className={styles.status}>{statusLabel(p) ?? "Ready-to-wear"}</p>
          </div>
          <div className={styles.exhibit}>
            {p.world.rotation ? (
              <RotationViewer manifest={p.world.rotation.manifest} alt={p.world.rotation.alt} environment={env} />
            ) : (
              <ProductStill product={p} priority className={page.rtwStill} />
            )}
          </div>
        </section>

        <section id="spread" className={`${styles.section} ${styles.spread}`} aria-label="Photography" data-surface="chalk">
          <ul role="list" className={styles.spreadGrid}>
            {spreadSlots.map((slot) => (
              <li key={slot.id} className={styles.spreadItem} style={{ "--span": slot.span, "--drop": slot.drop ?? 0 } as CSSProperties} data-spread-slot={slot.id}>
                <Reveal>
                  {slot.closeUp && closeUpSrc ? (
                    <CloseUp
                      src={closeUpSrc}
                      alt={media?.closeUp?.alt ?? `${name} — close-up`}
                      ratio={slot.ratio}
                      note={closeUpIsStandIn ? "Temporary — rotation frame stands in for close-up photography" : undefined}
                      placeholderSubject={slot.subject}
                    />
                  ) : media?.slots[slot.id] ? (
                    <EditorialPhoto image={media.slots[slot.id]!} sizes={`(max-width: 1023px) 100vw, ${Math.round((slot.span / 12) * 70)}vw`} drift={0} reveal={false} />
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
          <ProductInformation groups={information(p)} />
          <p className={styles.back}>
            <Link href={p.group === "collection" ? "/shop/ready-to-wear/collections" : "/shop/ready-to-wear"}>Ready-to-wear</Link>
            <Link href="/shop">Shop</Link>
          </p>
        </section>
      </WorldSections>
      <AddToBagPanel product={summary} />
    </>
  );
}
