import type { Metadata } from "next";
import { BlogIndexPage, blogMetadata } from "@/site/blog";

/** 322 The blog (src/site/blog.tsx), made ahead of time and again at most every 5 minutes: its title follows Admin › SEO. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return blogMetadata("en");
}

export default function Page() {
  return <BlogIndexPage lang="en" />;
}
