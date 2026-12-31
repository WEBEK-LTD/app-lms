import type { BlogPost } from "./types";

export type { BlogPost, BlogText } from "./types";

/** 322 Every article, newest first. */
export const BLOG_POSTS: BlogPost[] = [];

export function blogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export const blogPath = (slug: string) => `/blog/${slug}`;
