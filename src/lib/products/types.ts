/**
 * Product data model.
 *
 * Integrity rules (CLAUDE.md "Asset Integrity"):
 * - Nothing here may be invented. Unknown values are `null` and render as
 *   "To be confirmed". Demonstration values carry `source: "demonstration"`
 *   and are always labelled as such in the interface.
 * - `status` distinguishes temporary assets from placeholders. There are no
 *   final assets yet.
 */

export type DataSource = "actual" | "demonstration";

/** Physical form, as photographed/displayed (flat, front view). */
export type Measurements = {
  /** Horizontal extent in cm, as displayed. */
  widthCm: number;
  /** Vertical extent in cm, as displayed. */
  heightCm: number;
  source: DataSource;
  /** Short note on what the values describe. */
  note?: string;
};

export type Availability =
  | { state: "unknown" }
  | { state: "available"; source: DataSource }
  | { state: "sold-out"; source: DataSource };

export type Price = { amount: number; currency: "USD"; source: DataSource } | null;

/**
 * Media descriptor — one shape for video, image sequences and (later) 3D.
 * `status` marks how final the asset is.
 */
export type MediaStatus = "final" | "temporary" | "placeholder";

export type VideoMedia = {
  kind: "video";
  status: MediaStatus;
  src: string;
  poster: string;
  /** Intrinsic pixel size of the video. */
  width: number;
  height: number;
  /**
   * Fraction of the frame height the garment occupies in the poster frame.
   * Measured, not estimated — see docs/asset-manifest.md. Descriptive only:
   * display size never follows physical garment scale (D-090).
   */
  subjectHeightFraction: number;
  /** Measured background tone at the frame edges (product environment). */
  environment: string;
  alt: string;
};

export type ImageSequenceMedia = {
  kind: "image-sequence";
  status: MediaStatus;
  /** printf-style pattern, e.g. /media/x/frame-%03d.webp */
  pattern: string;
  frameCount: number;
  width: number;
  height: number;
  alt: string;
};

export type ModelMedia = {
  kind: "model";
  status: MediaStatus;
  src: string;
  alt: string;
};

export type PlaceholderMedia = {
  kind: "placeholder";
  status: "placeholder";
  /** What is missing, shown to the visitor. */
  subject: string;
};

/**
 * A still photograph of the product (Rev 05 §09). `isolated` = the garment
 * alone (shown on a uniform Chalk square); `on-model` = authentic campaign
 * photograph of the same garment worn (hover / swipe alternate).
 * Authentic photography only — never generated.
 */
export type ProductImage = {
  kind: "isolated" | "on-model";
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
  /** object-position for square cropping (face + garment stay visible). */
  focus?: string;
};

export type Media = VideoMedia | ImageSequenceMedia | ModelMedia | PlaceholderMedia;

/**
 * Interactive rotation built from an angle-selected frame sequence
 * (scripts/assets/extract-rotation-frames.py → src/content/rotation/*.json).
 */
export type RotationManifest = {
  source: string;
  sourceFrames: number;
  uniqueFrames: number;
  stepDeg: number;
  anglesAreEstimates: boolean;
  sizes: { lg: [number, number]; sm: [number, number] };
  /** e.g. /media/x/rotation/{size}/{index}.webp — index is 3-digit. */
  path: string;
  /** Same frames, baked ground removed (technical derivative, D-100). */
  cutoutPath?: string;
  fps: number;
  /** For each source-video frame, the sequence index that represents it. */
  timeline: number[];
  frames: { deg: number; frame: number; estDeg: number }[];
};

/**
 * Product environment (Amendment A-01). The frame's own background is never
 * altered; the page reproduces it around the frame.
 */
export type ProductEnvironment = {
  /** Flat colour beyond the fitted field (outermost measured tone). */
  base: string;
  /**
   * CSS gradient reproducing the measured background field, sized to the
   * frame (applied to a layer 2× frame width, 3× frame height, centred).
   */
  field?: string;
  /** Horizontal edge feather, as a fraction of frame width (sides only). */
  feather?: number;
};

