import type { Metadata } from "next";
import { visitorCardLang } from "@/site/card/load";
import { CardHubPage, cardHubMetadata } from "@/site/card/pages";

/**
 * 290 The one address an NFC card opens: every published card, in the
 * visitor's language (their choice, else their browser's: Arabic right to
 * left, Turkish, else English). Read per request: the language and the cards
 * the team saves (Admin › Settings › Business cards).
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return cardHubMetadata(await visitorCardLang(), true);
}

export default async function Page() {
  return <CardHubPage lang={await visitorCardLang()} auto />;
}
