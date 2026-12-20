import type { Metadata } from "next";
import { LifetimePage, lifetimeMetadata } from "@/site/app-builder";
import { routeLang } from "@/site/lang";

/** 288 The lifetime app builder's page: each plan's price in the visitor's currency, so rendered per request (as the pricing page). */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return lifetimeMetadata(await routeLang(params));
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <LifetimePage lang={await routeLang(params)} />;
}
