import type { Metadata } from "next";
import { BlogPostPage, blogParams, blogPostMetadata } from "@/site/blog";
import { routeLang } from "@/site/lang";

/** 322 An article of the blog (src/content/blog) in Arabic and Turkish. */
export const revalidate = 300;

export function generateStaticParams() {
  return blogParams();
}

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return blogPostMetadata(await routeLang(params), (await params).slug);
}

export default async function Page({ params }: Props) {
  return <BlogPostPage lang={await routeLang(params)} slug={(await params).slug} />;
}
