import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { newYearOgImage } from "@/site/og";

/** 252 New Year's share image: the offer as the team saved it, or that it's over. Made again every hour. */
export const alt = "New Year at Yallapp";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default function Image() {
  return newYearOgImage("en");
}
