import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { blogParams } from "@/site/blog";
import { langParams, routeLang } from "@/site/lang";
import { blogOgImage } from "@/site/og";

/** 322 Each article's share image in Arabic and Turkish. */
export const alt = "Yallapp";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return langParams().flatMap(({ lang }) => blogParams().map((p) => ({ lang, ...p })));
}

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  return blogOgImage(await routeLang(params), (await params).slug);
}
