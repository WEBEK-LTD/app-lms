import type { Metadata } from "next";
import { CommunityPage, communityPageMetadata } from "@/site/community-page";
import { routeLang } from "@/site/lang";

/**
 * 281 Made ahead of time, and again at most every 5 minutes once visited (as the pages
 * made per request are in Netlify's cache): a page published in the site editor
 * shows even after a deploy, and its sections' days take effect. A publish
 * makes it again at once.
 */
export const revalidate = 300;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return communityPageMetadata(await routeLang(params));
}

export default async function Page({ params }: Props) {
  return <CommunityPage lang={await routeLang(params)} />;
}
