import { OG_CONTENT_TYPE, OG_SIZE } from "@/components/og-image";
import { blogParams } from "@/site/blog";
import { blogOgImage } from "@/site/og";

/** 322 Each article's share image. */
export const alt = "An article on the Yallapp blog";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return blogParams();
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return blogOgImage("en", (await params).slug);
}
