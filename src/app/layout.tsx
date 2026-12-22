import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import { MotionProvider } from "@/lib/motion/MotionProvider";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { PreviewMode } from "@/components/dev/PreviewMode";
import { BagPanel } from "@/components/bag/BagPanel";
import { BagToast } from "@/components/bag/BagToast";
import { SiteFooter } from "@/components/layout/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  // Rev 02 / founder answer 2026-12-11: homepage "DONKOR"; functional titles elsewhere.
  title: { default: "DONKOR", template: "%s — DONKOR" },
  description: "DONKOR",
  // Prototype: never indexed (Technical Brief §25).
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Marks JS before first paint so scroll sequences start in their initial state. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js=''" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <PreviewMode />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
          <BagPanel />
          <BagToast />
        </MotionProvider>
      </body>
    </html>
  );
}
