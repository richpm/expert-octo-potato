/**
 * Typography — Revision 07 §02 (D-098).
 *
 * The reference faces (Eurostile, Cenzo Flare, GT America) and the earlier
 * selection (ABC Monument Grotesk, D-073) have NO licensed files in this
 * project. Per the founder's Revision 07 instruction the WORKING PREVIEW face
 * is Archivo Variable (Omnibus-Type, SIL OFL 1.1), obtained from the official
 * Google Fonts repository (github.com/google/fonts, ofl/archivo) and bundled
 * locally:
 *   original  assets/fonts/archivo/Archivo-wdth-wght.ttf (+ OFL.txt)
 *   served    src/fonts/preview/archivo-latin-wdth-wght.woff2 — Latin subset,
 *             both variation axes kept: wdth 62–125, wght 100–900
 *   licence   src/fonts/preview/LICENSE-Archivo-OFL.txt
 * Its extended widths stand in for Eurostile's extended, architectural
 * character. Final commercial typography remains open for approval: swap
 * `src` (and the axis ranges) here; the variable name must stay the same.
 *
 * Widths are set with `font-stretch` (percent = wdth axis); the role tokens
 * live in src/styles/tokens.css.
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

export const fontVariables = primaryFace.variable;
