/**
 * A browser or Next.js reading a link ahead, not the person's click. An
 * address that changes something when it is opened (the account or the app
 * the dashboard works on, 317.9) asks this first: Next.js reads every link it
 * draws ahead, so a page that only shows the link would make the change.
 */
export function isPrefetch(request: Request): boolean {
  const h = request.headers;
  return h.has("next-router-prefetch") || h.has("next-router-segment-prefetch") || /prefetch/i.test(h.get("sec-purpose") ?? h.get("purpose") ?? "");
}

/** What a link read ahead gets: nothing, kept nowhere, so the click asks for real. */
export function nothingAhead(): Response {
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}
