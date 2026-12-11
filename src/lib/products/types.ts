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
   * Used to map the garment (not the frame) to the physical display scale.
   * Measured, not estimated — see docs/asset-manifest.md.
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

export type Category =
  | "jacket"
  | "trench-coat"
  | "hoodie"
  | "t-shirt"
  | "trousers"
  | "hat"
  | "belt"
  | "home";

export type Product = {
  slug: string;
  /** Exhibition index, 1-based. */
  index: number;
  /** "asset" = real approved asset (temporary presentation); "placeholder" = no product yet. */
  kind: "asset" | "placeholder";
  /** Display name. Placeholders use their category only — never an invented name. */
  name: string;
  category: Category;
  categoryLabel: string;
  measurements: Measurements;
  price: Price;
  availability: Availability;
  /** Catalogue / product-page media. */
  media: Media;
  /** The Assembly figure. Permanent direction: miniature realistic human models. */
  figure: Media & { note: string };
  /** Product World configuration (Phase 03). */
  world: ProductWorld;
  /** Authentic enlarged garment texture for the Collection lineup (Rev 02 §14). Absent until supplied. */
  texture?: string;
};
