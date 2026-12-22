/**
 * Typography — Revision 08 Stage 01 (D-109). Supersedes the single-family
 * preview of Revision 07 (D-098).
 *
 * The founder's references (Eurostile Extended Bold / Medium, Cenzo Flare,
 * GT America) have NO licensed files in this project. Legally usable
 * substitutes, each from the official Google Fonts repository
 * (github.com/google/fonts, SIL OFL 1.1), bundled locally as Latin woff2
 * subsets (originals + licences in assets/fonts/<family>/):
 *
 *   heading   Saira Variable   wdth 50–125 · wght 100–900
 *             → main headings (Eurostile Extended Bold ref: 125 % / 700)
 *             → product names (Eurostile Medium ref:        112 % / 500)
 *   editorial Marcellus 400    → editorial headlines (Cenzo Flare ref:
 *             restrained flared terminals)
 *   primary   Archivo Variable → navigation (GT America Medium ref) and body
 *             (GT America Regular ref), normal width
 *
 * Final commercial selection remains open: replace `src` here (keep the
 * variable names) when licensed files are supplied.
 */
import localFont from "next/font/local";

export const primaryFace = localFont({
  src: "../fonts/preview/archivo-latin-wdth-wght.woff2",
  variable: "--font-primary-face",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const headingFace = localFont({
  src: "../fonts/preview/saira-latin-wdth-wght.woff2",
  variable: "--font-heading-face",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "50% 125%" }],
  fallback: ["Arial", "sans-serif"],
});

export const editorialFace = localFont({
  src: "../fonts/preview/marcellus-latin-400.woff2",
  variable: "--font-editorial-face",
  weight: "400",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const fontVariables = [primaryFace.variable, headingFace.variable, editorialFace.variable].join(" ");
