import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Prototype only — never indexed. See CLAUDE.md "Production Protection".
  // Revision 02 (D-058): Objects → Home; Design Studies removed (code kept in Git).
  async redirects() {
    return [
      // Rev 03 §09: Home → Homeware.
      { source: "/objects", destination: "/homeware", permanent: false },
      { source: "/home", destination: "/homeware", permanent: false },
      { source: "/design-studies", destination: "/archive", permanent: false },
      { source: "/design-studies/:path*", destination: "/archive", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
