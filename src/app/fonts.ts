/**
 * Typography faces.
 *
 * ALL FOUR FACES ARE TEMPORARY SUBSTITUTES (OFL-1.1) — see
 * docs/decision-log.md D-003 and src/fonts/substitutes/LICENSE-*.txt.
 * Do not finalise typography against these. When licensed files for
 * Monument Extended, Editorial New and Neue Montreal are supplied, place them
 * in assets/fonts/ (originals) + src/fonts/licensed/ and swap the `src` below.
 * Variable names (--font-*-face) must stay the same.
 */
import localFont from "next/font/local";

/** Substitute for Monument Extended. Variable wdth 62–125, wght 100–900. */
export const displayFace = localFont({
  src: "../fonts/substitutes/archivo-latin-wdth-normal.woff2",
  variable: "--font-display-face",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  fallback: ["Arial Black", "system-ui", "sans-serif"],
});

/** Substitute for Editorial New Italic. */
export const editorialFace = localFont({
  src: "../fonts/substitutes/instrument-serif-latin-400-italic.woff2",
  variable: "--font-editorial-face",
  weight: "400",
  style: "italic",
  display: "swap",
  fallback: ["Times New Roman", "serif"],
});

/** Substitute for Neue Montreal. Variable wght 100–900. */
export const functionalFace = localFont({
  src: "../fonts/substitutes/inter-tight-latin-wght-normal.woff2",
  variable: "--font-functional-face",
  weight: "100 900",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

/** Restrained monospace for technical annotations. Variable wght 100–800. */
export const technicalFace = localFont({
  src: "../fonts/substitutes/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-technical-face",
  weight: "100 800",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});

export const fontVariables = [
  displayFace.variable,
  editorialFace.variable,
  functionalFace.variable,
  technicalFace.variable,
].join(" ");
