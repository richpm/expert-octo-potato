/**
 * Campaign photography and film — Initial Photography & Motion Integration
 * (founder brief, 2026-12-11).
 *
 * Every entry points at web derivatives of founder-supplied originals in
 * `assets/campaign/originals/` (see docs/asset-manifest.md). Derivatives are
 * resized only: no grading, retouching, filtering or AI alteration.
 *
 * An entry with `status: "awaiting"` has been named in the brief but not yet
 * received; it renders as a labelled <Placeholder>. To fill it, add the
 * original + derivatives and change it to `status: "supplied"` with `src`.
 *
 * Alt text describes what is visible. No model names, credits, product
 * names or materials beyond the brief's own wording are invented.
 */

export type CampaignImage =
  | {
      status: "supplied";
      id: string;
      /** Largest derivative first is not required; widths are listed explicitly. */
      src: { width: number; url: string }[];
      width: number;
      height: number;
      alt: string;
      /** Optional object-position for responsive cropping (face + garment stay visible). */
      focus?: string;
    }
  | {
      status: "awaiting";
      id: string;
      /** Placeholder subject — what will occupy this slot. */
      subject: string;
      /** Ratio used until the photograph arrives. */
      ratio: string;
    };

const dir = "/media/campaign";

/** Brief §02 Photograph 1 · §03 texture/hardware — original `IMG_9849.jpeg`. */
export const leatherProfile: CampaignImage = {
  status: "supplied",
  id: "leather-profile",
  src: [
    { width: 480, url: `${dir}/campaign-photo-01-480.webp` },
    { width: 720, url: `${dir}/campaign-photo-01-720.webp` },
    { width: 910, url: `${dir}/campaign-photo-01-910.webp` },
  ],
  width: 910,
  height: 1418,
  alt: "Model in profile wearing sunglasses and the distressed grey leather jacket, against a white tiled wall",
};

/** Brief §02 Photograph 3 — original `IMG_9725.jpeg`. */
export const brownJacket: CampaignImage = {
  status: "supplied",
  id: "brown-jacket",
  src: [
    { width: 480, url: `${dir}/campaign-photo-02-480.webp` },
    { width: 800, url: `${dir}/campaign-photo-02-800.webp` },
    { width: 1206, url: `${dir}/campaign-photo-02-1206.webp` },
  ],
  width: 1206,
  height: 1595,
  alt: "Model in a brown textured jacket standing between a roller door and a brick wall at night",
};

/** Brief §02 Photograph 2 · §04 — not yet received. */
export const whiteOutfit: CampaignImage = {
  status: "awaiting",
  id: "white-outfit",
  subject: "Campaign photograph — model in white outfit, seated in a white chair",
  ratio: "4 / 5",
};

/** Brief §01 fallback · §03 silhouette and fit — not yet received. */
export const leatherGarage: CampaignImage = {
  status: "awaiting",
  id: "leather-garage",
  subject: "Campaign photograph — grey leather outfit, crossed arms, garage",
  ratio: "4 / 5",
};

/** Authentic square crop of Photograph 1 (sleeve zip, mesh, pocket, leather) for the close-up magnifier. */
export const leatherCloseUp = {
  src: `${dir}/campaign-photo-01-closeup-460.webp`,
  alt: "Close-up of the leather jacket's sleeve zip, mesh opening and pocket",
};

/**
 * Brief §01 — homepage entrance film (`SSQQD.mp4`). Served copy is the
 * original video stream, remuxed without audio (no re-encode).
 * Poster: the brief asks for the garage photograph; until it arrives the
 * film's own first frame is used (an unaltered frame of the supplied film).
 */
export const entranceFilm = {
  src: `${dir}/campaign-film-01.mp4`,
  width: 960,
  height: 960,
  poster: `${dir}/campaign-film-01-poster.webp`,
  posterIsInterim: true,
  label: "Campaign film — model in the distressed grey leather outfit in a garage",
};

export const srcSet = (img: Extract<CampaignImage, { status: "supplied" }>) =>
  img.src.map((s) => `${s.url} ${s.width}w`).join(", ");
