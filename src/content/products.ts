/**
 * Line sheet — Revision 04 §10 (D-075). One canonical record per product.
 *
 * Integrity: only the line sheet's placement, edition and style are used.
 * Working names are the line-sheet descriptors; official names, SKUs,
 * prices, sizes, edition sizes, composition, care and shipping are null
 * ("To be confirmed") until the founder supplies them. Old prices are kept
 * as `historicalPrice` and never displayed. The only real product media is
 * the approved charcoal-grey leather-jacket rotation (jacket-001 assets).
 *
 * Auction figures on the 1/1 pieces are deterministic TEST DATA, labelled
 * on screen — not founder settings and not a live auction (§08).
 *
 * Not published (reconcile with the founder first, §10): graphic T-shirt,
 * measuring-tape button-down, white fur-trim outerwear, sculptural
 * silver-buckle belt (kept below as drafts); the brown textured jacket is
 * an Archive entry (src/content/archive.ts). No Sculpt Leggings; no
 * invented homeware.
 */
import type { AuctionConfig, Product, ProductStatus, ProductWorld, RotationManifest, VideoMedia } from "@/lib/products/types";
import jacketManifest from "@/content/rotation/jacket-001.json";

const jacketRotation: VideoMedia = {
  kind: "video",
  status: "temporary",
  src: "/media/products/jacket-001/jacket-001-rotation.mp4",
  // Frame 1 at WebP q92 (rotation/lg/000, PSNR 45 dB) — same approved still as the lossless
  // poster (D-028), a third of the bytes, for LCP (Phase 05, D-046).
  poster: "/media/products/jacket-001/rotation/lg/000.webp",
  width: 910,
  height: 512,
  // Poster (frame 1) garment extent: y 29–471 of 512 → 0.863 (measured).
  subjectHeightFraction: 0.863,
  // Mean edge tone of the video background (sampled, all frames).
  environment: "#BAD8F0",
  alt: "Leather jacket, rotating",
};

/**
 * Jacket-001 Product World (Phase 03).
 * Environment = Amendment A-01: an elliptical gradient fitted to the measured
 * background field of the approved video (all frames, garment excluded).
 * Fit error: mean < 1 RGB level; frame-edge seams 0.5–1.7 levels mean.
 * Sides feathered 14% (garment never closer than 20.7% of frame width to
 * either side). Top/bottom never feathered — the garment reaches them.
 */
const jacketWorld: ProductWorld = {
  // Approved charcoal-grey rotation, unchanged (Rev 04 §07).
  rotation: {
    manifest: jacketManifest as RotationManifest,
    status: "temporary",
    alt: "Leather jacket. Interactive rotation built from the approved video.",
  },
  environment: {
    base: "#B8D6EC",
    field:
      "radial-gradient(ellipse 25% 33.333% at 50% 50%, #C3DEF5 35%, #C0DEF7 47.8%, #C1DCF4 60.6%, #BFDCF3 73.3%, #BCDAF3 86.1%, #BBD8F1 98.9%, #B8D6EC 111.7%)",
    feather: 0.14,
  },
  sizes: { labels: ["XS", "S", "M", "L", "XL"], source: "demonstration" },
};

/** Products without photography: Chalk environment (Rev 05 §09), labelled placeholder media. */
const pendingWorld: ProductWorld = { environment: { base: "#F1F0EA" }, sizes: null };

const pendingMedia = (subject: string) =>
  ({ kind: "placeholder", status: "placeholder", subject }) as const;

const unknowns = {
  officialName: null,
  sku: null,
  price: null,
  sizes: null,
  composition: null,
  care: null,
  shipping: null,
  archiveDate: null,
} as const;

type Spec = Pick<Product, "slug" | "workingName" | "division" | "edition" | "style" | "status"> &
  Partial<Pick<Product, "group" | "collection" | "historicalPrice" | "auction" | "note" | "dimensions" | "editionSize">>;

const pending = (spec: Spec): Product => ({
  ...unknowns,
  media: pendingMedia(spec.workingName),
  world: pendingWorld,
  ...(spec.edition === "limited" ? { editionSize: null } : {}),
  ...(spec.division === "supply" ? { dimensions: null } : {}),
  ...spec,
});

/** Deterministic prototype auction (TEST DATA — §08 figures are pending). */
const testAuction = (scenario: AuctionConfig["scenario"]): AuctionConfig => ({
  test: true,
  currency: "USD",
  openingBid: 500,
  increment: 25,
  durationMinutes: 7 * 24 * 60,
  extensionMinutes: 2,
  scenario,
});

