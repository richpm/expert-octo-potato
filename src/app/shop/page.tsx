import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Shop" };

export default function Page() {
  return (
    <PageStub
      title="Shop"
      route="/shop"
      phase="02"
      scope="Proportional product catalogue — tile dimensions follow the garments' relative physical dimensions."
    />
  );
}
