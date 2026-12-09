import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { availabilityLabel, getProduct, measurementLabel, priceLabel, products } from "@/content/products";
import { ExhibitMedia } from "@/components/media/ExhibitMedia";
import styles from "./product.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? (p.kind === "placeholder" ? `Placeholder · ${p.categoryLabel}` : p.name) : "Product" };
}

/**
 * Phase 02 stand-in so every Assembly / catalogue link resolves to a real,
 * shareable URL. The Product World itself is Phase 03.
 */
export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  return (
    <div className={styles.page}>
      <p className="t-annotation">
        /product/{p.slug} · Product World scheduled for Phase 03
      </p>
      <h1 className={`${styles.title} t-display`}>{p.kind === "placeholder" ? p.categoryLabel : p.name}</h1>
      {p.kind === "placeholder" ? (
        <p className={`${styles.flag} t-annotation`}>Placeholder — no DONKOR product exists for this entry yet</p>
      ) : (
        <p className={`${styles.flag} t-annotation`}>Temporary asset — approved garment-only rotation</p>
      )}

      <div className={styles.media}>
        <ExhibitMedia media={p.media} showStatus />
      </div>

      <dl className={styles.facts}>
        <div>
          <dt className="t-annotation">Price</dt>
          <dd>{priceLabel(p)}</dd>
        </div>
        <div>
          <dt className="t-annotation">Availability</dt>
          <dd>{availabilityLabel(p)}</dd>
        </div>
        <div>
          <dt className="t-annotation">Dimensions</dt>
          <dd>
            {measurementLabel(p)}
            {p.measurements.source === "demonstration" ? " — demonstration values" : ""}
          </dd>
        </div>
      </dl>

      <p className={styles.back}>
        <Link href="/collection">The Assembly</Link> · <Link href="/shop">Shop</Link>
      </p>
    </div>
  );
}
