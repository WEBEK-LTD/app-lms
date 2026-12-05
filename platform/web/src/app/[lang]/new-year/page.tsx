import type { Metadata } from "next";
import { NewYearPage, newYearMetadata } from "@/site/occasions/new-year";
import { routeLang } from "@/site/lang";

/** 252 The saved occasion, its plan and its prices in the visitor's currency are read per request. */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return newYearMetadata(await routeLang(params));
}

export default async function Page({ params }: Props) {
  return <NewYearPage lang={await routeLang(params)} />;
}
