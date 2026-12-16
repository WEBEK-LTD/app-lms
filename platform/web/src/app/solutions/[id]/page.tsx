import type { Metadata } from "next";
import { SolutionPage, solutionMetadata, solutionParams } from "@/site/solutions";

/**
 * 281 Made ahead of time, and again at most every 5 minutes once visited (as the pages
 * made per request are in Netlify's cache): a page published in the site editor
 * shows even after a deploy, and its sections' days take effect. A publish
 * makes it again at once.
 */
export const revalidate = 300;

// Unknown app types get notFound().
export function generateStaticParams() {
  return solutionParams();
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return solutionMetadata("en", (await params).id);
}

export default async function Page({ params }: Props) {
  return <SolutionPage lang="en" id={(await params).id} />;
}
