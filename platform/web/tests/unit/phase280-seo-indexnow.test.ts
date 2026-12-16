import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { getStore } from "@/lib/data";
import { MemoryStore } from "@/lib/data/memory";
import { indexNowBody, indexNowKeyText, indexNowLog, indexNowReachable, INDEXNOW_ENDPOINT, newIndexNowKey, submitIndexNow } from "@/lib/seo-bot/indexnow";
import { clearSeoSiteSettingsCache } from "@/lib/seo-bot/site-cache";
import { INDEXNOW_KEY } from "@/lib/seo-bot/site-settings";
import { GET } from "@/app/api/indexnow/[key]/route";
import nextConfig from "../../next.config";
import { NOW } from "./helpers";

const BASE = "https://yallapp.com.tr";
const KEY = "0123456789abcdef0123456789abcdef";
const by = "owner@yallapp.test";

async function storeWith(enabled: boolean, key: string | null = KEY): Promise<MemoryStore> {
  const store = new MemoryStore();
  await store.saveSeoSetting({ section: "indexnow", value: { enabled, key }, previous: null, updatedAt: NOW, updatedBy: by });
  return store;
}

const get = (key: string) => GET(new Request(`${BASE}/${key}.txt`), { params: Promise.resolve({ key }) } as Parameters<typeof GET>[1]);

afterEach(() => clearSeoSiteSettingsCache());

describe("280 IndexNow: the key file", () => {
  it("makes keys of 32 hex letters", () => {
    const key = newIndexNowKey();
    expect(key).toMatch(INDEXNOW_KEY);
    expect(newIndexNowKey()).not.toBe(key);
  });

  it("answers the key only while switched on, and only for the site's key", () => {
    expect(indexNowKeyText({ enabled: true, key: KEY }, KEY)).toBe(KEY);
    expect(indexNowKeyText({ enabled: true, key: KEY }, KEY.toUpperCase())).toBe(KEY);
    expect(indexNowKeyText({ enabled: false, key: KEY }, KEY)).toBeNull();
    expect(indexNowKeyText({ enabled: true, key: KEY }, "f".repeat(32))).toBeNull();
    expect(indexNowKeyText({ enabled: true, key: null }, KEY)).toBeNull();
  });

  it("GET /<key>.txt: 404 while off (the default), the key as plain text when on", async () => {
    clearSeoSiteSettingsCache();
    const off = await get(KEY);
    expect(off.status).toBe(404);
    const store = await getStore();
    await store.saveSeoSetting({ section: "indexnow", value: { enabled: true, key: KEY }, previous: null, updatedAt: NOW, updatedBy: by });
    try {
      clearSeoSiteSettingsCache();
      const on = await get(KEY);
      expect(on.status).toBe(200);
      expect(on.headers.get("content-type")).toMatch(/^text\/plain/);
      expect(await on.text()).toBe(KEY);
      expect((await get("a".repeat(32))).status).toBe(404);
    } finally {
      await store.saveSeoSetting({ section: "indexnow", value: { enabled: false, key: null }, previous: null, updatedAt: NOW, updatedBy: by });
      clearSeoSiteSettingsCache();
    }
  });

  it("next.config.ts sends /<32 hex>.txt to the key route, and nothing else", async () => {
    const rewrites = (await nextConfig.rewrites!()) as { source: string; destination: string }[];
    const rule = rewrites.find((r) => r.destination === "/api/indexnow/:key");
    expect(rule?.source).toBe("/:key([a-f0-9]{32}).txt");
    const { pathToRegexp } = (await import("next/dist/compiled/path-to-regexp" as string)) as { pathToRegexp: (s: string, k: unknown[], o: object) => RegExp };
    const re = pathToRegexp(rule!.source, [], { strict: true, delimiter: "/" });
    expect(re.test(`/${KEY}.txt`)).toBe(true);
    for (const other of ["/robots.txt", "/llms.txt", `/ar/${KEY}.txt`, `/${KEY}.xml`]) expect(re.test(other)).toBe(false);
    expect(readFileSync("src/app/api/indexnow/[key]/route.ts", "utf8")).toContain("indexNowKeyText");
  });
});

describe("280 IndexNow: telling it of changed pages", () => {
  it("sends our host, the key, where it is and our own addresses once each", () => {
    expect(indexNowBody(BASE, KEY, ["/pricing", "/ar/pricing", "/pricing", "https://other.example/x", `${BASE}/docs/a`, "/"])).toEqual({
      host: "yallapp.com.tr",
      key: KEY,
      keyLocation: `${BASE}/${KEY}.txt`,
      urlList: [`${BASE}/pricing`, `${BASE}/ar/pricing`, `${BASE}/docs/a`, BASE],
    });
  });

  it("only from a public https address", () => {
    expect(indexNowReachable(BASE)).toBe(true);
    expect(indexNowReachable("http://localhost:3000")).toBe(false);
    expect(indexNowReachable("https://localhost")).toBe(false);
    expect(indexNowReachable("http://yallapp.com.tr")).toBe(false);
  });

  it("sends nothing while it's off (the default)", async () => {
    const calls: string[] = [];
    const fake = (async (url: string) => {
      calls.push(url);
      return new Response(null, { status: 200 });
    }) as unknown as typeof fetch;
    expect(await submitIndexNow({ store: new MemoryStore(), base: BASE, fetch: fake }, ["/pricing"], by)).toBeNull();
    expect(await submitIndexNow({ store: await storeWith(false), base: BASE, fetch: fake }, ["/pricing"], by)).toBeNull();
    expect(await submitIndexNow({ store: await storeWith(true), base: "http://localhost:3000", fetch: fake }, ["/pricing"], by)).toBeNull();
    expect(calls).toEqual([]);
  });

  it("posts the changed pages when on, and keeps the result", async () => {
    const store = await storeWith(true);
    const sent: { url: string; body: unknown }[] = [];
    const fake = (async (url: string, init: RequestInit) => {
      sent.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(null, { status: 202 });
    }) as unknown as typeof fetch;
    const entry = await submitIndexNow({ store, base: BASE, fetch: fake, now: () => NOW }, ["/tr/pricing"], by);
    expect(entry).toEqual({ at: NOW.toISOString(), urls: 1, status: 202, error: null, by });
    expect(sent).toEqual([{ url: INDEXNOW_ENDPOINT, body: { host: "yallapp.com.tr", key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList: [`${BASE}/tr/pricing`] } }]);
    const failing = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    expect(await submitIndexNow({ store, base: BASE, fetch: failing, now: () => NOW }, ["/faq"], by)).toMatchObject({ status: 0, error: "offline" });
    const forbidden = (async () => new Response(null, { status: 403 })) as unknown as typeof fetch;
    expect(await submitIndexNow({ store, base: BASE, fetch: forbidden, now: () => NOW }, ["/faq"], by)).toMatchObject({ status: 403, error: "IndexNow answered 403" });
    expect((await indexNowLog(store)).map((e) => e.status)).toEqual([403, 0, 202]);
    // The log isn't a setting: the settings stay as they were.
    expect((await store.listSeoSettings()).map((r) => r.section).sort()).toEqual(["indexnow", "indexnow_log"]);
  });
});
