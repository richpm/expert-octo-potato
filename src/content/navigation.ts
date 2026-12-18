/**
 * Navigation — Revision 04 §04, §06 (D-074).
 *
 * One Shop entry with every selling department nested beneath it; Archive
 * and Information are independent and are NOT Shop departments.
 * Department structure follows §06 exactly; Supply is Home Supply only
 * (manufacturing is email-only and has no page).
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
      { id: "rtw-all", label: "All", href: "/shop/ready-to-wear" },
      { id: "collections", label: "Collections", href: "/shop/ready-to-wear/collections" },
      { id: "standalone", label: "Standalone garments", href: "/shop/ready-to-wear/standalone" },
    ],
  },
  {
    id: "supply",
    label: "Supply",
    href: "/shop/supply",
    children: [{ id: "home", label: "Home", href: "/shop/supply/home" }],
  },
];

/** Independent primary entries beside Shop. */
export const primaryLinks: NavLink[] = [
  { id: "archive", label: "Archive", href: "/archive" },
  { id: "information", label: "Information", href: "/information" },
];
