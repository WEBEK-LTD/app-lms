import type { DataStore } from "../data/store";
import type { Client, User } from "../data/types";
import { hashYallaCode, sitesOfCode } from "./codes";
import type { YallaCode, YallaDownload, YallaEntitlement } from "./types";

/** 251 One account's code on Admin › Yalla LMS & theme, with whose it is, what it owns, its sites and its last download. */
export interface YallaCodeRow {
  code: YallaCode;
  client: Client | null;
  user: User | null;
  entitlements: YallaEntitlement[];
  sites: ReturnType<typeof sitesOfCode>;
  lastDownload: YallaDownload | null;
}

export async function yallaCodeRow(store: DataStore, code: YallaCode): Promise<YallaCodeRow> {
  const [client, entitlements, sites, downloads] = await Promise.all([store.getClientById(code.clientId), store.listYallaEntitlements({ clientId: code.clientId }), store.listYallaCodeSites(code.id), store.listYallaDownloads({ clientId: code.clientId, limit: 1 })]);
  const user = client ? await store.getUserById(client.userId) : null;
  return { code, client, user, entitlements, sites: sitesOfCode(sites), lastDownload: downloads[0] ?? null };
}

/** The accounts' codes (the newest 1000), found by an email, a name, a client ID, the code or its last 4; 326 the website and Yallapp Business show the same. */
export async function yallaCodeRows(store: DataStore, search: string): Promise<{ rows: YallaCodeRow[]; total: number }> {
  const codes = await store.listYallaCodes({ limit: 1000 });
  const all = await Promise.all(codes.map((code) => yallaCodeRow(store, code)));
  const q = search.trim().slice(0, 120);
  if (!q) return { rows: all, total: codes.length };
  const byHash = /^YLMS-/i.test(q) ? await store.getYallaCodeByHash(hashYallaCode(q)) : null;
  const needle = q.toLowerCase();
  const rows = all.filter(
    ({ code, user, client }) =>
      code.id === byHash?.id || code.codeLast4.toLowerCase() === needle.replace(/^ylms-[•.\-\s]*/i, "") || code.clientId === q || (user && (user.email.toLowerCase().includes(needle) || user.name.toLowerCase().includes(needle))) || client?.id === q,
  );
  return { rows, total: codes.length };
}
