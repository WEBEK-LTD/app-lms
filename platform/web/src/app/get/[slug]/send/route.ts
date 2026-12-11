import { getStore } from "@/lib/data";
import type { DownloadPageLang } from "@/lib/data/types";
import { loadDownloadPage, pageTexts } from "@/lib/download-page/page";
import { HONEYPOT_FIELD, sendDownloadLink } from "@/lib/download-page/send";
import { downloadSendDeps } from "@/lib/download-page/service";
import { DOWNLOAD_LANGS } from "@/lib/download-page/words";
import { visitorCountry } from "@/lib/geo";
import { errorResponse, ipFromHeaders, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * 262 "Send me the link" on the download page: `{ to, lang, website }`
 * (website: the field people don't see). Answers `{ ok: true }` or
 * `{ ok: false, error }` (lib/download-page/send.ts). The number or email
 * is used to send the one message and isn't kept.
 */
export async function POST(request: Request, { params }: RouteContext<"/get/[slug]/send">): Promise<Response> {
  const { slug } = await params;
  const store = await getStore();
  const page = await loadDownloadPage(store, slug);
  if (!page) return errorResponse(404, "not_found", "Not found.");
  const body = await readJson(request, 2048);
  if (!body || typeof body !== "object") return json({ ok: false, error: "invalid" }, 400);
  const read = (key: string) => {
    const value = (body as Record<string, unknown>)[key];
    return typeof value === "string" ? value : "";
  };
  const asked = read("lang");
  const lang: DownloadPageLang = (DOWNLOAD_LANGS as readonly string[]).includes(asked) ? (asked as DownloadPageLang) : "en";
  const now = new Date();
  const result = await sendDownloadLink(await downloadSendDeps(store, page.app, now), {
    app: page.app,
    slug: page.slug,
    name: pageTexts(page.app, lang).name,
    value: read("to"),
    lang,
    ip: ipFromHeaders(request.headers),
    country: visitorCountry(request.headers),
    honeypot: read(HONEYPOT_FIELD),
  });
  if (result.ok) return json({ ok: true });
  const status = result.error === "rate_limited" || result.error === "already_sent" ? 429 : result.error === "failed" ? 502 : 400;
  return json({ ok: false, error: result.error }, status, result.retryAfter ? { "retry-after": String(result.retryAfter) } : {});
}
