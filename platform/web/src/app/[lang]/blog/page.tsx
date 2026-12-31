import type { Metadata } from "next";
import { BlogIndexPage, blogMetadata } from "@/site/blog";
import { routeLang } from "@/site/lang";

/** 322 The blog (src/site/blog.tsx) in Arabic and Turkish. */
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return blogMetadata(await routeLang(params));
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <BlogIndexPage lang={await routeLang(params)} />;
}
