import { after } from "next/server";
import { chatPushes } from "@/lib/chat/push-env";
import { getStore } from "@/lib/data";
import { sendAppMail, sendTemplate } from "@/lib/email/send";
import { appUrl, encryptionKey, licenseRefreshTestUrl, paymentApiUrls, signingSecret } from "@/lib/env";
import { errorResponse, ipFromHeaders, json, noContent } from "@/lib/http";
import { refreshSitesSoon } from "@/lib/license/refresh-soon";
import { getMediaStorage } from "@/lib/media/storage";
import { getStaffStore } from "@/lib/staff/store/server";
import { sitePictures } from "@/lib/owner/print-pictures";
import { handleOwner } from "@/lib/owner/service";

/** A lesson's text can be 20,000 characters; nothing else the API takes comes near. */
const MAX_BODY = 131_072;
/** 301 An email with its attachments (4 MB together, in base64). */
const MAX_EMAIL = 5_700_000;
/** 315 One photo of 3 MB in base64. */
const MAX_PICTURE = 4_300_000;
/** 315 An entry with long texts (a course, an article). */
const MAX_ENTRY = 1_000_000;
/** 310.9 A photo of a real estate office's, in base64; the phone makes it smaller first. */
const MAX_PHOTO = 5_000_000;

function mostOf(path: string[]): number {
  if (path.join("/") === "staff/mail/send") return MAX_EMAIL;
  if (path[0] === "apps" && (path[2] === "content-pictures" || path[2] === "content-files")) return MAX_PICTURE;
  // 326 The same for the team's.
  if (path[0] === "staff" && (path[1] === "content-pictures" || path[1] === "content-files")) return MAX_PICTURE;
  if (path[0] === "staff" && path[1] === "content") return MAX_ENTRY;
  if (path[0] === "staff" && path[1] === "apps") return mostOf(path.slice(1));
  if (path[0] === "apps" && path.length === 4 && path[2] === "realty" && path[3] === "photos") return MAX_PHOTO;
  // 315 A contract with the signature drawn on it.
  if (path.join("/") === "contract/sign") return MAX_ENTRY;
  return path[0] === "apps" && path[2] === "content" ? MAX_ENTRY : MAX_BODY;
}

/**
 * 58 The Owner API (docs/api/owner.yaml, server
 * https://yallapp.com.tr/api/owner/v1): Yallapp Business, the phone app for
 * the owners of apps on Yallapp. Same accounts, same database and the same
 * lib functions as the dashboard. Called by the native app only (no CORS).
 */
async function handle(request: Request, { params }: RouteContext<"/api/owner/v1/[...path]">): Promise<Response> {
  const { path } = await params;
  const raw = request.method === "GET" || request.method === "DELETE" ? "" : await request.text();
  if (raw.length > mostOf(path)) return errorResponse(413, "invalid_request", "The request is too large.");
  let body: unknown;
  if (raw.trim() !== "") {
    try {
      body = JSON.parse(raw) as unknown;
    } catch {
      return errorResponse(400, "invalid_request", "The request body must be JSON.");
    }
  }
  const bearer = /^Bearer\s+(.+)$/i.exec(request.headers.get("authorization") ?? "");
  const result = await handleOwner(
    {
      store: await getStore(),
      now: new Date(),
      ip: ipFromHeaders(request.headers),
      signingSecret: signingSecret(),
      encryptionKey: encryptionKey(),
      baseUrl: appUrl(),
      paymentUrls: paymentApiUrls(),
      media: getMediaStorage(),
      mail: (key, to, values, app) => sendTemplate(key, to, values, { app }),
      accountMail: sendTemplate,
      guestMail: async (app, to, mail) => sendAppMail(await getStore(), app, { to, ...mail }),
      teamMail: (to, values, lang, brand) => sendTemplate("team_invitation", to, values, { lang, brand }),
      staffMail: (to, values) => sendTemplate("account_manager_call", to, values),
      chatPushes,
      refreshSites: refreshSitesSoon,
      site: { testSiteUrl: licenseRefreshTestUrl() },
      contractMail: (key, to, values, options) => sendTemplate(key, to, values, options),
      staff: await getStaffStore(),
      later: (run) => after(run),
      printPictures: sitePictures(appUrl()),
    },
    {
      method: request.method,
      path,
      query: new URL(request.url).searchParams,
      body,
      token: bearer?.[1]?.trim() ?? null,
      acceptLanguage: request.headers.get("accept-language"),
    },
  );
  if (result.status === 204) return noContent();
  if (result.file) return download(result.file);
  return json(result.body, result.status, result.headers);
}

/** 301 An email's attachment: whatever it says it is, it's a file to save, never a page of ours. */
function download(file: { name: string; type: string; content: Buffer }): Response {
  return new Response(new Uint8Array(file.content), {
    headers: {
      "content-type": "application/octet-stream",
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name.toWellFormed()).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
      "content-length": String(file.content.length),
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cache-control": "private, no-store",
    },
  });
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
