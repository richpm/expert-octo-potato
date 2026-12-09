"use client";

import { useEffect, useState } from "react";

/**
 * True while the site footer is on screen. Floating product UI (purchase
 * panel, section index) steps aside so it never covers footer navigation.
 */
export function useFooterInView(): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(footer);
    return () => io.disconnect();
  }, []);
  return inView;
}
