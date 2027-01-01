import { expect, vi } from "vitest";
import { newId } from "@/lib/crypto/tokens";
import { DEFAULT_HOSTED_SETTINGS, type App, type Build } from "@/lib/data/types";
import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { handOf } from "./owner-content-people-kit";

/** 326 What the tests of Publishing and Your account share: pressing buttons, files, and opening everything in the three languages. */

/* eslint-disable @typescript-eslint/no-explicit-any */
const ARABIC = /[\u0600-\u06ff]/;
/** A key of the dictionary shown as itself. */
const KEY = /^(?:phonePublish|phoneAccount|builds|publishing|stores|setup|autoShots|apns|downloadPage|health|overview|account|security|apps|license|trial|addons|yalla|working|nav|studio|studioPage|samples|common|team|agency|delivery|rides|customApps)\.[a-zA-Z_.]+$/;
/** Names, codes and what the person wrote are the same in every language. */
const SAME = /^(?:[\d\s.,:;%#·+×/()-]+|Google Play(?: · App Store)?|App Store(?: Connect)?|Samsung Galaxy Store|Huawei AppGallery|Xiaomi GetApps|HTML|WordPress|agconnect-services\.json|[\w.-]+\.(?:json|plist) \((?:Android|iOS)\)|Yalla (?:LMS|Exams|Seasons|Editor|Store)|PNG|SVG)$/;

export type Shown = { status: number; body: any; file?: { name: string; type: string; content: Buffer } };

export const handed = (phone: Phone) => {
  const hand = handOf(phone);
  const at = `apps/${phone.app.id}/content`;
  return {
    ...hand,
    at,
    item: (collection: string, id: string) => phone.call("GET", `${at}/${collection}/items/${id}`) as Promise<Shown>,
    list: async (collection: string, query: Record<string, string> = {}) => (await hand.get(collection, query)) as any,
    /** A button of a page that is one page. */
    onPage: (collection: string, action: string, values: Record<string, unknown> = {}) => phone.call("POST", `${at}/${collection}/items/page/actions/${action}`, { body: { values } }) as Promise<Shown>,
    given: (collection: string, file: string, id?: string) => phone.call("GET", `${at}/${collection}${id ? `/items/${id}` : ""}/files/${file}`) as Promise<Shown>,
    /** A file as it is, whatever is in it. */
    send: async (name: string, content: Buffer) => (await phone.call("POST", `apps/${phone.app.id}/content-files`, { body: { name, content: content.toString("base64") } })).body.id as string,
  };
};
export type Handed = ReturnType<typeof handed>;

export const sectionsOf = (page: any): any[] => [...(page.head ?? []), ...(page.sections ?? [])];
export const factOf = (page: any, label: string | RegExp): any => sectionsOf(page).flatMap((s) => s.facts ?? []).find((f) => (typeof label === "string" ? f.label === label : label.test(f.label)));
export const lineOf = (page: any, title: string | RegExp): any => sectionsOf(page).flatMap((s) => s.lines ?? []).find((l) => (typeof title === "string" ? l.title === title : title.test(l.title)));
export const buttonsOf = (page: any): any[] => [...(page.actions ?? []), ...(page.tools ?? []), ...sectionsOf(page).flatMap((s) => s.actions ?? [])];
export const buttonOf = (page: any, id: string): any => buttonsOf(page).find((a) => a.id === id);
export const saysOf = (page: any): string => textsOf(sectionsOf(page)).join("\n");

/** Every label, hint, title of a section and question of a page that isn't in Arabic. */
function latin(body: any, names: RegExp): string[] {
  const out: string[] = [];
  const check = (text: unknown) => {
    if (typeof text === "string" && text && !ARABIC.test(text) && !SAME.test(text) && !names.test(text)) out.push(text);
  };
  const fields = (list: any[]) => {
    for (const f of list ?? []) {
      for (const part of ["label", "section", "hint"]) check(f[part]);
      for (const o of f.options ?? []) check(o.label);
    }
  };
  const actions = (list: any[]) => {
    for (const a of list ?? []) {
      check(a.label);
      check(a.confirm);
      fields(a.fields);
    }
  };
  for (const s of sectionsOf(body)) {
    check(s.title);
    check(s.text);
    for (const f of s.facts ?? []) check(f.label);
    for (const t of s.tiles ?? []) check(t.label);
    for (const col of s.table?.columns ?? []) check(col.label);
    actions(s.actions);
  }
  for (const part of ["label", "add_label", "empty"]) check(body[part]);
  for (const f of body.filters ?? []) check(f.label);
  actions(body.actions);
  actions(body.tools);
  fields(body.fields);
  return out;
}

/** A PNG of this size, as far as what reads its size sees. */
export function pngOf(width: number, height: number, colorType = 2): Buffer {
  const header = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(header);
  header.writeUInt32BE(13, 8);
  header.write("IHDR", 12, "ascii");
  header.writeUInt32BE(width, 16);
  header.writeUInt32BE(height, 20);
  header.writeUInt8(8, 24);
  header.writeUInt8(colorType, 25);
  const idat = Buffer.alloc(12);
  idat.write("IDAT", 4, "ascii");
  return Buffer.concat([header, idat]);
}

const READY: Partial<App> = {
  appName: "Atlas Shop",
  shortName: "Atlas",
  androidPackage: "com.atlas.shop",
  iosBundleId: "com.atlas.shop",
  storeTitle: "Atlas Shop",
  shortDescription: "Lamps and maps for every home",
  fullDescription: "Atlas sells lamps, maps and globes for homes and offices, with delivery in two days.",
  supportEmail: "help@atlas.test",
  privacyUrl: "https://atlas.test/privacy",
  brandingDoneAt: new Date("2026-10-01T10:00:00Z"),
  listingDoneAt: new Date("2026-10-01T10:00:00Z"),
  publishingDoneAt: new Date("2026-10-01T10:00:00Z"),
};

/** A shop whose setup is done, its icon as the stores ask. */
export async function readyShop(more: Partial<App> = {}, language: "en" | "ar" | "tr" = "en"): Promise<{ phone: Phone; hand: Handed }> {
  const phone = await phoneWith({ appType: "store", connector: { kind: "catalog" }, ...READY, ...more }, language);
  const icon = newId();
  await world.store.createAsset({ id: icon, clientId: phone.client.id, kind: "icon", blobKey: `assets/${icon}.png`, contentType: "image/png", size: 45, createdAt: new Date() });
  world.blobs.set(`assets/${icon}.png`, { data: pngOf(1024, 1024), contentType: "image/png" });
  await world.store.updateApp(phone.app.id, { iconAssetId: icon, hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, reviewPhone: "+905550000001", reviewEmail: "review@atlas.test", reviewCode: "482913", ...more.hostedSettings } }, new Date());
  return { phone, hand: handed(phone) };
}

/** A build of the phone's app, ready with its files unless said otherwise. */
export async function buildOf(phone: Phone, patch: Partial<Build> = {}): Promise<Build> {
  const now = new Date("2026-10-11T10:00:00Z");
  return world.store.createBuild({
    id: newId(),
    clientId: phone.client.id,
    appId: phone.app.id,
    versionName: "1.2.0",
    status: "ready",
    stages: { queued: "done", android: "done", ios: "skipped", upload_play: "skipped", upload_testflight: "skipped" },
    config: { app_name: "Atlas Shop", short_name: "Atlas", branding: { primary_color: "#112233", splash_color: "#ffffff", template: "classic", font: "inter" } } as unknown as Build["config"],
    storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
    autoPublish: true,
    artifacts: (["apk", "aab", "keystore", "store_assets"] as const).map((kind) => ({ kind, url: `https://builds.example.com/1/${kind}.zip` })),
    message: null,
    logUrl: null,
    sourceCommit: "abc123",
    createdAt: now,
    startedAt: now,
    finishedAt: new Date(now.getTime() + 20 * 60_000),
    updatedAt: now,
    ...patch,
  });
}

/** What the stores answer: Google's and Apple's own addresses, and each call made. */
export function stores(status = 200): string[] {
  const calls: string[] = [];
  vi.stubGlobal("fetch", async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = String(input instanceof Request ? input.url : input);
    calls.push(`${init.method ?? "GET"} ${url}`);
    if (status !== 200) return new Response("{}", { status });
    if (url === "https://oauth2.googleapis.com/token") return Response.json({ access_token: "ya29.token" });
    if (url.endsWith("/edits") && init.method === "POST") return Response.json({ id: "edit-1" });
    if (url.includes("/apps?filter")) return Response.json({ data: [{ id: "6450000001" }] });
    if (url.includes("/appStoreVersions?")) return Response.json({ data: [{ id: "v2", attributes: { createdDate: "2026-10-20T00:00:00Z" } }] });
    if (url.includes("hasedRelease")) return Response.json({ data: { id: "phase-1" } });
    return Response.json({});
  });
  return calls;
}

