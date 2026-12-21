/**
 * Navigation — Revision 05 §05, §08 (D-081; from Rev 04 D-074).
 * Standalone garments removed (independent RTW garments stay in their style
 * categories); Supply's department is named "Home Supply".
 *
 * One Shop entry with every selling department nested beneath it; Archive
 * and Information are independent and are NOT Shop departments.
 * Department structure follows §06 exactly; Supply is Home Supply only
 * (manufacturing is email-only and has no page).
 *
 * Revision 06 §09: Accessories is listed beneath Ready-to-wear (a sub-view of
 * the same catalogue; the Accessories style filter is kept). Home Supply is
 * withheld from the launch navigation — its route (/shop/supply/home),
 * records and assets are preserved; `supplyDepartment` keeps the entry for
 * future use.
 */

export type NavLink = { id: string; label: string; href: string };
export type ShopDepartment = NavLink & { children?: NavLink[] };

export const shopDepartments: ShopDepartment[] = [
  { id: "all", label: "All", href: "/shop" },
  {
    id: "exclusive",
    label: "Exclusive",
    href: "/shop/exclusive",
    children: [
      { id: "one-of-one", label: "1/1", href: "/shop/exclusive/one-of-one" },
      { id: "limited", label: "Limited", href: "/shop/exclusive/limited" },
    ],
  },
  {
    id: "ready-to-wear",
    label: "Ready-to-wear",
    href: "/shop/ready-to-wear",
    children: [
      { id: "collections", label: "Collections", href: "/shop/ready-to-wear/collections" },
      { id: "accessories", label: "Accessories", href: "/shop/ready-to-wear/accessories" },
    ],
  },
];

/** Withheld from the launch navigation (Rev 06 §09) — preserved, not shown. */
export const supplyDepartment: ShopDepartment = {
  id: "supply",
  label: "Supply",
  href: "/shop/supply/home",
  children: [{ id: "home-supply", label: "Home Supply", href: "/shop/supply/home" }],
};

/** Independent primary entries beside Shop. */
export const primaryLinks: NavLink[] = [
  { id: "archive", label: "Archive", href: "/archive" },
  { id: "information", label: "Information", href: "/information" },
];