const auctionStatus = (a: AuctionConfig): ProductStatus =>
  a.scenario.outcome === "open" ? "auction-open" : a.scenario.outcome;

const auctionPiece = (spec: Omit<Spec, "status" | "division" | "edition"> & { auction: AuctionConfig }): Product =>
  pending({ ...spec, division: "exclusive", edition: "one-of-one", status: auctionStatus(spec.auction) });

/** The shared collection of the leather jacket and matching trousers (name pending). */
export const LEATHER_COLLECTION = "leather-collection";

export const products: Product[] = [
  {
    ...unknowns,
    slug: "leather-jacket",
    workingName: "Leather jacket",
    division: "ready-to-wear",
    group: "collection",
    collection: LEATHER_COLLECTION,
    edition: "standard",
    style: "outerwear",
    status: "available",
    note: "First release. Approved charcoal-grey rotation (formerly jacket-001).",
    // Demonstration size run, labelled as such until real sizing arrives.
    sizes: { labels: ["XS", "S", "M", "L", "XL"], source: "demonstration" },
    media: jacketRotation,
    world: jacketWorld,
    stills: [
      {
        kind: "isolated",
        // Technical derivative (D-087): frame 1 of the approved rotation with
        // only the baked light-blue ground removed — garment pixels unchanged.
        src: "/media/products/jacket-001/jacket-001-still-cutout.webp",
        width: 524,
        height: 464,
        alt: "The charcoal-grey distressed leather jacket, front view",
      },
      {
        kind: "on-model",
        src: "/media/campaign/campaign-photo-01-480.webp",
        srcSet: "/media/campaign/campaign-photo-01-480.webp 480w, /media/campaign/campaign-photo-01-720.webp 720w, /media/campaign/campaign-photo-01-910.webp 910w",
        width: 910,
        height: 1418,
        alt: "The leather jacket worn — model in profile against a white tiled wall",
        focus: "50% 28%",
      },
    ],
  },
  pending({ slug: "leather-trousers", workingName: "Leather trousers", division: "ready-to-wear", group: "collection", collection: LEATHER_COLLECTION, edition: "standard", style: "pants", status: "available", note: "Matching the leather jacket." }),
  pending({ slug: "spaghetti-button-down-shirt", workingName: "Spaghetti button-down shirt", division: "ready-to-wear", edition: "standard", style: "tops", status: "available", note: "Not part of the leather collection." }),
  pending({ slug: "baby-ringer-tee", workingName: "Baby ringer tee", division: "ready-to-wear", edition: "standard", style: "tops", status: "available" }),
  pending({ slug: "wool-shimmer-scarf", workingName: "Wool shimmer scarf", division: "ready-to-wear", edition: "standard", style: "accessories", status: "available", note: "Accessories: proposed RTW filter." }),
  pending({ slug: "leather-belt", workingName: "Leather belt", division: "ready-to-wear", edition: "standard", style: "accessories", status: "available", note: "Accessories: proposed RTW filter." }),

  pending({ slug: "waxed-all-over-print-denim", workingName: "Waxed all-over print denim", division: "exclusive", edition: "limited", style: "pants", status: "available" }),
  pending({ slug: "alpaca-wool-hoodie", workingName: "Alpaca wool hoodie", division: "exclusive", edition: "limited", style: "knitwear", status: "available", historicalPrice: { amount: 159, currency: "USD", note: "Historical — not the current price" } }),
  pending({ slug: "printed-donkorduroy", workingName: "Printed Donkorduroy", division: "exclusive", edition: "limited", style: null, status: "available", note: "Style not stated on the line sheet." }),

  auctionPiece({ slug: "wool-turtleneck-sweater", workingName: "Wool turtleneck sweater", style: "knitwear", auction: testAuction({ minutesRemaining: 2 * 24 * 60 + 5 * 60, currentBid: 600, outcome: "open" }) }),
  auctionPiece({ slug: "number-3-wool-sweater", workingName: "Number 3 wool sweater", style: "knitwear", historicalPrice: { amount: 150, currency: "USD", note: "Old price — not current" }, auction: testAuction({ minutesRemaining: 3, currentBid: 525, outcome: "open" }) }),
  auctionPiece({ slug: "wool-yarn-shorts", workingName: "Wool yarn shorts", style: "shorts", historicalPrice: { amount: 120, currency: "USD", note: "Old price — not current" }, auction: testAuction({ minutesRemaining: 0, currentBid: null, outcome: "ended-unsold" }) }),
  auctionPiece({ slug: "waxed-denim-cropped-jacket", workingName: "Waxed denim cropped jacket", style: "outerwear", auction: testAuction({ minutesRemaining: 0, currentBid: 900, outcome: "awaiting-payment" }) }),

  pending({ slug: "dog-bowl-set", workingName: "Dog bowl set", division: "supply", edition: "standard", style: "home", status: "available" }),

  // Coming soon — listed, never purchasable. Division placement proposed (RTW).
  pending({ slug: "womens-leather-pants", workingName: "Women\u2019s leather pants", division: "ready-to-wear", edition: "standard", style: "pants", status: "coming-soon" }),
  pending({ slug: "corset", workingName: "Corset", division: "ready-to-wear", edition: "standard", style: "tops", status: "coming-soon" }),
  pending({ slug: "eagle-eye-ski-bomber", workingName: "Eagle Eye ski bomber", division: "ready-to-wear", edition: "standard", style: "outerwear", status: "coming-soon" }),
  pending({ slug: "ski-dress-pants", workingName: "Ski dress pants", division: "ready-to-wear", edition: "standard", style: "pants", status: "coming-soon" }),

  // To reconcile with the founder — NOT published (§10).
  pending({ slug: "graphic-t-shirt", workingName: "Graphic T-shirt", division: "ready-to-wear", edition: "standard", style: "tops", status: "draft" }),
  pending({ slug: "measuring-tape-button-down", workingName: "Measuring-tape button-down", division: "ready-to-wear", edition: "standard", style: "tops", status: "draft" }),
  pending({ slug: "white-fur-trim-outerwear", workingName: "White fur-trim outerwear", division: "ready-to-wear", edition: "standard", style: "outerwear", status: "draft" }),
  pending({ slug: "sculptural-silver-buckle-belt", workingName: "Sculptural silver-buckle belt", division: "ready-to-wear", edition: "standard", style: "accessories", status: "draft" }),
];

