/**
 * Typography — Revision 04 §03 (D-073).
 *
 * Selected face: ABC Monument Grotesk (Dinamo), Black / Bold / Medium /
 * Regular. Licensed webfont files have NOT been supplied, and tester fonts
 * must not be extracted. Until they are, the site uses a PRIVATE-PREVIEW
 * FALLBACK: Inter Tight (OFL-1.1, src/fonts/substitutes/LICENSE-*.txt).
 * It is not the approved face and must never be presented as such.
 *
 * When licensed files arrive: keep originals in assets/fonts/ (never in a
 * public repository if the licence forbids it), place web files in
 * src/fonts/licensed/ and swap `src` below (one file per weight: 400, 500,
 * 700, 900). The variable name (--font-primary-face) must stay the same.
 */
import localFont from "next/font/local";

/** Private-preview fallback for ABC Monument Grotesk. Variable wght 100–900. */
export const primaryFace = localFont({
  src: "../fonts/substitutes/inter-tight-latin-wght-normal.woff2",
  variable: "--font-primary-face",
  weight: "100 900",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const fontVariables = primaryFace.variable;
