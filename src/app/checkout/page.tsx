import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Checkout" };

export default function Page() {
  return (
    <PageStub
      title="Checkout"
      route="/checkout"
      phase="04"
      scope="Simulated checkout. No real transactions and no payment information collected. Native scrolling only."
    />
  );
}
