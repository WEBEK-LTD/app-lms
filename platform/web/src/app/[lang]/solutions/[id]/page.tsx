import type { Metadata } from "next";
import { SolutionPage, solutionMetadata, solutionParams } from "@/site/solutions";
import { routeLang } from "@/site/lang";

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

type Props = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return solutionMetadata(await routeLang(params), (await params).id);
}

export default async function Page({ params }: Props) {
  return <SolutionPage lang={await routeLang(params)} id={(await params).id} />;
}
