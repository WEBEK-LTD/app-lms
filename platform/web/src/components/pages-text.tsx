import Link from "next/link";
import type { ReactNode } from "react";
import { richText } from "@/i18n/rich";
import { withoutSentence } from "@/lib/agencies/support";

type Tags = Record<string, (chunk: string) => ReactNode>;

/**
 * 92.14 richText() for a text that sends people to our own website: `pages`
 * has each such tag's page from `ourPages()` or `useOurPages()`. The links
 * are drawn, or, for a client who isn't sent there (null), the sentence that
 * holds them goes; null when it was all there was. `tags` draws the other
 * marked words, on the server and in the browser alike.
 */
export function pagesText(text: string, pages: Record<string, string | null>, { tags, className }: { tags?: Tags; className?: string } = {}): ReactNode {
  let shown = text;
  const links: Tags = {};
  for (const [tag, href] of Object.entries(pages)) {
    if (href === null) shown = withoutSentence(shown, tag);
    else {
      links[tag] = (chunk) => (
        <Link href={href} className={className}>
          {chunk}
        </Link>
      );
    }
  }
  return shown ? richText(shown, { ...links, ...tags }) : null;
}
