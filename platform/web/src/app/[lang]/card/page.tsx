import type { Metadata } from "next";
import { routeLang } from "@/site/lang";
import { CardHubPage, cardHubMetadata } from "@/site/card/pages";

/** 290 Every card in Arabic (/ar/card) or Turkish (/tr/card), whatever the browser's language. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/card">): Promise<Metadata> {
  return cardHubMetadata(await routeLang(params), false);
}

export default async function Page({ params }: PageProps<"/[lang]/card">) {
  return <CardHubPage lang={await routeLang(params)} auto={false} />;
}
