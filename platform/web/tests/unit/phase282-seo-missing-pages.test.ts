import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getStore } from "@/lib/data";
import { MemoryStore } from "@/lib/data/memory";
import { clearSeoRedirectCache, KEPT_ANSWER, REDIRECT_WAIT_MS, redirectOrNotFound, seoRedirects } from "@/lib/seo-bot/redirects";
import type { SeoRedirect } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";

/**
 * 282.8 An address that isn't there under /docs, /solutions and /compare. Those
 * pages are made ahead of time, where Next.js refuses `connection()`: the
 * visitor got "server error" instead of "not found", or of their redirect.
 */

// As Next.js does it on a page made ahead of time: asking for the request is an error.
const asked = vi.hoisted(() => ({ connection: 0 }));
vi.mock("next/server", async (original) => ({
  ...(await original<object>()),
  connection: async () => {
    asked.connection++;
    throw Object.assign(new Error("Page changed from static to dynamic at runtime"), { digest: "DYNAMIC_SERVER_USAGE" });
  },
  after: () => undefined,
}));

const redirect = (patch: Partial<SeoRedirect> & Pick<SeoRedirect, "fromPath" | "toPath">): SeoRedirect => ({
  id: 0,
  lang: "all",
  code: 301,
  hits: 0,
  lastHitAt: null,
  note: null,
  createdAt: NOW,
  createdBy: "owner@yallapp.test",
  updatedAt: NOW,
  updatedBy: "owner@yallapp.test",
  ...patch,
});

type Props = { params: Promise<Record<string, string>> };
type PageModule = { default: (props: Props) => Promise<ReactElement>; generateMetadata: (props: Props) => Promise<unknown>; revalidate?: number };

/** Every page made ahead of time with a changing part in its address, as src/app has them. */
const APP = path.join(import.meta.dirname, "../../src/app");
const MADE_AHEAD = readdirSync(APP, { recursive: true, encoding: "utf8" })
  .filter((file) => /\[[^\]]+\][/\\]page\.tsx$/.test(file) && /export (async )?function generateStaticParams/.test(readFileSync(path.join(APP, file), "utf8")))
  .sort();

const load = async (file: string) => (await import(path.join(APP, file))) as PageModule;

/** What an unknown item gives: the digest Next.js reads ("NEXT_HTTP_ERROR_FALLBACK;404", "NEXT_REDIRECT;…"), or "a page". */
async function answer(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
    return "a page";
  } catch (error) {
    return String((error as { digest?: unknown }).digest ?? error);
  }
}

const propsOf = (item: string): Props => ({ params: Promise.resolve({ lang: "ar", slug: item, id: item, name: item }) });

/** The route's page, down to the server component it shows. */
const pageAnswer = (file: string, item: string) =>
  answer(async () => {
    const shown = await (await load(file)).default(propsOf(item));
    return (shown.type as (props: unknown) => Promise<unknown>)(shown.props);
  });

beforeEach(() => {
  asked.connection = 0;
  clearSeoRedirectCache();
});

describe("282.8 an address that isn't there, among the pages made ahead of time", () => {
  it("covers the guides, the blog's articles, the solutions and the comparisons, in English and in the other languages", () => {
    expect(MADE_AHEAD).toEqual(["[lang]/blog/[slug]/page.tsx", "[lang]/compare/[name]/page.tsx", "[lang]/docs/[slug]/page.tsx", "[lang]/solutions/[id]/page.tsx", "blog/[slug]/page.tsx", "compare/[name]/page.tsx", "docs/[slug]/page.tsx", "solutions/[id]/page.tsx"]);
  });

  it.each(MADE_AHEAD)("%s answers not found, never a server error, and makes that answer again after 5 minutes", async (file) => {
    expect(await pageAnswer(file, "no-such-item")).toBe("NEXT_HTTP_ERROR_FALLBACK;404");
    // Its title is asked for too, before the page or with it.
    expect(await answer(async () => (await load(file)).generateMetadata(propsOf("no-such-item")))).toMatch(/^(a page|NEXT_HTTP_ERROR_FALLBACK;404)$/);
    expect(asked.connection).toBe(0);
    expect((await load(file)).revalidate).toBe(300);
  });

  it.each(MADE_AHEAD)("%s follows the redirect the team saved for an old address, in its language", async (file) => {
    const section = /(docs|blog|solutions|compare)/.exec(file)![1]!;
    const store = await getStore();
    const saved = await store.saveSeoRedirect(redirect({ fromPath: `/${section}/old-${section}`, toPath: "/pricing" }));
    try {
      expect(await pageAnswer(file, `old-${section}`)).toBe(`NEXT_REDIRECT;replace;${file.startsWith("[lang]") ? "/ar/pricing" : "/pricing"};308;`);
      expect(asked.connection).toBe(0);
    } finally {
      await store.deleteSeoRedirect(saved!.id);
    }
  });

  it("still asks for the request everywhere else, so that answer is never kept", async () => {
    await expect(redirectOrNotFound("en", "/no-such-page")).rejects.toMatchObject({ digest: "DYNAMIC_SERVER_USAGE" });
    expect(asked.connection).toBe(1);
  });

  it("keeps an answer only from redirects read in the last seconds, and waits longer for a slow database", async () => {
    const store = new MemoryStore();
    await store.saveSeoRedirect(redirect({ fromPath: "/docs/old", toPath: "/docs" }));
    expect(await seoRedirects({ store: async () => store, now: 1_000 })).toHaveLength(1);
    await store.saveSeoRedirect(redirect({ fromPath: "/docs/older", toPath: "/docs" }));
    // Another server instance's copy from 4 seconds ago is still used, one from 6 seconds ago isn't; elsewhere it is, for a minute.
    expect(await seoRedirects({ store: async () => store, now: 5_000, ...KEPT_ANSWER })).toHaveLength(1);
    expect(await seoRedirects({ store: async () => store, now: 7_000 })).toHaveLength(1);
    expect(await seoRedirects({ store: async () => store, now: 7_000, ...KEPT_ANSWER })).toHaveLength(2);
    // A database slower than the other pages wait for.
    clearSeoRedirectCache();
    const slow = async () => {
      await new Promise((resolve) => setTimeout(resolve, REDIRECT_WAIT_MS * 2));
      return store;
    };
    expect(await seoRedirects({ store: slow })).toBeNull();
    clearSeoRedirectCache();
    expect(await seoRedirects({ store: slow, ...KEPT_ANSWER })).toHaveLength(2);
    clearSeoRedirectCache();
  });
});
