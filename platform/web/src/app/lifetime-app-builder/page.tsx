import type { Metadata } from "next";
import { LifetimePage, lifetimeMetadata } from "@/site/app-builder";

/** 288 The lifetime app builder's page: each plan's price in the visitor's currency, so rendered per request (as the pricing page). */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return lifetimeMetadata("en");
}

export default function Page() {
  return <LifetimePage lang="en" />;
}
