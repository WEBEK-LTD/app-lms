import type { Metadata } from "next";
import { visitorCardLang } from "@/site/card/load";
import { CardPage, cardMetadata } from "@/site/card/pages";

/** 290 One card, in the visitor's language; an old address of it moves to its new one, and a hidden card is shown to the team only (?preview=1). */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/card/[slug]">): Promise<Metadata> {
  return cardMetadata(await visitorCardLang(), true, (await params).slug);
}

export default async function Page({ params, searchParams }: PageProps<"/card/[slug]">) {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams]);
  return <CardPage lang={await visitorCardLang()} auto slug={slug} preview={preview !== undefined} />;
}
