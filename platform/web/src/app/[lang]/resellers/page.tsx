import type { Metadata } from "next";
import { routeLang } from "@/site/lang";
import { ResellersPage, resellersMetadata } from "@/site/resellers";

/** 92.11 As /resellers (src/app/resellers/page.tsx): made ahead of time, and again at most every 5 minutes once visited. */
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return resellersMetadata(await routeLang(params));
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <ResellersPage lang={await routeLang(params)} />;
}
