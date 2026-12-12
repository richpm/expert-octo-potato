import type { Metadata } from "next";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { Placeholder } from "@/components/placeholder/Placeholder";

export const metadata: Metadata = { title: "Ready-to-wear" };

/**
 * Ready-to-wear (Revision 03 §08) — division foundation; name provisional.
 * Everyday garments, merchandise and graphic pieces are planned; no product
 * has been confirmed, so the page holds a labelled placeholder only.
 */
export default function ReadyToWearPage() {
  return (
    <EditorialPage title="Ready-to-wear">
      <Placeholder
        subject="Ready-to-wear products"
        reason="Division provisional · products to be confirmed"
        ratio="16 / 7"
      />
    </EditorialPage>
  );
}