/** Everything a visitor may see in Shop (drafts and archived pieces excluded). */
export const listed = products.filter((p) => p.status !== "draft" && p.status !== "archived");

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export const displayName = (p: Product) => p.officialName ?? p.workingName;

export const isAuction = (p: Product) => !!p.auction;

/** Shop-facing status text. Ended unsold 1/1 is never "sold out". */
export function statusLabel(p: Product): string | null {
  switch (p.status) {
    case "coming-soon":
      return "Coming soon";
    case "sold-out":
      return "Sold out";
    case "auction-open":
      return "Auction open";
    case "auction-closed":
    case "awaiting-payment":
      return "Auction closed";
    case "ended-unsold":
      return "Ended";
    default:
      return null;
  }
}

/** Imagery stays blurred (hover and focus included) for these states. */
export const isBlurred = (p: Product) => p.status === "sold-out" || p.status === "ended-unsold";

export const isPurchasable = (p: Product) => p.status === "available" && !p.auction;

/**
 * Rev 08 Stage 06 (D-114): ONE sale state per product, read by the product
 * page, the homepage flagship and the bag controls, so "Available" is never
 * shown beside a control that cannot be used. A garment is on sale only when
 * it is listed as available AND its sizes exist (Home Supply needs none).
 */
export type SaleState = { canBuy: boolean; label: string; reason?: string };
export function saleState(p: Product): SaleState {
  const status = statusLabel(p);
  if (status) return { canBuy: false, label: status, reason: p.status === "coming-soon" ? "Coming soon — not purchasable" : status };
  if (!isPurchasable(p)) return { canBuy: false, label: TBC, reason: "Not yet available to purchase" };
  if (p.division !== "supply" && !p.sizes) return { canBuy: false, label: "Not yet on sale", reason: "Sizes to be confirmed — not yet purchasable" };
  return { canBuy: true, label: "Available" };
}

/**
 * Rev 07 §10: a product has approved photography to show in an image tile.
 * Products without it stay listed and reachable, but are presented as
 * typographic index entries — never as empty boxes.
 */
export const hasPhotography = (p: Product) =>
  !!p.stills?.some((s) => s.kind === "isolated") || (!!p.media && p.media.status !== "placeholder");

export const money = (amount: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);

export function priceLabel(p: Product): string {
  if (!p.price) return "Price to be confirmed";
  const amount = money(p.price.amount, p.price.currency);
  return p.price.source === "demonstration" ? `${amount} (demonstration)` : amount;
}

export const editionLabel = (p: Product) =>
  p.edition === "one-of-one" ? "1/1" : p.edition === "limited" ? "Limited" : null;

export const TBC = "To be confirmed";
