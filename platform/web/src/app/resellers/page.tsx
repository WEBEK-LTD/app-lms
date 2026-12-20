import type { Metadata } from "next";
import { ResellersPage, resellersMetadata } from "@/site/resellers";

/**
 * 92.11 Made ahead of time, and again at most every 5 minutes once visited (as
 * the contact page): the team's changes to its title and description (Admin ›
 * SEO) and to the contact band show without a deploy. The form sends to a
 * server action.
 */
export const revalidate = 300;

/** The page itself is in src/site/resellers.tsx, in every language. */
export async function generateMetadata(): Promise<Metadata> {
  return resellersMetadata("en");
}

export default function Page() {
  return <ResellersPage lang="en" />;
}
