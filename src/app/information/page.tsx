import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Information" };

export default function Page() {
  return (
    <PageStub
      title="Information"
      route="/information"
      phase="04"
      scope="Brand and customer information."
    />
  );
}
