"use client";

/**
 * Global motion foundation.
 *
 * - One animation clock: GSAP's ticker drives Lenis, and Lenis scroll events
 *   update ScrollTrigger. Nothing else should run its own rAF scroll loop.
 * - Lenis is NOT created when:
 *     · the visitor prefers reduced motion (native scroll instead), or
 *     · the route is a "native scroll" route (checkout — Technical Brief §04).
 * - Touch scrolling is always native (syncTouch off).
 * - Any scrollable element inside a dialog/panel should carry
 *   `data-lenis-prevent` so it scrolls natively.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scroll } from "@/lib/tokens";
import { useReducedMotion } from "./useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/** Routes where smooth scrolling must never interfere. */
const NATIVE_SCROLL_ROUTES = ["/checkout"];

type MotionContextValue = {
  reducedMotion: boolean;
  /** True when Lenis is active on this route. */
  smoothScroll: boolean;
  /** Temporarily stop page scroll (e.g. while the directory is open). */
  lockScroll: (locked: boolean) => void;
  scrollTo: (target: number | string | HTMLElement, opts?: { immediate?: boolean }) => void;
};

const MotionContext = createContext<MotionContextValue | null>(null);

export function MotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const [smoothScroll, setSmoothScroll] = useState(false);

  const nativeRoute = NATIVE_SCROLL_ROUTES.some((r) => pathname?.startsWith(r));
  const enableLenis = !reducedMotion && !nativeRoute;

  useEffect(() => {
    if (!enableLenis) {
      setSmoothScroll(false);
      return;
    }

    const lenis = new Lenis({
      lerp: scroll.lerp,
      wheelMultiplier: scroll.wheelMultiplier,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false,
    });
    lenisRef.current = lenis;
    setSmoothScroll(true);

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      setSmoothScroll(false);
    };
  }, [enableLenis]);

  // Reset scroll position on route change (Lenis keeps its own target).
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    ScrollTrigger.refresh();
  }, [pathname]);

  const lockScroll = useCallback((locked: boolean) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  const scrollTo = useCallback<MotionContextValue["scrollTo"]>((target, opts) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { immediate: opts?.immediate });
      return;
    }
    if (typeof target === "number") window.scrollTo({ top: target });
    else {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      el?.scrollIntoView();
    }
  }, []);

  const value = useMemo(
    () => ({ reducedMotion, smoothScroll, lockScroll, scrollTo }),
    [reducedMotion, smoothScroll, lockScroll, scrollTo],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error("useMotion must be used inside <MotionProvider>");
  return ctx;
}
