import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * 279.3 Admin's links: a page is asked for when it's opened, never ahead. Next loads every
 * link in view ahead of time, and again after each refresh: about twenty on the overview,
 * and a live campaign report's header links on every 10-second refresh. `prefetch` can still
 * be given where a page wants it.
 */
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />;
}
