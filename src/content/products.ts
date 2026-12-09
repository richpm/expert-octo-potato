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
import type { Product, VideoMedia } from "@/lib/products/types";

const jacketRotation: VideoMedia = {
  kind: "video",
  status: "temporary",
  src: "/media/products/jacket-001/jacket-001-rotation.mp4",
  poster: "/media/products/jacket-001/jacket-001-poster.webp",
  width: 910,
  height: 512,
  // Poster (frame 1) garment extent: y 29–471 of 512 → 0.863 (measured).
  subjectHeightFraction: 0.863,
  // Mean edge tone of the video background (sampled, all frames).
  environment: "#BAD8F0",
  alt: "Charcoal-grey distressed jacket, rotating",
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
