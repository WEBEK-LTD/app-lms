import type { Metadata } from "next";
import { routeLang } from "@/site/lang";
import { CardPage, cardMetadata } from "@/site/card/pages";

/** 290 One card in Arabic or Turkish. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/card/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return cardMetadata(await routeLang(params), false, slug);
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/card/[slug]">) {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams]);
  return <CardPage lang={await routeLang(params)} auto={false} slug={slug} preview={preview !== undefined} />;
}
