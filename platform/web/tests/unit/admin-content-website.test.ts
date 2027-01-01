import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { LEGAL_HISTORY } from "@/content/legal-history";
import { BASE_FIELD, legalDefault, legalHash } from "@/lib/content/legal-updates";
import { CONTENT_PAGES } from "@/lib/content/site";
import { FIELD_WORDS, PAGE_WORDS } from "@/lib/staff/content/collections/website-words";

/** 326 Admin › Website content in Yallapp Business. */

let team: Team;
beforeEach(async () => {
  team = await teamWith();
});
const ids = (list: { id: string }[]) => list.map((a) => a.id);

describe("326 the website's texts from the phone", () => {
  it("lists every page, and changes a text in each language", async () => {
    const list = await team.list("website-content");
    expect(list.total).toBe(CONTENT_PAGES.length);
    const page = await team.item("website-content", "features");
    expect(page.link).toBe("https://yallapp.test/features");
    expect(page.sections[0].lines.map((l: { to: { item: string } }) => l.to.item)).toEqual(["en", "ar", "tr"]);

    const english = await team.save("website-texts", { title: "All it does" }, { item: "en", parent: "features" });
    expect(english.body.message).toBe("Saved. It shows on the website now.");
    expect((await team.store.getSiteContent("features"))!.fields).toMatchObject({ title: "All it does" });
    await team.save("website-texts", { title: "كل ما يفعله", intro: "" }, { item: "ar", parent: "features" });
    const arabic = (await team.store.getSiteContent("features@ar"))!.fields;
    expect(arabic.title).toBe("كل ما يفعله");
    expect(arabic).not.toHaveProperty("intro");
    expect((await team.list("website-content", { filter: "edited" })).items[0].status.label).toBe("Edited (English, Arabic)");

    const shown = await team.item("website-texts", "ar", { parent: "features" });
    expect(shown.link).toBe("https://yallapp.test/ar/features");
    await team.act("website-texts", "reset", { id: "ar", parent: "features" });
    expect(await team.store.getSiteContent("features@ar")).toBeNull();
    expect(await team.store.getSiteContent("features")).not.toBeNull();
  });

  it("previews what is typed, and says what is wrong", async () => {
    const form = await team.form("website-texts", { parent: "faq", item: "en" });
    const shown = await team.act("website-texts", "preview", { of: "en", parent: "faq", values: { ...form.values, entries: "## Start\n\n### Who?\n\nUs: {{contact_email}}" } } as never);
    expect(shown.body.shows.at(-1).html).toContain("<h3");
    expect(shown.body.shows.at(-1).html).not.toContain("{{contact_email}}");
    expect(await team.store.getSiteContent("faq")).toBeNull();
    const wrong = await team.save("website-texts", { title: "", entries: "No groups" }, { item: "en", parent: "faq" });
    expect(wrong.body.errors).toEqual({ title: "Enter the title.", entries: "Add at least one ## group with a ### question." });
    team.speak("ar");
    expect((await team.save("website-texts", { title: "<b>x</b>" }, { item: "en", parent: "features" })).body.errors.title).toContain("HTML");
  });

  it("shows what a legal page's default changed, and adds the new text before saving", async () => {
    const old = LEGAL_HISTORY.privacy![0]!;
    await team.store.setSiteContent("privacy", { title: old.title, updated: old.updated, body: old.body, [BASE_FIELD]: old.hash }, "boss@yallapp.test", new Date("2026-10-20T00:00:00Z"));
    expect((await team.menu()).items.find((i) => i.id === "website-content")).toMatchObject({ count: 1 });
    expect((await team.list("website-content")).items.find((i: { id: string }) => i.id === "privacy")).toMatchObject({ waiting: true, status: { tone: "warn" } });
    const page = await team.item("website-texts", "en", { parent: "privacy" });
    expect(page.sections.some((s: { html?: string }) => s.html?.includes("Not in your version"))).toBe(true);
    const to = page.sections.flatMap((s: { facts: { to?: { item: string } }[] }) => s.facts).find((f: { to?: { item: string } }) => f.to)!.to;
    expect(to.item).toBe("en+new");

    const plain = await team.form("website-texts", { parent: "privacy", item: "en" });
    const added = await team.form("website-texts", { parent: "privacy", item: "en+new" });
    expect(added.values.body.length).toBeGreaterThan(plain.values.body.length);
    expect(added.values.updated).toBe(legalDefault("privacy", "en").updated);
    const body = added.values.body.split("\n").filter((line: string) => !line.startsWith("====")).join("\n");
    expect((await team.save("website-texts", { body }, { item: "en+new", parent: "privacy" })).body.message).toBe("Saved. It shows on the website now.");
    expect((await team.store.getSiteContent("privacy"))!.fields[BASE_FIELD]).toBe(legalHash(legalDefault("privacy", "en")));
    expect(textsOf((await team.item("website-texts", "en", { parent: "privacy" })).sections).join()).not.toContain("Not in your version");
  });

  it("is read by every role and changed by who may", async () => {
    team = await teamWith("viewer");
    const page = await team.item("website-texts", "en", { parent: "features" });
    expect(page.can_edit).toBe(false);
    expect((await team.save("website-texts", { title: "X" }, { item: "en", parent: "features" })).status).toBe(403);
  });

  it("names every page and field in Arabic and Turkish, and opens in three languages", async () => {
    expect(CONTENT_PAGES.filter((p) => p.group !== "Guides" && !PAGE_WORDS[p.key]).map((p) => p.key)).toEqual([]);
    expect([...new Set(CONTENT_PAGES.flatMap((p) => p.fields.flatMap((f) => [f.label, f.hint ?? ""])))].filter((t) => t && !FIELD_WORDS[t])).toEqual([]);
    await team.save("website-texts", { title: "Mine" }, { item: "tr", parent: "features" });
    await walk(team, ["website-content"]);
    for (const parent of ["features", "faq", "privacy", "doc-shopify", "home"]) await walk(team, ["website-texts"], { parent: { "website-texts": parent } });
    team.speak("ar");
    expect((await team.list("website-content")).items.filter((i: { title: string }) => !/[\u0600-\u06ff]/.test(i.title))).toEqual([]);
    expect(ids((await team.item("website-texts", "tr", { parent: "features" })).actions)).toEqual(["reset"]);
  });
});
