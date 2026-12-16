import type { Metadata } from "next";
import { DevelopersPage, developersMetadata } from "@/site/docs";
import { routeLang } from "@/site/lang";

/**
 * 281 Made ahead of time, and again at most every 5 minutes once visited (as the pages
 * made per request are in Netlify's cache): a page published in the site editor
 * shows even after a deploy, and its sections' days take effect. A publish
 * makes it again at once.
 */
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return developersMetadata(await routeLang(params));
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <DevelopersPage lang={await routeLang(params)} />;
}
