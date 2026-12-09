import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "In Development" };

export default function Page() {
  return (
    <PageStub
      title="In Development"
      route="/design-studies/in-development"
      phase="04"
      scope="Selected prototypes, sketches, material tests and construction studies. Founder-approved content only."
    />
  );
}
