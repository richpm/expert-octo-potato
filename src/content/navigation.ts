/**
 * Exhibition directory — working navigation (Technical Brief §05).
 * Labels and order are the approved working set; final hierarchy is subject
 * to founder approval. `phase` marks when the destination is built.
 */

export type DirectoryEntry = {
  id: string;
  label: string;
  href: string;
  /** Technical annotation shown beside the entry. */
  annotation: string;
  /** Short editorial line for the preview pane. Placeholder copy. */
  preview: string;
  phase: "02" | "03" | "04";
};

export const directory: DirectoryEntry[] = [
  {
    id: "collection",
    label: "Collection",
    href: "/collection",
    annotation: "The Assembly",
    preview: "Rotating figure exhibition",
    phase: "02",
  },
  {
    id: "shop",
    label: "Shop",
    href: "/shop",
    annotation: "Catalogue",
    preview: "Proportional product catalogue",
    phase: "02",
  },
  {
    id: "objects",
    label: "Objects",
    href: "/objects",
    annotation: "Physical objects",
    preview: "Commercial physical objects",
    phase: "04",
  },
  {
    id: "design-studies",
    label: "Design Studies",
    href: "/design-studies",
    annotation: "Practice",
    preview: "In Development · Experiments · Archive",
    phase: "04",
  },
  {
    id: "archive",
    label: "Archive",
    href: "/archive",
    annotation: "Permanent record",
    preview: "Previous collections and one-of-one works",
    phase: "04",
  },
  {
    id: "information",
    label: "Information",
    href: "/information",
    annotation: "Customer",
    preview: "Brand and customer information",
    phase: "04",
  },
];
