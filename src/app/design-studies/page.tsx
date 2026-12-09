import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Design Studies" };

export default function Page() {
  return (
    <PageStub
      title="Design Studies"
      route="/design-studies"
      phase="04"
      scope="DONKOR's broader creative practice: In Development, Experiments and the Archive."
    />
  );
}
