/**
 * Index — site navigation (Creative Revision 02 §10, D-058).
 * Order and labels are founder-approved. No descriptive annotations:
 * the destinations are named, not explained (Rev 02 §06).
 */

export type IndexEntry = {
  id: string;
  label: string;
  href: string;
};

export const indexEntries: IndexEntry[] = [
  { id: "collection", label: "Collection", href: "/collection" },
  { id: "shop", label: "Shop", href: "/shop" },
  { id: "home", label: "Home", href: "/home" },
  { id: "archive", label: "Archive", href: "/archive" },
  { id: "information", label: "Information", href: "/information" },
];
