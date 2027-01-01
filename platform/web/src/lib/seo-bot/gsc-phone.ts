import "server-only";
import { adminRoleOf } from "../admin/team";
import { can } from "../admin/permissions";
import { getBlobStore } from "../blobs";
import { randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { User } from "../data/types";
import { signOAuthState } from "../hosted/connectors/partner-apps";
import { gscAuthUrl, gscClient, gscRedirectUri } from "./gsc";

/**
 * 326 "Connect Search Console" from Yallapp Business: Google's sign-in opens
 * in the phone's own browser, which isn't signed in to the admin. Who began
 * it is in the signed `state` with a word kept here, which works once: a
 * newer start replaces it, and the way back takes it away.
 */

export const GSC_PHONE = "seo-gsc-phone";
const keyOf = (userId: string) => `gsc-phone/${userId}`;

/** Google's address to open; null when the server has no Google client. */
export async function gscPhoneUrl(userId: string, baseUrl: string, secret: string, now: Date): Promise<string | null> {
  const client = gscClient();
  if (!client) return null;
  const word = randomToken(18);
  await getBlobStore().put(keyOf(userId), Buffer.from(sha256Hex(word)), "text/plain");
  return gscAuthUrl(client, gscRedirectUri(baseUrl), signOAuthState({ platform: GSC_PHONE, appId: `${userId}.${word}` }, secret, now));
}

/** The person of a `state` that comes back: once, and only while their role still allows it. */
export async function gscPhonePerson(store: DataStore, appId: string): Promise<User | null> {
  const [userId, word, extra] = appId.split(".");
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId) || !word || extra !== undefined) return null;
  const kept = await getBlobStore().get(keyOf(userId));
  if (kept?.data.toString("utf8") !== sha256Hex(word)) return null;
  await getBlobStore().delete(keyOf(userId));
  const user = await store.getUserById(userId);
  return user && can(await adminRoleOf(store, user), "seo.manage") ? user : null;
}

const PAGE = {
  ok: ["Search Console is connected. Go back to Yallapp Business.", "تم ربط Search Console. ارجع إلى Yallapp Business.", "Search Console bağlandı. Yallapp Business'a dönün."],
  none: ["Connected, but this Google account can't read the site's property. Try again with the account that owns it.", "تم الربط، لكن حساب Google هذا لا يقرأ موقعنا. أعد المحاولة بالحساب الذي يملكه.", "Bağlandı, ancak bu Google hesabı sitenin mülkünü okuyamıyor. Mülkün sahibi olan hesapla yeniden deneyin."],
  failed: ["It wasn't connected. Start again from Yallapp Business.", "لم يتم الربط. ابدأ من جديد من Yallapp Business.", "Bağlanmadı. Yallapp Business'tan yeniden başlayın."],
} as const;

/** What the phone's browser shows at the end: words only, nothing of the admin. */
export function gscPhonePage(result: keyof typeof PAGE): Response {
  const [en, ar, tr] = PAGE[result];
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yallapp</title><style>body{font:18px/1.6 system-ui,sans-serif;margin:0;padding:15vh 24px;background:#f4efe6;color:#0e0d24;text-align:center}p{max-width:420px;margin:0 auto 20px}@media(prefers-color-scheme:dark){body{background:#0e0d24;color:#f4efe6}}</style><p>${en}</p><p lang="ar" dir="rtl">${ar}</p><p lang="tr">${tr}</p></html>`;
  return new Response(html, { status: result === "failed" ? 400 : 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" } });
}
