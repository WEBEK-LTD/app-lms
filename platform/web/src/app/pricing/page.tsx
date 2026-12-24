import type { Metadata } from "next";
import { PricingPage, pricingMetadata } from "@/site/pricing";

/**
 * Plans, prices, features and limits come from the admin (roadmap 9.2 and
 * 13.1), so the page is rendered per request, and 268 kept a few minutes by
 * Netlify, one copy for every country (lib/geo-vary.ts).
 * 55 The page itself is in src/site/pricing.tsx, in every language.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return pricingMetadata("en");
}

export default async function Page({ searchParams }: PageProps<"/pricing">) {
  // 133 The billing period the visitor chose (?period=6).
  const { period } = await searchParams;
  return <PricingPage lang="en" period={typeof period === "string" ? period : null} />;
}
