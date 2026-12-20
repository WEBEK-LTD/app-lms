import type { Metadata } from "next";

/**
 * 290 The cards an NFC card opens (src/site/card): for the people a card is
 * shown to, so never in search results (robots: index: false) nor in the
 * sitemap, like the address of a hidden or unknown card.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CardLayout({ children }: LayoutProps<"/card">) {
  return children;
}
