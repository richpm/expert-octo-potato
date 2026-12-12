/**
 * Homeware (Revision 03 §09) — provisional structure only.
 *
 * Categories are the founder's listed *potential* categories; the catalogue
 * is still being finalised, so every category renders as a labelled
 * placeholder. No products, descriptions or prices are invented.
 */
export type HomewareCategory = {
  id: string;
  label: string;
  /** Optional existing work to visit (e.g. the chandelier proof of concept). */
  link?: { href: string; label: string };
  /** Composition: relative scale (1 = base) and vertical offset step. */
  scale: number;
  drop: number;
  depth: number;
};

export const homewareCategories: HomewareCategory[] = [
  { id: "sculptural", label: "Sculptural household objects", scale: 1.25, drop: 0, depth: 0.6 },
  { id: "functional", label: "Functional design", scale: 0.85, drop: 2, depth: 1.4 },
  {
    id: "lighting",
    label: "Lighting",
    link: { href: "/prototype/chandelier", label: "Chandelier — proof of concept" },
    scale: 1.05,
    drop: 1,
    depth: 0.9,
  },
  { id: "pet", label: "Pet-related household products", scale: 0.8, drop: 3, depth: 1.6 },
  { id: "furniture", label: "Furniture and décor", scale: 1.15, drop: 0.5, depth: 0.7 },
];

export const homewareStatus = "Catalogue being finalised";
