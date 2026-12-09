import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { availabilityLabel, getProduct, measurementLabel, priceLabel, products } from "@/content/products";
import { productWorldCopy } from "@/content/productWorld";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { RotationViewer } from "@/components/product/RotationViewer";
import { MaterialLens } from "@/components/product/MaterialLens";
import { MaterialTypography } from "@/components/product/MaterialTypography";
import { Deconstructed } from "@/components/product/Deconstructed";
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
  return { title: p ? (p.kind === "placeholder" ? `Placeholder · ${p.categoryLabel}` : p.name) : "Product" };
}

/**
 * Product World (Phase 03) — one reusable architecture for every product.
 * 01 The Artwork (Living Artwork) → 02 Under the Surface → 03 Construction &
 * Form (Experimental Laboratory) → 04 Product Information.
 */
export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const placeholder = p.kind === "placeholder";
  const displayName = placeholder ? p.categoryLabel : p.name;
  const [lead, ...rest] = displayName.split(" ");
  const env = p.world.environment;
  const copy = productWorldCopy;

  const sections: WorldSection[] = [
    { id: "artwork", number: "01", label: "The Artwork", background: env.base },
    { id: "under-the-surface", number: "02", label: "Under the Surface", background: "#D9EDFF" },
    { id: "construction", number: "03", label: "Construction & Form", background: "#F1F0EA" },
    { id: "information", number: "04", label: "Product Information", background: "#F1F0EA" },
  ];

  const summary: PurchaseSummary = {
    slug: p.slug,
    name: displayName,
    placeholder,
    temporaryName: !placeholder,
    price: priceLabel(p),
    priceAmount: p.price ? p.price.amount : null,
    availability: availabilityLabel(p),
    sizes: p.world.sizes ? { labels: p.world.sizes.labels, demonstration: p.world.sizes.source === "demonstration" } : null,
    dimensions: measurementLabel(p),
    dimensionsDemonstration: p.measurements.source === "demonstration",
  };

  const facts: [string, string][] = [
    ["Name", placeholder ? `${p.categoryLabel} — placeholder product` : `${p.name} (temporary descriptive name)`],
    ["Price", priceLabel(p)],
    ["Availability", availabilityLabel(p)],
    [
      "Sizes",
      p.world.sizes
        ? `${p.world.sizes.labels.join(" · ")}${p.world.sizes.source === "demonstration" ? " — demonstration sizes" : ""}`
        : "To be confirmed",
    ],
    ["Composition", "To be confirmed"],
    ["Care", "To be confirmed"],
    ["Delivery", "To be confirmed · prototype market: United States (USD)"],
    ["Displayed dimensions", `${measurementLabel(p)}${p.measurements.source === "demonstration" ? " — demonstration values" : ""}`],
  ];

  return (
    <>
      <WorldSections sections={sections}>
        {/* 01 — THE ARTWORK · Living Artwork */}
        <section
          id="artwork"
          tabIndex={-1}
          className={`${styles.section} ${styles.artwork}`}
          aria-labelledby="artwork-title"
          data-surface="glacier"
        >
          <p className={`${styles.kicker} t-annotation`}>01 — The Artwork</p>
          <h1 id="artwork-title" className={styles.srOnly}>
            {displayName}
          </h1>
          {rest.length > 0 && (
            <p className={`${styles.artLead} t-editorial`} aria-hidden="true">
              {lead}
            </p>
          )}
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
                subject={`${p.categoryLabel} — rotating presentation`}
                reason="Placeholder product · awaiting approved garment"
                ratio="910 / 512"
                tone="glacier"
                surface="media"
              />
            )}
          </div>
          <p className={styles.artMain} aria-hidden="true">
            {rest.length > 0 ? rest.join(" ") : lead}
          </p>
          <ul className={`${styles.tags} t-annotation`}>
            {placeholder ? <li>Placeholder product</li> : <li>Temporary name (D-031)</li>}
            <li>/product/{p.slug}</li>
          </ul>
        </section>

        {/* 02 — UNDER THE SURFACE · Experimental Laboratory */}
        <section
          id="under-the-surface"
          tabIndex={-1}
          className={`${styles.section} ${styles.lab}`}
          aria-labelledby="surface-title"
          data-surface="glacier"
        >
          <p className={`${styles.kicker} t-annotation`}>02 — Under the Surface</p>
          <h2 id="surface-title" className={styles.sectionTitle}>
            Under the <span className="t-editorial">Surface</span>
          </h2>
          <div className={styles.labGrid}>
            <div className={styles.lensCol}>
              <MaterialLens details={copy.lensDetails} />
            </div>
            <div className={styles.notesCol}>
              <p className={styles.note}>{copy.surfaceIntro}</p>
              <dl className={styles.specList}>
                <div>
                  <dt className="t-annotation">Composition</dt>
                  <dd>To be confirmed</dd>
                </div>
                <div>
                  <dt className="t-annotation">Surface finish</dt>
                  <dd>To be confirmed</dd>
                </div>
                <div>
                  <dt className="t-annotation">Material photography</dt>
                  <dd>Not yet supplied</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className={styles.typeBlock}>
            <p className={`${styles.kicker} t-annotation`}>Material Typography</p>
            <MaterialTypography word={p.categoryLabel} />
          </div>
        </section>

        {/* 03 — CONSTRUCTION & FORM */}
        <section
          id="construction"
          tabIndex={-1}
          className={`${styles.section} ${styles.construction}`}
          aria-labelledby="construction-title"
          data-surface="chalk"
        >
          <p className={`${styles.kicker} t-annotation`}>03 — Construction &amp; Form</p>
          <h2 id="construction-title" className={styles.sectionTitle}>
            Construction <span className="t-editorial">&amp;</span> Form
          </h2>
          <div className={styles.designNotes}>
            <Placeholder
              subject="Experimental design decisions"
              reason="Awaiting founder copy and documentation"
              ratio="5 / 2"
            />
          </div>
          <Deconstructed slots={copy.deconstructionSlots} />
          <div className={styles.fitGrid}>
            <Placeholder subject="Fit — actual photography, garment worn" reason="Awaiting photography" ratio="4 / 5" />
            <Placeholder subject="Movement — actual video, garment in motion" reason="Awaiting video" ratio="16 / 9" />
          </div>
        </section>

        {/* 04 — PRODUCT INFORMATION */}
        <section
          id="information"
          tabIndex={-1}
          className={`${styles.section} ${styles.information}`}
          aria-labelledby="information-title"
          data-surface="chalk"
        >
          <p className={`${styles.kicker} t-annotation`}>04 — Product Information</p>
          <h2 id="information-title" className={styles.infoTitle}>
            Product Information
          </h2>
          <dl className={styles.facts}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="t-annotation">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.back}>
            <Link href="/collection">The Assembly</Link>
            <Link href="/shop">Shop</Link>
          </p>
        </section>
      </WorldSections>
      <AddToBagPanel product={summary} />
    </>
  );
}
