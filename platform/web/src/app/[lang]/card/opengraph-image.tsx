import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { cardHubOgImage } from "@/site/card/og";
import { langParams, routeLang } from "@/site/lang";

/** 290 /card's share image in Arabic and Turkish. */
export const alt = "Yallapp";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return langParams();
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  return cardHubOgImage(await routeLang(params));
}
