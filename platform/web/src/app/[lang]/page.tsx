import type { Metadata } from "next";
import { isPrefixedLang } from "@/i18n/config";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { customPageMetadataAt, customPageOrNotFound } from "@/site/custom-page";
import { HomePage, homeMetadata } from "@/site/home";
import { routeLang } from "@/site/lang";

/** 55 The home page in Arabic and Turkish. Plans and prices come from the admin. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  // 277 Any other first part, like /old-page: its redirect (Admin › SEO › Redirects), else not found.
  // 281 Or a page made in the site editor at that address (/summer-offer).
  const { lang } = await params;
  if (!isPrefixedLang(lang)) return (await customPageMetadataAt("en", `/${lang}`)) ?? redirectOrNotFound("en", `/${lang}`);
  return homeMetadata(await routeLang(params));
}

export default async function LandingPage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isPrefixedLang(lang)) return customPageOrNotFound("en", `/${lang}`);
  return <HomePage lang={await routeLang(params)} />;
}
