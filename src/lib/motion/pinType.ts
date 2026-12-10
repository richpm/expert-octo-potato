/**
 * Pin strategy for ScrollTrigger.
 *
 * With Lenis driving a fine pointer, scroll and ScrollTrigger update in the
 * same frame, so "transform" pinning is jitter-free and — unlike switching to
 * position: fixed — never registers as a layout shift (CLS). Native/touch
 * scrolling keeps "fixed", which is the only jitter-free option there.
 */
export function pinType(smoothScroll: boolean): "transform" | "fixed" {
  if (typeof window === "undefined") return "fixed";
  return smoothScroll && window.matchMedia("(pointer: fine)").matches ? "transform" : "fixed";
}
