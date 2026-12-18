"use client";

/**
 * Blurs a 1/1 listing's imagery when its auction ended unsold or payment was
 * not recovered within 24 hours (D-077, D-080). Stays blurred on hover and
 * focus; the wrapper only sets `data-blurred` for the surrounding CSS.
 */
import type { ReactNode } from "react";
import type { AuctionConfig } from "@/lib/products/types";
import { phaseBlurred } from "@/lib/auction/engine";
import { useAuction } from "@/lib/auction/store";

export function useAuctionBlurred(slug: string, config: AuctionConfig | undefined, fallback: boolean): boolean {
  const { state } = useAuction(slug, config);
  return state ? phaseBlurred(state.phase) : fallback;
}

export function AuctionBlur({ slug, config, fallback, className, children }: { slug: string; config?: AuctionConfig; fallback: boolean; className?: string; children: ReactNode }) {
  const blurred = useAuctionBlurred(slug, config, fallback);
  return (
    <div className={className} data-blurred={blurred || undefined}>
      {children}
    </div>
  );
}
