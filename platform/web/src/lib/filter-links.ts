/**
 * 322 The `rel` of a link to a list with a filter or a sort on: the
 * templates' (/templates?kind=…) and the community's questions' tabs and tags
 * (/community/questions?tag=…). Those addresses are the same list again, say
 * noindex and are closed to crawlers in robots.txt (`FILTERED_PATHS`,
 * lib/sitemap.ts), so search engines aren't sent to them. The plain lists,
 * their next pages and a questions' section keep their links as they are.
 */
export function filterRel(href: string): "nofollow" | undefined {
  return /\/templates\?|\/community\/questions\?(?:.*&)?(?:tab|tag)=/.test(href) ? "nofollow" : undefined;
}
