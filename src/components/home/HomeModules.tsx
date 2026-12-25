/**
 * Homepage modules — Revision 08 Stage 04 order:
 *   landing (HomeLanding) → Slide Swipe → Shop New → Collection →
 *   flagship (FlagshipShop) → footer.
 * Slide Swipe (D-113): the campaign's editorial sequence, continuing the
 * landing reveal — approved photographs and unaltered film stills only (no
 * discontinued brown-jacket photograph). It is the only photography that
 * exists; collection photography replaces it here when supplied.
 * Shop New / Collection (D-112): the shared image-led grid (Catalogue,
 * controls off); garments awaiting photography show their typographic plate
 * in the same square. The flagship jacket is NOT repeated in either.
 * Home Supply is withheld from the homepage. Nothing invented.
 */
import Link from "next/link";
import { LEATHER_COLLECTION, displayName, editionLabel, getProduct, listed, statusLabel } from "@/content/products";
import { whiteOutfit, srcSet } from "@/content/campaign";
import { Catalogue } from "@/components/catalogue/Catalogue";
import { SlideSwipe, type SlideItem } from "@/components/swipe/SlideSwipe";
import styles from "./HomeModules.module.css";

export const FLAGSHIP_SLUG = "leather-jacket";

/*
 * Revision 09 §03: the leather set appears ONLY in the entrance and the
 * flagship. Shop New and Collection therefore exclude the leather
 * collection; Collection explores the Exclusive pieces (1/1, Limited).
 */
const others = listed.filter((p) => p.slug !== FLAGSHIP_SLUG && p.collection !== LEATHER_COLLECTION && p.division !== "supply");
const shopNewItems = others.filter((p) => p.division === "ready-to-wear" && p.status === "available").slice(0, 4);
const collectionItems = others.filter((p) => p.division === "exclusive").slice(0, 8);

/**
 * Slide Swipe (Revision 09 §06): each frame introduces a different garment,
 * alternating full-length / environment / product / accessory / detail /
 * silhouette. Every approved photograph shows the leather jacket, so — to
 * avoid repeating it — each frame is that garment's typographic plate,
 * linked to its product, in the proportion its photograph will take. The
 * shot needed is named only in the private layout preview (?preview=layout)
 * and in docs/revision-09-record.md (shoot list). Supplied photographs
 * replace plates without layout changes (set `photo`).
 */
type Frame = { slug: string; shot: string; ratio: number; photo?: { src: string; srcSet?: string; width: number; height: number; alt: string } };
const frames: Frame[] = [
  { slug: "spaghetti-button-down-shirt", shot: "Full-length look · daylight · portrait 2:3", ratio: 2 / 3 },
  { slug: "waxed-all-over-print-denim", shot: "Environmental, wide · daylight · landscape 3:2", ratio: 3 / 2 },
  { slug: "number-3-wool-sweater", shot: "Isolated product still · Chalk · square", ratio: 1 },
  { slug: "wool-shimmer-scarf", shot: "Accessory, worn · close · portrait 4:5", ratio: 4 / 5 },
  { slug: "alpaca-wool-hoodie", shot: "Material detail · macro · landscape 5:4", ratio: 5 / 4 },
  { slug: "baby-ringer-tee", shot: "Silhouette against a wall · portrait 2:3", ratio: 2 / 3 },
];

export function HomeSlideSwipe() {
  const sizes = "(max-width: 899px) 82vw, 60vw";
  const items: SlideItem[] = frames.flatMap((f) => {
    const p = getProduct(f.slug);
    if (!p) return [];
    const name = displayName(p);
    return [
      {
        key: f.slug,
        ratio: f.ratio,
        href: `/product/${p.slug}`,
        // Plates name themselves (visible text = accessible name); photographs use their alt.
        label: f.photo ? name : undefined,
        media: f.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={f.photo.src} srcSet={f.photo.srcSet} sizes={sizes} alt={f.photo.alt} width={f.photo.width} height={f.photo.height} loading="lazy" decoding="async" />
        ) : (
          <span className={styles.plate} data-swipe-plate data-shot={f.shot}>
            <span className={styles.plateKicker}>{editionLabel(p) ?? "Ready-to-wear"}</span>
            <span className={styles.plateName}>{name}</span>
            <span className={styles.plateMeta}>{statusLabel(p) ?? "View the piece"}</span>
          </span>
        ),
      },
    ];
  });
  // The white outfit photograph (awaiting) joins once supplied — not leather.
  if (whiteOutfit.status === "supplied") {
    items.splice(3, 0, {
      key: whiteOutfit.id,
      ratio: whiteOutfit.width / whiteOutfit.height,
      media: (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={whiteOutfit.src[0].url} srcSet={srcSet(whiteOutfit)} sizes={sizes} alt={whiteOutfit.alt} width={whiteOutfit.width} height={whiteOutfit.height} loading="lazy" decoding="async" />
      ),
    });
  }
  if (!items.length) return null;
  return (
    <section aria-labelledby="swipe-title" className={styles.swipeSection} data-home-swipe>
      <h2 id="swipe-title" className="visually-hidden">
        Pieces
      </h2>
      <SlideSwipe items={items} variant="editorial" ariaLabel="Pieces" pin={items.length >= 3} className={styles.swipe} />
    </section>
  );
}

/** One heading system for both homepage shopping sections (Rev 09 §07). */
function SectionHead({ id, title, href, link, count }: { id: string; title: string; href: string; link: string; count: number }) {
  return (
    <div className={styles.head}>
      <h2 id={id} className={`${styles.title} t-section`}>
        {title}
        <span className={styles.titleCount} aria-label={`, ${count} pieces`}>
          {count}
        </span>
      </h2>
      <Link href={href} className={styles.headLink}>
        {link}
      </Link>
    </div>
  );
}

export function ShopNew() {
  return (
    <section className={styles.section} aria-labelledby="shop-new" data-shop-new>
      <SectionHead id="shop-new" title="Shop New" href="/shop/ready-to-wear" link="Ready-to-wear" count={shopNewItems.length} />
      <Catalogue products={shopNewItems} layout="all" label="New" controls={false} />
    </section>
  );
}

export function CollectionRow() {
  return (
    <section className={styles.section} aria-labelledby="collection-title" data-collection>
      <SectionHead id="collection-title" title="Collection" href="/shop/exclusive" link="1/1 and Limited" count={collectionItems.length} />
      <Catalogue products={collectionItems} layout="all" label="Collection" controls={false} />
    </section>
  );
}

/**
 * Closing exploration (Revision 09 §03 item 7): three quiet routes on from
 * the flagship — the Archive, the 1/1 pieces, Information. The collection
 * identifier AGAINST THE GRAIN appears here once, small (Rev 09 §08; the
 * founder's latest instruction, D-121 — supersedes the internal-only note).
 */
export function HomeExplore() {
  const routes = [
    { href: "/archive", title: "Archive", note: "Photographs" },
    { href: "/shop/exclusive/one-of-one", title: "1/1", note: "One piece each" },
    { href: "/information", title: "Information", note: "Contact · Shipping · Returns" },
  ];
  return (
    <section className={styles.explore} aria-labelledby="explore-title" data-home-explore>
      <h2 id="explore-title" className={styles.identifier}>
        Against the Grain
      </h2>
      <ul role="list" className={styles.routes}>
        {routes.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className={styles.route} data-explore-route>
              <span className={`${styles.routeTitle} t-section`}>{r.title}</span>
              <span className={styles.routeNote}>{r.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
