import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Prototype only — never indexed. See CLAUDE.md "Production Protection".
  // Revision 04 §06 (D-074): every selling department lives under /shop.
  // Former division routes redirect so earlier preview links keep working.
  async redirects() {
    const supplyHome = "/shop/supply/home";
    return [
      { source: "/shop/supply", destination: supplyHome, permanent: false },
      { source: "/supply", destination: supplyHome, permanent: false },
      { source: "/homeware", destination: supplyHome, permanent: false },
      { source: "/home", destination: supplyHome, permanent: false },
      { source: "/objects", destination: supplyHome, permanent: false },
      { source: "/ready-to-wear", destination: "/shop/ready-to-wear", permanent: false },
      { source: "/collection", destination: "/shop/ready-to-wear/collections", permanent: false },
      // Rev 05 §08: "Standalone garments" removed.
      { source: "/shop/ready-to-wear/standalone", destination: "/shop/ready-to-wear", permanent: false },
      // One canonical record and URL per product (Rev 04 §07).
      { source: "/product/jacket-001", destination: "/product/leather-jacket", permanent: false },
      { source: "/design-studies", destination: "/archive", permanent: false },
      { source: "/design-studies/:path*", destination: "/archive", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
