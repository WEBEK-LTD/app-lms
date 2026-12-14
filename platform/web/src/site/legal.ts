import type { Metadata } from "next";
import { messagesFor, type Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";

/** 55 The legal pages' metadata in a language (the pages are components/legal-page.tsx). */
export async function legalMetadata(lang: Lang, key: "terms" | "privacy" | "refund"): Promise<Metadata> {
  const m = messagesFor(lang).meta;
  const words = { terms: [m.termsTitle, m.termsDescription], privacy: [m.privacyTitle, m.privacyDescription], refund: [m.refundTitle, m.refundDescription] }[key];
  return seoPageMetadata(lang, { title: words[0], description: words[1]!, path: `/${key}` });
}
