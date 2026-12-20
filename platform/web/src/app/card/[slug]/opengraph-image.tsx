import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { cardOgImage } from "@/site/card/og";

/** 290 A card's share image (what WhatsApp shows with its link): its photo, name and title. */
export const alt = "Yallapp";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const dynamic = "force-dynamic";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return cardOgImage("en", (await params).slug);
}
