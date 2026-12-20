import type { Metadata } from "next";
import { ComparePage, compareMetadata } from "@/site/compare";

/**
 * 281 Made ahead of time, and again at most every 5 minutes once visited (as the pages
 * made per request are in Netlify's cache): a page published in the site editor
 * shows even after a deploy, and its sections' days take effect. A publish
 * makes it again at once.
 */
export const revalidate = 300;

/** The page itself is in src/site/compare.tsx, in every language. */
export async function generateMetadata(): Promise<Metadata> {
  return compareMetadata("en");
}

export default function Page() {
  return <ComparePage lang="en" />;
}
