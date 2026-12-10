/**
 * Collection data — Phase 02.
 *
 * ONE real asset (jacket-001: approved rotation video, temporary garment-only
 * presentation) and SEVEN placeholders. Placeholders are category stand-ins
 * only: no names, prices, materials or stock are invented.
 *
 * Every measurement below is a DEMONSTRATION VALUE (generic flat-lay
 * dimensions for the category), documented in docs/demonstration-values.md.
 * Replace with actual measurements when supplied; set source: "actual".
 */
import type { Product, ProductWorld, RotationManifest, VideoMedia } from "@/lib/products/types";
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
  alt: "Charcoal-grey distressed jacket, rotating",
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
  rotation: {
    manifest: jacketManifest as RotationManifest,
    status: "temporary",
    alt: "Charcoal-grey distressed jacket. Interactive rotation built from the approved video.",
  },
  environment: {
    base: "#B8D6EC",
    field:
      "radial-gradient(ellipse 25% 33.333% at 50% 50%, #C3DEF5 35%, #C0DEF7 47.8%, #C1DCF4 60.6%, #BFDCF3 73.3%, #BCDAF3 86.1%, #BBD8F1 98.9%, #B8D6EC 111.7%)",
    feather: 0.14,
  },
  sizes: { labels: ["XS", "S", "M", "L", "XL"], source: "demonstration" },
};

/** Placeholder products share the architecture on a Glacier environment. */
const placeholderWorld: ProductWorld = {
  environment: { base: "#D9EDFF" },
  sizes: null,
};

const placeholderFigure = (category: string) =>
  ({
    kind: "placeholder",
    status: "placeholder",
    subject: `Assembly figure — model wearing ${category}`,
    note: "Awaiting approved miniature model",
  }) as const;

export const products: Product[] = [
  {
    slug: "jacket-001",
    index: 1,
    kind: "asset",
    name: "Charcoal-grey distressed jacket",
    category: "jacket",
    categoryLabel: "Jacket",
    measurements: { widthCm: 58, heightCm: 68, source: "demonstration", note: "Actual measurements not yet supplied" },
    price: null,
    availability: { state: "unknown" },
    media: jacketRotation,
    figure: { ...jacketRotation, note: "Temporary · garment-only rotation · not a final Assembly figure" },
    world: jacketWorld,
  },
  {
    slug: "placeholder-02",
    index: 2,
    kind: "placeholder",
    name: "Trench coat",
    category: "trench-coat",
    categoryLabel: "Trench coat",
    measurements: { widthCm: 60, heightCm: 118, source: "demonstration" },
    price: null,
    availability: { state: "available", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "Trench coat" },
    figure: placeholderFigure("trench coat"),
    world: placeholderWorld,
  },
  {
    slug: "placeholder-03",
    index: 3,
    kind: "placeholder",
    name: "Trousers",
    category: "trousers",
    categoryLabel: "Trousers",
    measurements: { widthCm: 40, heightCm: 104, source: "demonstration" },
    price: null,
    availability: { state: "available", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "Trousers" },
    figure: placeholderFigure("trousers"),
    world: placeholderWorld,
  },
  {
    slug: "placeholder-04",
    index: 4,
    kind: "placeholder",
    name: "T-shirt",
    category: "t-shirt",
    categoryLabel: "T-shirt",
    measurements: { widthCm: 54, heightCm: 72, source: "demonstration" },
    price: null,
    availability: { state: "available", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "T-shirt" },
    figure: placeholderFigure("T-shirt"),
    world: placeholderWorld,
  },
  {
    slug: "placeholder-05",
    index: 5,
    kind: "placeholder",
    name: "Hoodie",
    category: "hoodie",
    categoryLabel: "Hoodie",
    measurements: { widthCm: 64, heightCm: 70, source: "demonstration" },
    price: null,
    // Demonstrates the approved sold-out treatment (placeholder only).
    availability: { state: "sold-out", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "Hoodie" },
    figure: placeholderFigure("hoodie"),
    world: placeholderWorld,
  },
  {
    slug: "placeholder-06",
    index: 6,
    kind: "placeholder",
    name: "Hat",
    category: "hat",
    categoryLabel: "Hat",
    measurements: { widthCm: 30, heightCm: 16, source: "demonstration" },
    price: null,
    availability: { state: "available", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "Hat" },
    figure: placeholderFigure("hat"),
    world: placeholderWorld,
  },
  {
    slug: "placeholder-07",
    index: 7,
    kind: "placeholder",
    name: "Belt",
    category: "belt",
    categoryLabel: "Belt",
    measurements: { widthCm: 120, heightCm: 4, source: "demonstration", note: "Displayed laid flat, horizontal" },
    price: null,
    availability: { state: "available", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "Belt" },
    figure: placeholderFigure("belt"),
    world: placeholderWorld,
  },
  {
    slug: "placeholder-08",
    index: 8,
    kind: "placeholder",
    name: "Physical object",
    category: "object",
    categoryLabel: "Object",
    measurements: { widthCm: 24, heightCm: 36, source: "demonstration" },
    price: null,
    availability: { state: "available", source: "demonstration" },
    media: { kind: "placeholder", status: "placeholder", subject: "Physical object" },
    figure: placeholderFigure("object"),
    world: placeholderWorld,
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** Labels used wherever a product value is shown. */
export function availabilityLabel(p: Product): string {
  const a = p.availability;
  if (a.state === "unknown") return "Availability to be confirmed";
  const base = a.state === "sold-out" ? "Sold out" : "Available";
  return a.source === "demonstration" ? `${base} — demonstration` : base;
}

export function priceLabel(p: Product): string {
  if (!p.price) return "Price to be confirmed";
  const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: p.price.currency }).format(p.price.amount);
  return p.price.source === "demonstration" ? `${amount} (demonstration)` : amount;
}

export function measurementLabel(p: Product): string {
  const m = p.measurements;
  return `W ${m.widthCm} × H ${m.heightCm} cm`;
}
