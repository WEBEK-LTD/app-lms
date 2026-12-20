import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { cardHubOgImage } from "@/site/card/og";

/** 290 /card's share image, in English: a link without a language is shared to people of any language. */
export const alt = "Yallapp";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return cardHubOgImage("en");
}
