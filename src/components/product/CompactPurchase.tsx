"use client";

/** Supply/Home compact purchase (Rev 04 §06–§07): one action, prototype bag. */
import { bag, bagUi } from "@/lib/bag/store";

type Props = { slug: string; name: string; unitPrice: number | null; className?: string; withName?: boolean };

export function CompactPurchase({ slug, name, unitPrice, className, withName = false }: Props) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const line = bag.add({ slug, name, size: "One size", sizeIsDemonstration: false, unitPrice, href: `/product/${slug}` });
        bagUi.added(line);
      }}
      data-compact-add
    >
      Add to bag{withName ? <span className="visually-hidden"> — {name}</span> : null}
    </button>
  );
}
