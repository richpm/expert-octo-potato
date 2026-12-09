import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Experiments" };

export default function Page() {
  return (
    <PageStub
      title="Experiments"
      route="/design-studies/experiments"
      phase="04"
      scope="Physical objects, 3D printing, sculptural work, film and unconventional design projects."
    />
  );
}