/** Opens each collection in Turkish, Arabic and English: its list and every entry, its form, every file. `names`: what stays as it is in Arabic. */
export async function openAll(phone: Phone, kinds: string[], names: RegExp = /^$/): Promise<void> {
  const at = `apps/${phone.app.id}/content`;
  for (const language of ["tr", "ar", "en"] as const) {
    await phone.call("PUT", "me/language", { body: { language } });
    const { COLLECTIONS } = await import("@/lib/owner/content/collections");
    const wrong: string[] = [];
    const see = async (where: string, query: Record<string, string> = {}) => {
      const r = await phone.call("GET", `${at}/${where}`, { query });
      expect(r.status, `${language} ${where}: ${JSON.stringify(r.body)}`).toBe(200);
      expect(textsOf(r.body).filter((t) => KEY.test(t)), `${language} ${where}`).toEqual([]);
      // No tag of the website's pages, no address that asks to sign in, and nothing that sells.
      expect(textsOf(r.body).filter((t) => /<\/?\w+>/.test(t) && !t.startsWith("<a ")), `${language} ${where}`).toEqual([]);
      expect(textsOf(r.body).filter((t) => /yallapp\.test\/(?:dashboard|admin|studio)|^\/(?:dashboard|admin|studio)/.test(t)), `${language} ${where}`).toEqual([]);
      if (language === "ar") wrong.push(...latin(r.body, names).map((t) => `${where}: ${t}`));
      return r.body;
    };
    for (const kind of kinds) {
      const x = COLLECTIONS.find((one) => one.id === kind)!;
      expect(x, kind).toBeDefined();
      const ids: string[] = [];
      if (x.page) ids.push("page");
      else if (x.single) await see(`${kind}/form`);
      else ids.push(...(await see(kind)).items.map((i: any) => i.id));
      for (const id of ids) {
        const body = await see(`${kind}/items/${id}`);
        if (body.can_edit) await see(`${kind}/form`, { item: id });
      }
    }
    expect(wrong, "not in Arabic").toEqual([]);
  }
  await phone.call("PUT", "me/language", { body: { language: "en" } });
}

export { world };
