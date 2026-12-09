import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

export const metadata: Metadata = { title: "Archive" };

export default function Page() {
  return (
    <PageStub
      title="Archive"
      route="/archive"
      phase="04"
      scope="Previous collections, one-of-one garments, discontinued products and past campaigns."
    />
  );
}
