/**
 * Design Studies, Archive and Experiments — editorial entries (Phase 04).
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

export type Division = {
  id: "in-development" | "archive" | "experiments";
  label: string;
  href: string;
  /** Creative Brief §13 wording. */
  description: string;
  entries: EditorialEntry[];
};

export const divisions: Division[] = [
  {
    id: "in-development",
    label: "In Development",
    href: "/design-studies/in-development",
    description: "Selected prototypes, sketches, material tests, unfinished experiments and construction studies.",
    entries: [
      ph("dev-01", "photograph", "Prototype", 7, "4 / 3"),
      ph("dev-02", "sketch", "Sketch", 5, "3 / 4", 2),
      ph("dev-03", "material-study", "Material test", 4, "1 / 1", 1),
      ph("dev-04", "technical-annotation", "Construction study", 8, "16 / 9"),
      ph("dev-05", "video", "Unfinished experiment", 6, "16 / 9", 1),
      ph("dev-06", "experimental-typography", "Working typography", 6, "5 / 2"),
    ],
  },
  {
    id: "archive",
    label: "The Archive",
    href: "/archive",
    description: "Previous collections, one-of-one garments, discontinued products and past campaigns.",
    entries: [
      ph("arc-01", "photograph", "Previous collection", 8, "3 / 2"),
      ph("arc-02", "photograph", "One-of-one garment", 4, "3 / 4", 2),
      ph("arc-03", "photograph", "Discontinued product", 5, "4 / 5"),
      ph("arc-04", "video", "Past campaign", 7, "16 / 9", 1),
    ],
  },
  {
    id: "experiments",
    label: "Experiments",
    href: "/design-studies/experiments",
    description: "Physical objects, 3D printing, sculptural work, film and unconventional design projects.",
    entries: [
      ph("exp-01", "photograph", "Physical object", 5, "4 / 5"),
      ph("exp-02", "photograph", "3D printing", 7, "4 / 3", 1),
      ph("exp-03", "photograph", "Sculptural work", 6, "1 / 1", 2),
      ph("exp-04", "video", "Film", 6, "16 / 9"),
      ph("exp-05", "sketch", "Unconventional design project", 8, "21 / 9"),
    ],
  },
];

export const getDivision = (id: Division["id"]) => divisions.find((d) => d.id === id)!;
