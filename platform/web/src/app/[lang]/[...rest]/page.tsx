import { isPrefixedLang } from "@/i18n/config";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";

/**
 * 55 Any other address under /ar or /tr: that language's "page not found" ([lang]/not-found.tsx).
 * 277 Or an old address with a redirect (Admin › SEO › Redirects): /old/page, /ar/old/page.
 */
export default async function Page({ params }: PageProps<"/[lang]/[...rest]">) {
  const { lang, rest } = await params;
  if (isPrefixedLang(lang)) return redirectOrNotFound(lang, `/${rest.join("/")}`);
  return redirectOrNotFound("en", `/${[lang, ...rest].join("/")}`);
}
