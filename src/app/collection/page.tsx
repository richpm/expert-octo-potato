import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Collection" };

export default function Page() {
  return (
    <PageStub
      title="Collection"
      route="/collection"
      phase="02"
      scope="The Assembly — continuous lineup of independently rotating figures. Eight entries: one approved garment, seven placeholders."
    />
  );
}
