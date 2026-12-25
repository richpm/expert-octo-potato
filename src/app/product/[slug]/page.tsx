import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TBC, displayName, editionLabel, getProduct, hasPhotography, isPurchasable, listed, priceLabel, saleState, statusLabel } from "@/content/products";
import { styleLabel, type Product } from "@/lib/products/types";
import { spreadMedia, spreadSlots } from "@/content/productWorld";
import { purchaseSummary } from "@/content/purchase";
import { defaultMarket } from "@/lib/commerce/market";
import { EditorialPhoto } from "@/components/media/EditorialPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { RotationViewer } from "@/components/product/RotationViewer";
import { CloseUp } from "@/components/product/CloseUp";
import { ProductInformation, type InfoGroup } from "@/components/product/ProductInformation";
import { WorldSections, type WorldSection } from "@/components/product/WorldSections";
import { AddToBagPanel } from "@/components/product/AddToBagPanel";
import { SaveButton } from "@/components/shop/SaveButton";
import { NotifyMe } from "@/components/shop/NotifyMe";
import { ProductStill } from "@/components/product/ProductStill";
import { CompactPurchase } from "@/components/product/CompactPurchase";
import { AuctionPanel } from "@/components/auction/AuctionPanel";
import { AuctionBlur } from "@/components/auction/AuctionBlur";
import { AuctionPhaseLabel } from "@/components/auction/AuctionSummary";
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
        {/* Rev 07 §10: until editorial photography is approved, the piece is
            presented typographically — never as empty boxes. */}
        <Plate
          kicker={`Exclusive · ${editionLabel(p)}`}
          name={name}
          meta={p.auction ? <AuctionPhaseLabel slug={p.slug} config={p.auction} fallback={status ?? "Auction"} /> : status ?? (p.edition === "one-of-one" ? "One piece" : "Finite quantity")}
        />
      </AuctionBlur>
      <aside className={page.aside}>
        <h1 className={page.name}>{name}</h1>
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
        <Actions p={p} />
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

/** Rev 09 §11–§12: Save (this device) and, for eligible pieces, Notify me. 1/1: Save only. */
function Actions({ p }: { p: Product }) {
  return (
    <div className={page.actions} data-product-actions>
      <SaveButton slug={p.slug} name={displayName(p)} variant="inline" />
      <NotifyMe product={p} variant="button" />
    </div>
  );
}

/**
 * Rev 07 §10: a product without approved photography is presented
 * typographically (division, name, status) — never as an empty box. The
 * record and page stay fully accessible; photography replaces the plate as
 * soon as it is supplied (hasPhotography).
 */
function Plate({ kicker, name, meta }: { kicker: string; name: string; meta: ReactNode }) {
  return (
    <div className={page.plate} data-exhibit-plate>
      <span className={page.plateMeta}>{kicker}</span>
      <span className={page.plateName} aria-hidden="true">
        {name}
      </span>
      <span className={page.plateMeta}>{meta}</span>
    </div>
  );
}

/* ---- Home Supply (Rev 05 §08): shop-first, compact purchase ----------------------- */
function SupplyHome({ p }: { p: Product }) {
  const name = displayName(p);
  return (
    <article className={page.page} data-surface="chalk" data-product-variant="supply">
      <div className={page.mediaSingle}>
        {hasPhotography(p) ? <ProductStill product={p} priority /> : <Plate kicker="Home Supply" name={name} meta={saleState(p).label} />}
      </div>
      <aside className={page.aside}>
        <h1 className={page.name}>{name}</h1>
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
  const media = spreadMedia[p.slug];
  // Rev 07 §10: only approved photography is shown — slots still awaiting a
  // file are omitted (listed in the missing-assets record), never drawn as
  // empty boxes. The rotation frame no longer stands in for a close-up.
  const visibleSlots = spreadSlots.filter((slot) =>
    slot.closeUp ? !!media?.closeUp : media?.slots[slot.id]?.status === "supplied",
  );

  // Rev 07 §08: one Chalk ground for the whole page (no blue product field);
  // the rotation uses the transparent-ground frames (D-100).
  const sections: WorldSection[] = [
    { id: "product", label: name, background: "#F1F0EA" },
    { id: "spread", label: "Photography", background: "#F1F0EA" },
    { id: "information", label: "Information", background: "#F1F0EA" },
  ];

  const summary: PurchaseSummary = purchaseSummary(p);

  return (
    <>
      <WorldSections sections={sections}>
        <section id="product" className={`${styles.section} ${styles.product}`} aria-label={name} data-surface="chalk" data-product-variant="rtw">
          <div className={styles.exhibit}>
            {p.world.rotation ? (
              <RotationViewer
                manifest={p.world.rotation.manifest}
                alt={p.world.rotation.alt}
                environment={env}
                ground="transparent"
                sizes="(min-width: 1024px) 62vw, 100vw"
              />
            ) : (
              hasPhotography(p) ? (
                <ProductStill product={p} priority className={page.rtwStill} />
              ) : (
                <Plate kicker="Ready-to-wear" name={p.style ? styleLabel[p.style] : name} meta={saleState(p).label} />
              )
            )}
          </div>
          <div className={styles.buy}>
            <AddToBagPanel product={summary} layout="inline" nameAs="h1" kicker={saleState(p).canBuy ? "Ready-to-wear" : saleState(p).label}>
              <Actions p={p} />
            </AddToBagPanel>
          </div>
        </section>

        {visibleSlots.length > 0 ? (
        <section id="spread" className={`${styles.section} ${styles.spread}`} aria-label="Photography" data-surface="chalk">
          <ul role="list" className={styles.spreadGrid}>
            {visibleSlots.map((slot) => (
              <li key={slot.id} className={styles.spreadItem} data-spread-slot={slot.id}>
                <Reveal>
                  {slot.closeUp && media?.closeUp ? (
                    <CloseUp src={media.closeUp.src} alt={media.closeUp.alt ?? `${name} — close-up`} ratio={slot.ratio} placeholderSubject={slot.subject} />
                  ) : (
                    <EditorialPhoto image={media!.slots[slot.id]!} sizes="(max-width: 767px) 100vw, 45vw" drift={0} reveal={false} />
                  )}
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
        ) : null}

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
    </>
  );
}
