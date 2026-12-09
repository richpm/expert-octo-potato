"use client";

/**
 * Reveal — progressive construction through scrolling (Creative Brief §04
 * "DICH Fashion", §15). Elements settle into place once as they enter.
 *
 * - "rise": weighted upward settle with fade.
 * - "mask": type is uncovered from its baseline (clip-path), no fade —
 *   letters behave like physical objects being placed.
 * Reduced motion: renders in final state, no animation.
 * Content is never hidden without JS (styles are applied in the effect).
 */

import { createElement, useLayoutEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/lib/motion/MotionProvider";
import { duration } from "@/lib/tokens";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  as?: ElementType;
  variant?: "rise" | "mask";
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  id?: string;
};

export function Reveal({ as = "div", variant = "rise", delay = 0, className, style, children, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    const from =
      variant === "mask"
        ? { clipPath: "inset(0% 0% 100% 0%)", yPercent: 18 }
        : { autoAlpha: 0, y: 36 };
    const to =
      variant === "mask"
        ? { clipPath: "inset(-10% -5% -10% -5%)", yPercent: 0 }
        : { autoAlpha: 1, y: 0 };
    const ctx = gsap.context(() => {
      gsap.fromTo(el, from, {
        ...to,
        duration: duration.editorial * 1.25,
        delay,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        clearProps: "clipPath,transform",
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion, variant, delay]);

  return createElement(as, { ref, className, style, id }, children);
}
