import { phoneWith, textsOf, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";

/** 326 The help centre and the legal pages in the app. */

let phone: Phone;
let at: string;
beforeEach(async () => {
  phone = await phoneWith({ appType: "store", connector: { kind: "catalog" } }, "ar");
  at = `apps/${phone.app.id}/content`;
});
const get = async (path: string, query = {}) => (await phone.call("GET", `${at}/${path}`, { query })).body;

describe("326 help on the phone", () => {
  it("lists the articles in the person's language, finds one by its words, and reads it in blocks", async () => {
    const list = await get("help");
    expect(list.total).toBeGreaterThan(40);
    expect(list.items[0].title).toMatch(/[\u0600-\u06ff]/);
    expect(list.filters.length).toBeGreaterThan(5);
    const found = await get("help", { q: "كوبون" });
    expect(found.total).toBeGreaterThan(0);
    expect(found.total).toBeLessThan(list.total);
    const article = await get("help/items/your-app-setup").catch(() => null) ?? (await get(`help/items/${list.items[0].id}`));
    const rich = article.sections?.[0].rich ?? (await get(`help/items/${list.items[0].id}`)).sections[0].rich;
    expect(rich.length).toBeGreaterThan(3);
    expect(new Set(rich.map((b: { t: string }) => b.t))).toContain("p");
  });

  it("keeps links between articles in the app, and others whole", async () => {
    const list = [...(await get("help")).items, ...(await get("help", { page: 2 })).items] as { id: string }[];
    const links: string[] = [];
    for (const { id } of list.slice(0, 25)) {
      const walk = (x: unknown): void => {
        if (Array.isArray(x)) x.forEach(walk);
        else if (x && typeof x === "object") {
          if ((x as { t?: string }).t === "link") links.push((x as { href: string }).href);
          Object.values(x).forEach(walk);
        }
      };
      walk((await get(`help/items/${id}`)).sections[0].rich);
    }
    expect(links.some((l) => l.startsWith("content:help/"))).toBe(true);
    expect(links.filter((l) => !/^(content:(help|terms|privacy|refund)\/|https?:|mailto:|tel:)/.test(l))).toEqual([]);
  });

  it("reads the terms, the privacy policy and the refund policy", async () => {
    for (const page of ["terms", "privacy", "refund"]) {
      const text = await get(`${page}/items/page`);
      expect(textsOf(text.sections).join(" ").length, page).toBeGreaterThan(1500);
      expect(textsOf(text).join(" "), page).not.toContain("{{");
    }
  });
});
