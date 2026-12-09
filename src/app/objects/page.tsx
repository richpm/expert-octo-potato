import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Objects" };

export default function Page() {
  return (
    <PageStub
      title="Objects"
      route="/objects"
      phase="04"
      scope="Physical objects available for purchase."
    />
  );
}