export type ProductWorld = {
  rotation?: { manifest: RotationManifest; status: MediaStatus; alt: string };
  environment: ProductEnvironment;
  /** Demonstration size run, shown labelled as such. Null = not supplied. */
  sizes: { labels: string[]; source: DataSource } | null;
};

/* ==========================================================================
   Revision 04 §06–§10 — one canonical record per product (D-075).
   ========================================================================== */

/** Selling departments under Shop. Archive and Information are not departments. */
export type Division = "exclusive" | "ready-to-wear" | "supply";

/** Exclusive editions. "limited" = finite quantity, never restocked. */
export type Edition = "one-of-one" | "limited" | "standard";

/** Ready-to-wear grouping. Rev 05 §08: "standalone" removed — garments
 *  outside a collection simply have no group. */
export type RtwGroup = "collection";

/** Style — filters are generated from the styles actually present. */
export type Style = "outerwear" | "pants" | "tops" | "knitwear" | "shorts" | "accessories" | "home";

export const styleLabel: Record<Style, string> = {
  outerwear: "Outerwear",
  pants: "Pants",
  tops: "Tops",
  knitwear: "Knitwear",
  shorts: "Shorts",
  accessories: "Accessories",
  home: "Home",
};

/**
 * The ONE authoritative status model (Rev 04 §10).
 * - draft: never listed.
 * - coming-soon: listed, not purchasable.
 * - available / sold-out: fixed-price items. No backorders, waitlists or
 *   restock notices exist.
 * - auction-*: 1/1 only. Paid auctions become `archived`; auctions with no
 *   bids become `ended-unsold` (blurred, never called "sold out").
 * - archived: shown in Archive only.
 */
export type ProductStatus =
  | "draft"
  | "coming-soon"
  | "available"
  | "sold-out"
  | "auction-open"
  | "auction-closed"
  | "awaiting-payment"
  | "ended-unsold"
  | "archived";

/** Per-piece auction configuration (Rev 04 §08). Founder-set; pending until supplied. */
export type AuctionConfig = {
  /** True = deterministic prototype figures, labelled on screen. */
  test: boolean;
  currency: "USD";
  openingBid: number;
  increment: number;
  /** Planned duration in minutes. */
  durationMinutes: number;
  /** Extended close: a bid within this window moves the close to bid + window. */
  extensionMinutes: number;
  /** Prototype scenario: minutes remaining when the page loads (test data only). */
  scenario: {
    minutesRemaining: number;
    /** Highest accepted bid so far, or null for no bids. */
    currentBid: number | null;
    /** Outcome to show once closed. */
    outcome: "open" | "ended-unsold" | "awaiting-payment";
  };
};

export type Pending = null;

export type Product = {
  /** Canonical URL: /product/{slug}. */
  slug: string;
  /** Line-sheet descriptor, used until the official name is supplied. */
  workingName: string;
  /** Official product name — null until supplied by the founder. */
  officialName: string | null;
  sku: string | Pending;
  division: Division;
  edition: Edition;
  /** Ready-to-wear only. */
  group?: RtwGroup;
  /** Shared collection id (e.g. leather jacket + trousers). */
  collection?: string;
  /** null = not stated on the line sheet (no filter generated). */
  style: Style | null;
  status: ProductStatus;
  /** Edition size for limited pieces; null = to be confirmed. */
  editionSize?: number | Pending;
  price: Price;
  /** Old prices are recorded for reference and NEVER displayed as current. */
  historicalPrice?: { amount: number; currency: "USD"; note: string };
  auction?: AuctionConfig;
  sizes: { labels: string[]; source: DataSource } | Pending;
  /** Supply/Home only: physical dimensions. */
  dimensions?: string | Pending;
  composition: string | Pending;
  care: string | Pending;
  shipping: string | Pending;
  archiveDate: string | Pending;
  /** Catalogue / hero media. */
  media: Media;
  /** Rev 05 §09: isolated still on Chalk, then authentic alternates. */
  stills?: ProductImage[];
  /** Product environment and (RTW only) rotation. */
  world: ProductWorld;
  /** Internal line-sheet note (never displayed). */
  note?: string;
};
