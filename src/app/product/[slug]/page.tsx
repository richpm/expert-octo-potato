import type { Metadata } from "next";
import { PageStub } from "@/components/layout/PageStub";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Product · ${slug}` };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  return (
    <PageStub
      title="Product World"
      route={`/product/${slug}`}
      phase="03"
      scope="Dedicated product world: The Artwork, Under the Surface, Construction & Form, Product Information. First demonstration product: jacket-001."
    />
  );
}
