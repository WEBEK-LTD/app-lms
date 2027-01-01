import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { knowsContentIcon } from "./content-icons";
import { ADMIN_AREAS, ADMIN_COLLECTIONS } from "@/lib/staff/content/collections";
import { ADMIN_GROUPS } from "@/lib/staff/content/groups";

/**
 * 326 The whole admin is on the phone: every page under app/admin has its
 * place there, and every server action of the admin is behind a button or a
 * form of it, or is named here with the reason it isn't.
 */

const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)]));

/** Actions the phone does in another way. */
const ELSEWHERE: Record<string, string> = {
  searchClientsAction: "the website's search palette: the clients' list searches with the same function and choices",
  manageClientAction: "switches the browser to the client's dashboard: the phone opens the app itself (lib/staff/content/as-client.ts)",
  stopManagingAction: "and back: the phone's own way back does it",
};

describe("326 the admin on the phone", () => {
  it("has every page of the admin", () => {
    const pages = files("src/app/admin").filter((f) => f.endsWith("/page.tsx")).map((f) => f.slice("src/app/admin/".length, -"/page.tsx".length)).map((f) => (f === "page.tsx".slice(0, 0) ? "" : f));
    const known = new Map(ADMIN_AREAS.flatMap((a) => Object.entries(a.pages)));
    const real = pages.filter((p) => p !== "[...missing]");
    expect(real.filter((p) => !known.has(p)).sort()).toEqual([]);
    expect([...known.keys()].filter((p) => !real.includes(p))).toEqual([]);
    const ids = new Set(ADMIN_COLLECTIONS.map((c) => c.id));
    for (const [page, id] of known) expect(ids, `${page || "the Overview"} is ${id}`).toContain(id);
  });

  it("has every action of the admin", () => {
    const used = files("src/lib/staff").map((f) => readFileSync(f, "utf8")).join("\n");
    const left: string[] = [];
    for (const file of files("src/app/actions").filter((f) => /\/admin(-[a-z-]+)?\.tsx?$|\/site-editor\.tsx$/.test(f))) {
      for (const [, name] of readFileSync(file, "utf8").matchAll(/^export (?:async function|const) (\w+)/gm)) if (!new RegExp(`\\b${name}\\b`).test(used) && !(name! in ELSEWHERE)) left.push(name!);
    }
    expect(left).toEqual([]);
    for (const reason of Object.values(ELSEWHERE)) expect(reason.length).toBeGreaterThan(10);
  });

  it("describes each collection well", () => {
    const ids = ADMIN_COLLECTIONS.map((c) => c.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    const groups = new Set<string>(ADMIN_GROUPS.map((g) => g.id));
    for (const c of ADMIN_COLLECTIONS) {
      expect(groups, `${c.id} is in ${c.group}`).toContain(c.group);
      expect(knowsContentIcon(c.icon), `${c.id}'s icon ${c.icon} is on the phone (business/tool/content_icons.py)`).toBe(true);
      if (c.parent) expect(ids, `${c.id}'s parent`).toContain(c.parent);
      expect(Boolean(c.list || c.pages) || c.single || c.page || c.listed === false || Boolean(c.parent), `${c.id} opens`).toBe(true);
    }
  });
});
