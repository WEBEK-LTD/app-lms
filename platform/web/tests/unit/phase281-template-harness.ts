import { createHash } from "node:crypto";
import type { ReactNode } from "react";
import { expect } from "vitest";
import { kindById } from "@/lib/app/kinds";
import { registerClient } from "@/lib/auth/accounts";
import { getBlobStore } from "@/lib/blobs";
import type { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { loadLayout, saveDraft } from "@/lib/pages/layout";
import type { StudioNode } from "@/lib/pages/types";
import { en as appEn } from "@/lib/studio/app-words";
import { makeStudioProject } from "@/lib/studio/new-project";
import { TEMPLATES, type SectionWord } from "@/lib/studio/sections";
import { joinAsDesigner } from "@/lib/studio-market/designers";
import { decideReview } from "@/lib/studio-market/review";
import { sendForReview, startTemplate } from "@/lib/studio-market/templates";

/**
 * 281 part 5: what the page template tests share: the pages' HTML, its hash
 * (the ids the store makes for templates and accounts are random, so they're
 * left out of it), and Studio Market's templates published as a designer would.
 */

export async function html(node: ReactNode): Promise<string> {
  const { renderToReadableStream } = await import("react-dom/server");
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

/** The page's hash, its random ids (templates, versions, accounts) taken out. */
export const sha = (text: string) => createHash("sha256").update(text.replace(UUID, "<id>")).digest("hex");

const BLANK = TEMPLATES.find((t) => t.id === "blank")!;
const words = (name: string) => (word: SectionWord) => String(appEn[word]).replaceAll("{app}", name);

/** A published template of a designer of its own: 3 months at $24 and lifetime at $149, or free. */
export async function publishedTemplate(store: MemoryStore, n: number, options: { title: string; slug: string; free?: boolean; now: Date }) {
  const now = options.now;
  const name = `Studio ${n}`;
  const { client } = await registerClient(store, { name, email: `designer-${n}@templates.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, now);
  const joined = await joinAsDesigner(store, { id: client.id }, { name, slug: `designer-${n}`, country: "TR", bio: "Calm shops.", terms: true }, now);
  if (!joined.ok) throw new Error("join");
  const app: App = await makeStudioProject(store, { clientId: client.id, name: `${name} project`, kind: kindById("store")!, source: "catalog", template: BLANK, words: words(name), lang: "en" }, now);
  const record = await loadLayout(store, app, now);
  const first = record.draft.pages.findIndex((x) => x.studio);
  const pages = record.draft.pages.map((p, i) => (i === first && p.studio ? { ...p, studio: { ...p.studio, body: { ...p.studio.body, children: [{ id: "t1", type: "text", text: "Hello" } as StudioNode] } } } : p));
  expect((await saveDraft(store, app, { ...record.draft, pages }, now)).ok).toBe(true);
  let t = await startTemplate(store, joined.designer, app, now);
  await store.updateMarketTemplate(
    t.id,
    {
      texts: { en: { title: options.title, short: "Peonies, calmly.", description: "A flower shop.\n\nCalm and bright." }, ar: { title: `بيت ${n}`, short: "فاوانيا بهدوء.", description: "متجر زهور." } },
      screens: [(await loadLayout(store, app, now)).draft.pages.find((p) => p.studio)!.slug],
      free: options.free ?? false,
      plans: options.free
        ? []
        : [
            { period: "3m", cents: 2400 },
            { period: "life", cents: 14900 },
          ],
    },
    now,
  );
  t = (await store.getMarketTemplate(t.id))!;
  const sent = await sendForReview({ store, blobs: getBlobStore(), now, baseUrl: "https://yallapp.com.tr" }, t, app, { rights: true, note: "" }, `designer-${n}@templates.test`);
  if (!sent.ok) throw new Error(sent.message);
  const decided = await decideReview(store, sent.template, { decision: "approved", notes: "", teamNote: "", checks: [] }, { email: "deniz@yallapp.test", name: "Deniz" }, now);
  if (!decided.ok) throw new Error("review");
  // Its address of our own: the one the store makes ends in random letters.
  expect(await store.updateMarketTemplate(t.id, { slug: options.slug }, now)).toBe(true);
  return (await store.getMarketTemplate(t.id))!;
}
