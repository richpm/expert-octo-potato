/**
 * JS mirror of src/styles/tokens.css for values needed in scripts
 * (GSAP timelines, Lenis). Keep both files in sync.
 */

/** Revision 05 palette (§03): Glacier Blue removed, Burgundy added. */
export const colors = {
  black: "#000000", // Phantom Black
  chalk: "#F1F0EA",
  donkorBlue: "#0066ED", // final — D-015
  glacier: "#D9EDFF",
  burgundy: "#6B303B",
  industrialSilver: "#B5B5B5",
  // Revision 07 neutrals (D-099) — not brand colours.
  white: "#FFFFFF",
  greyInk: "#66655F",
  greyMist: "#9A9995",
  ruleLight: "#D8D7D0",
  ruleDark: "#2A2A2A",
} as const;

/** Durations in seconds (GSAP convention). Starting values, not final. */
export const duration = {
  feedback: 0.2,
  panel: 0.45,
  editorial: 0.8,
} as const;

/**
 * GSAP-compatible easing names. All non-overshooting (matte).
 * "weighted" ≈ CSS --ease-weighted, "settle" ≈ --ease-settle.
 */
export const ease = {
  weighted: "power3.inOut",
  settle: "expo.out",
  depart: "power3.in",
} as const;

export const breakpoints = {
  tablet: 768,
  laptop: 1024,
  desktop: 1440,
} as const;

/** Lenis tuning — heavier, matte scroll. Starting values. */
export const scroll = {
  lerp: 0.085,
  wheelMultiplier: 0.9,
} as const;

