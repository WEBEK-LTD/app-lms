import type { Metadata } from "next";
import { BlogPostPage, blogParams, blogPostMetadata } from "@/site/blog";

/** 322 An article of the blog (src/content/blog), made ahead of time and again at most every 5 minutes. */
export const revalidate = 300;

export function generateStaticParams() {
  return blogParams();
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return blogPostMetadata("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <BlogPostPage lang="en" slug={(await params).slug} />;
}
