/**
 * Typography — one primary family (Creative Revision 02 §05, D-057).
 *
 * Approved direction: Neue Haas Grotesk (preferred) · Suisse Int'l ·
 * Neue Montreal. No licensed files are available, so the documented legal
 * substitute is Inter Tight (OFL-1.1, src/fonts/substitutes/LICENSE-*.txt).
 *
 * When licensed files are supplied: keep originals in assets/fonts/, place
 * web files in src/fonts/licensed/ and swap `src` below. The variable name
 * (--font-primary-face) must stay the same.
 */
import localFont from "next/font/local";

/** Substitute for Neue Haas Grotesk. Variable wght 100–900. */
export const primaryFace = localFont({
  src: "../fonts/substitutes/inter-tight-latin-wght-normal.woff2",
  variable: "--font-primary-face",
  weight: "100 900",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const fontVariables = primaryFace.variable;
