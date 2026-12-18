import type { Metadata } from "next";
import { AppBuilderPage, appBuilderMetadata } from "@/site/app-builder";
import { routeLang } from "@/site/lang";

/** 288 The app builder's page (src/site/app-builder.tsx), made ahead of time and again at most every 5 minutes. */
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return appBuilderMetadata(await routeLang(params));
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <AppBuilderPage lang={await routeLang(params)} />;
}
