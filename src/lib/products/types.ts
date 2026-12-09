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

export type Category =
  | "jacket"
  | "trench-coat"
  | "hoodie"
  | "t-shirt"
  | "trousers"
  | "hat"
  | "belt"
  | "object";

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
};
