/**
 * Index — site navigation (Revision 03 §08–§09; Rev 02 §10, D-058).
 * Divisions first (names provisional): Collections, Ready-to-wear, Supply,
 * Homeware; then Shop, Archive, Information. No descriptive annotations.
 */

export type IndexEntry = {
  id: string;
  label: string;
  href: string;
};

export const indexEntries: IndexEntry[] = [
  { id: "collections", label: "Collections", href: "/collection" },
  { id: "ready-to-wear", label: "Ready-to-wear", href: "/ready-to-wear" },
  { id: "supply", label: "Supply", href: "/supply" },
  { id: "homeware", label: "Homeware", href: "/homeware" },
  { id: "shop", label: "Shop", href: "/shop" },
  { id: "archive", label: "Archive", href: "/archive" },
  { id: "information", label: "Information", href: "/information" },
];
