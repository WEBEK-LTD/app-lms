import { describe, expect, it } from "vitest";
import { field } from "@/lib/owner/content/build";
import * as engine from "@/lib/owner/content/engine";

/** 326 What the engine answers with, whatever a collection put there. */

const keys = {
  id: "keys",
  icon: "key",
  label: () => "Keys",
  addLabel: () => "Add a key",
  list: async () => [{ id: "1", title: "One" }],
  detail: async () => ({ title: "One", sections: [], actions: [{ id: "change", label: "Change", fields: [field.secret("token", "Token")], values: { token: "kept-by-mistake" } }] }),
  form: async () => ({ fields: [field.text("name", "Name"), field.secret("token", "Token")], values: { name: "One", token: "kept-by-mistake" } }),
  save: { data: () => undefined, action: async () => ({ ok: true }) },
  acts: { change: { action: async () => ({ ok: true }) } },
  files: { report: async () => ({ name: "report.csv", type: "text/csv", data: Buffer.from("a,b") }) },
};
const host = (query = ""): never => ({ who: {}, req: { method: "GET", path: [], query: new URLSearchParams(query), body: undefined }, c: { k: (x: string) => x, t: (x: string) => x, parent: null, picked: {}, link: (x: string) => x, lang: "en" }, collections: [keys], may: () => true, closed: false, run: async () => ({ ok: true }), waiting: async () => [], forget: async () => undefined, fresh: async (c: unknown) => c }) as never;

describe("326 the content engine", () => {
  it("never answers with a secret that is saved", async () => {
    const form = await engine.getForm(host("item=1"), { collection: "keys" });
    expect(form.body).toMatchObject({ values: { name: "One", token: "" } });
    const item = await engine.getItem(host(), { collection: "keys", item: "1" });
    expect(JSON.stringify(item.body)).toContain('"change"');
    expect(JSON.stringify(item.body)).not.toContain("kept-by-mistake");
  });

  it("gives the files a collection has, and no other word", async () => {
    expect((await engine.getFile(host(), { collection: "keys", file: "report" })).file).toMatchObject({ name: "report.csv" });
    for (const file of ["constructor", "toString", "__proto__", "nothing"]) await expect(engine.getFile(host(), { collection: "keys", file })).rejects.toMatchObject({ status: 404 });
  });
});
