import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { cardOgImage } from "@/site/card/og";
import { routeLang } from "@/site/lang";

/** 290 A card's share image in Arabic and Turkish. */
export const alt = "Yallapp";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const dynamic = "force-dynamic";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  return cardOgImage(await routeLang(params), slug);
}
