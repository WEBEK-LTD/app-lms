import type { Metadata } from "next";

/** 290 The cards in Arabic (/ar/card) and Turkish (/tr/card): never in search results (robots: index: false) nor in the sitemap. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function LangCardLayout({ children }: LayoutProps<"/[lang]/card">) {
  return children;
}
