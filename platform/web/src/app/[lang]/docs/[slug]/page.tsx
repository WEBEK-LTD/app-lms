import type { Metadata } from "next";
import { DocPage, docMetadata, docParams } from "@/site/docs";
import { routeLang } from "@/site/lang";

/**
 * 281 Made ahead of time, and again at most every 5 minutes once visited (as the pages
 * made per request are in Netlify's cache): a page published in the site editor
 * shows even after a deploy, and its sections' days take effect. A publish
 * makes it again at once.
 */
export const revalidate = 300;

// Unknown articles get notFound(). (dynamicParams = false would 404 every article once
// the contact details change and the pages are rebuilt.)
export function generateStaticParams() {
  return docParams();
}

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return docMetadata(await routeLang(params), (await params).slug);
}

export default async function Page({ params }: Props) {
  return <DocPage lang={await routeLang(params)} slug={(await params).slug} />;
}
