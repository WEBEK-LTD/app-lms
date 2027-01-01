import { describe, expect, it } from "vitest";
import type { App } from "@/lib/data/types";
import type { StudioNode } from "@/lib/pages/types";
import { buttonsOf, expectWords, LANGS, studioWith, type Studio } from "./owner-content-your-studio-kit";

/**
 * 326 Every element, ready section and premium map Studio has, added and
 * opened on the phone in the three languages; and a form sent back as it was
 * shown changes nothing, so no element loses what its template gave it.
 */

const APPS: [string, Partial<App> & Pick<App, "appType">][] = [
  ["a shop", { appType: "store" }],
  ["an academy", { appType: "lms" }],
  ["a marketplace", { appType: "food", vertical: "marketplace" } as Partial<App> & Pick<App, "appType">],
  ["a school", { appType: "school" }],
  ["a taxi company", { appType: "rides" }],
];
const nodesOf = (node: StudioNode): StudioNode[] => [node, ...(node.children ?? []).flatMap(nodesOf), ...(node.card ? nodesOf(node.card) : [])];

async function setUp(app: Partial<App> & Pick<App, "appType">, lang: (typeof LANGS)[number]): Promise<{ s: Studio; slug: string; kinds: string[] }> {
  const s = await studioWith(app, lang);
  const made = await s.save("studio-pages", { "name.en": "Everything", template: "blank" });
  const slug = made.body.id as string;
  const form = await s.get("studio-blocks/form", { parent: slug });
  expectWords(form, `${lang} the kinds`);
  return { s, slug, kinds: form.fields.find((f: { name: string }) => f.name === "kind").options.map((o: { value: string }) => o.value) };
}
const studioOf = async (s: Studio, slug: string) => (await s.draft()).pages.find((p) => p.slug === slug)!.studio!;
/** The pictures an element can't be without. */
async function sent(s: Studio, kind: string) {
  const pictures: Record<string, { kept: string[]; added: string[] }> = {};
  for (const name of { "new:image": ["picture"], "new:gallery": ["photos"], "new:before_after": ["before", "after"] }[kind] ?? []) pictures[name] = { kept: [], added: [await s.picture()] };
  return pictures;
}
/** One of each: a kind of element with the same settings has the same forms. */
const seen = new Set<string>();
const first = (node: StudioNode, lang = "") => {
  const same = `${lang} ${node.type}:${Object.keys(node).sort().join()}`;
  return !seen.has(same) && Boolean(seen.add(same));
};
/** What one text has where the other goes another way. */
const change = (a: string, b: string) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  return `${a.slice(Math.max(0, i - 60), i + 60)}  =>  ${b.slice(Math.max(0, i - 60), i + 60)}`;
};

/** The names of an element's buttons and fields, which are always in the person's language. */
const labelsOf = (page: unknown): string[] => buttonsOf(page).flatMap((b) => [(b as unknown as { label: string }).label, ...(b.fields ?? []).map((f) => f.label)]);
/** Names that are the same in every language. */
const SAME = /^(?:[\d\s:/×x%·+-]+|Android|iOS|WhatsApp|SVG|[HSLV])$/;

describe.each(APPS)("every kind of element in %s", (_name, app) => {
  it("is added, opened, and kept as it is by its forms", async () => {
    const { s, slug, kinds } = await setUp(app, "en");
    const wrong = new Map<string, string>();
    for (const kind of kinds) {
      const made = await s.save("studio-blocks", { kind, ...(kind === "new:video" ? { video: "https://gulizar.test/film.mp4" } : {}) }, { parent: slug, pictures: await sent(s, kind) });
      if (made.status !== 201) {
        wrong.set(kind, JSON.stringify(made.body));
        continue;
      }
      const studio = await studioOf(s, slug);
      const node = studio.body.children!.find((n) => n.id === made.body.id)!;
      for (const one of nodesOf(node)) {
        if (!first(one)) continue;
        const page = await s.get(`studio-blocks/items/${one.id}`, { parent: slug });
        expectWords(page, `${kind} ${one.type}`);
        for (const button of buttonsOf(page).filter((b) => b.fields?.length && !["move_to", "wrap", "save_template"].includes(b.id))) {
          const before = JSON.stringify(await studioOf(s, slug));
          const r = await s.call("POST", `${s.at}/studio-blocks/items/${one.id}/actions/${button.id}`, { body: { parent: slug, values: button.values, rows: button.rows ?? {}, pictures: Object.fromEntries(Object.entries(button.pictures ?? {}).map(([name, list]) => [name, { kept: list.map((p) => p.id), added: [] }])) } });
          const after = JSON.stringify(await studioOf(s, slug));
          if (r.status !== 200) wrong.set(`${one.type} ${button.id}`, `${kind}: ${JSON.stringify(r.body)}`);
          else if (after !== before) wrong.set(`${one.type} ${button.id}`, `${kind}: ${change(before, after)}`);
        }
        for (const child of page.children ?? []) {
          if (child.collection !== "studio-parts") continue;
          const list = await s.get("studio-parts", { parent: child.to.parent });
          expectWords(list, `${kind} ${child.to.parent}`);
          for (const item of list.items.slice(0, 1)) expectWords(await s.get(`studio-parts/items/${item.id}`, { parent: child.to.parent }), `${kind} ${child.to.parent}`);
        }
      }
      expect((await s.call("DELETE", `${s.at}/studio-blocks/items/${made.body.id}`, { query: { parent: slug } })).status).toBe(204);
    }
    expect([...wrong].map((w) => w.join(": ")).join("\n")).toBe("");
  }, 300_000);
});
describe.each(["ar", "tr"] as const)("every kind of element in %s", (lang) => {
  it.each(APPS.slice(0, 3))("says everything in %s", async (_name, app) => {
    const { s, slug, kinds } = await setUp(app, lang);
    for (const kind of kinds.filter((k) => !k.startsWith("section:"))) {
      const made = await s.save("studio-blocks", { kind, ...(kind === "new:video" ? { video: "https://gulizar.test/film.mp4" } : {}) }, { parent: slug, pictures: await sent(s, kind) });
      const node = (await studioOf(s, slug)).body.children!.find((n) => n.id === made.body.id)!;
      for (const one of nodesOf(node).filter((n) => first(n, lang))) {
        const page = await s.get(`studio-blocks/items/${one.id}`, { parent: slug });
        expectWords(page, `${lang} ${kind} ${one.type}`);
        if (lang === "ar") expect(labelsOf(page).filter((x) => !/[\u0600-\u06ff]/.test(x) && !SAME.test(x)), `${kind} ${one.type}`).toEqual([]);
      }
      expect((await s.call("DELETE", `${s.at}/studio-blocks/items/${made.body.id}`, { query: { parent: slug } })).status).toBe(204);
    }
  }, 300_000);
});
