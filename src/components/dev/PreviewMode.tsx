"use client";

/**
 * Private review mode (Rev 08 Stage 05, D-112): `?preview=layout` marks the
 * document so typographic plates name the photography they are waiting for
 * ("Layout demonstration · photography required"). Kept for the session
 * (sessionStorage) so the founder can browse; `?preview=off` clears it.
 * Never on by default; nothing customer-facing changes without the flag.
 *
 * Rev 09 §07: `?type=b` shows the one typography comparison (System B —
 * Archivo only) for the session; `?type=a` returns to the site's system.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function PreviewMode() {
  const pathname = usePathname();
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("preview");
    if (q === "layout") sessionStorage.setItem("donkor-preview", "layout");
    if (q === "off") sessionStorage.removeItem("donkor-preview");
    if (sessionStorage.getItem("donkor-preview") === "layout") document.documentElement.dataset.preview = "layout";
    else delete document.documentElement.dataset.preview;
    const t = new URLSearchParams(window.location.search).get("type");
    if (t === "b") sessionStorage.setItem("donkor-type", "b");
    if (t === "a") sessionStorage.removeItem("donkor-type");
    const html = document.documentElement;
    if (sessionStorage.getItem("donkor-type") === "b") {
      html.dataset.type = "b";
      document.body.dataset.typeLabel = "B · Archivo only (comparison)";
    } else {
      delete html.dataset.type;
      delete document.body.dataset.typeLabel;
    }
  }, [pathname]);
  return null;
}
