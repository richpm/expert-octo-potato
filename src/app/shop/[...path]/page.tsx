import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getShopView, shopViews } from "@/content/shopViews";
import { ShopPage } from "@/components/catalogue/ShopPage";

type Params = { params: Promise<{ path: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return shopViews.filter((v) => v.path.length).map((v) => ({ path: v.path }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const v = getShopView((await params).path);
  return { title: v ? (v.department ? `${v.title} — ${v.department}` : v.title) : "Shop" };
}

export default async function ShopView({ params }: Params) {
  const view = getShopView((await params).path);
  if (!view) notFound();
  return <ShopPage view={view} />;
}
