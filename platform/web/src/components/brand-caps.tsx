import type { ReactNode } from "react";
import type { Lang } from "@/i18n/config";

const BRAND = /(Yallapp Studio|Studio Market|Studio)/;

/**
 * 299.4 Words that a page writes in capitals (CSS uppercase): on a Turkish
 * page our product's name came out as "STUDİO", with the dotted capital of
 * Turkish. The name is marked as English there, so it stays "STUDIO"; the
 * rest of the text and every other language stay as they are, and so does
 * what the site editor's canvas puts in place of a text.
 */
export function brandCaps(lang: Lang, text: ReactNode): ReactNode {
  if (lang !== "tr" || typeof text !== "string" || !BRAND.test(text)) return text;
  return text.split(BRAND).map((part, i) =>
    i % 2 ? (
      <span key={i} lang="en">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
