import type { Metadata } from "next";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { SupplyInquiry } from "@/components/supply/SupplyInquiry";

export const metadata: Metadata = { title: "Supply" };

/**
 * Supply (Revision 03 §08) — an inquiry experience, not a shopping grid.
 * Division name provisional. No service descriptions, prices, capabilities
 * or minimum order quantities are stated: they have not been supplied.
 */
export default function SupplyPage() {
  return (
    <EditorialPage title="Supply">
      <SupplyInquiry />
    </EditorialPage>
  );
}
