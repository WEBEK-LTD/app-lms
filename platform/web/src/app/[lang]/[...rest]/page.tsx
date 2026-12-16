import type { Metadata } from "next";
import { isPrefixedLang } from "@/i18n/config";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { customPageMetadataAt, customPageOrNotFound } from "@/site/custom-page";

/**
 * 55 Any other address under /ar or /tr: that language's "page not found" ([lang]/not-found.tsx).
 * 277 Or an old address with a redirect (Admin › SEO › Redirects): /old/page, /ar/old/page.
 * 281 Or a page made in the site editor, in Arabic or Turkish: /ar/summer-offer.
 */
export async function generateMetadata({ params }: PageProps<"/[lang]/[...rest]">): Promise<Metadata> {
  const { lang, rest } = await params;
  if (isPrefixedLang(lang) && rest.length === 1) return (await customPageMetadataAt(lang, `/${rest[0]}`)) ?? {};
  return {};
}

export default async function Page({ params }: PageProps<"/[lang]/[...rest]">) {
  const { lang, rest } = await params;
  if (isPrefixedLang(lang)) return rest.length === 1 ? customPageOrNotFound(lang, `/${rest[0]}`) : redirectOrNotFound(lang, `/${rest.join("/")}`);
  return redirectOrNotFound("en", `/${[lang, ...rest].join("/")}`);
}
