/**
 * Archive — editorial entries (Rev 02 §18: portfolio and historical record,
 * not a shop). Design Studies, In Development and Experiments were removed
 * in Revision 02 (§19); their code is preserved in Git (prototype-v01).
 *
 * Only founder-approved content may be presented as authentic DONKOR work
 * (Tech Brief §18). None has been supplied, so every entry is a labelled
 * placeholder that demonstrates the module type only: no titles, dates or
 * descriptions are invented. Division descriptions are the Creative Brief's.
 */

export type EditorialMedia =
  | "photograph"
  | "video"
  | "sketch"
  | "material-study"
  | "technical-annotation"
  | "experimental-typography";

export const mediaLabel: Record<EditorialMedia, string> = {
  photograph: "Photograph",
  video: "Video",
  sketch: "Sketch",
  "material-study": "Material study",
  "technical-annotation": "Technical annotation",
  "experimental-typography": "Experimental typography",
};

export type EditorialEntry = {
  id: string;
  media: EditorialMedia;
  /** What the slot is for (placeholder copy, never a project title). */
  slot: string;
  /** Approved title — null until supplied. */
  title: string | null;
  /** Approved project date — null until supplied. */
  date: string | null;
  /** Approved description — null until supplied. */
  description: string | null;
  approved: boolean;
  /** Layout: column span of 12 and aspect ratio. */
  span: 4 | 5 | 6 | 7 | 8;
  ratio: string;
  /** Vertical offset step for the asymmetric grid. */
  drop?: 0 | 1 | 2;
};

const ph = (id: string, media: EditorialMedia, slot: string, span: EditorialEntry["span"], ratio: string, drop: EditorialEntry["drop"] = 0): EditorialEntry => ({
  id,
  media,
  slot,
  title: null,
  date: null,
  description: null,
  approved: false,
  span,
  ratio,
  drop,
});

/** Creative Brief §13 wording for the Archive's scope (internal reference, not displayed). */
export const archiveScope = "Previous collections, one-of-one garments, discontinued products and past campaigns.";

/** Only supplied or verified names and dates may replace these (Rev 02 §18). */
export const archiveEntries: EditorialEntry[] = [
  ph("arc-01", "photograph", "Previous collection", 8, "3 / 2"),
  ph("arc-02", "photograph", "One-of-one garment", 4, "3 / 4", 2),
  ph("arc-03", "photograph", "Discontinued product", 5, "4 / 5"),
  ph("arc-04", "video", "Past campaign", 7, "16 / 9", 1),
];
