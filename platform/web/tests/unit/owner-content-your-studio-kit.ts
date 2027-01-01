import { expect } from "vitest";
import type { App } from "@/lib/data/types";
import { loadLayout, saveDraft } from "@/lib/pages/layout";
import { phoneWith, world, type Phone } from "./owner-content-kit";
import { activateClient } from "@/lib/admin/clients";
import { KEY, NOW, days } from "./helpers";

/** 326 A Studio project on the phone, for the tests of its pages (your-studio*.ts). */

export const LANGS = ["en", "ar", "tr"] as const;
type Body = any; // eslint-disable-line @typescript-eslint/no-explicit-any
interface FieldJson {
  name: string;
  type: string;
  label: string;
  options: { value: string; label: string }[] | null;
  when: { field: string; is: string[] } | null;
}
export interface ActionJson {
  id: string;
  fields: FieldJson[];
  values: Record<string, string>;
  rows?: Record<string, Record<string, string>[]>;
  pictures?: Record<string, { id: string }[]>;
}

export interface Studio extends Phone {
  at: string;
  get: (path: string, query?: Record<string, string>) => Promise<Body>;
  /** One of an entry's buttons (or the list's), its form filled in with what it starts with and `values`. */
  press: (path: string, action: string, values?: Record<string, unknown>, more?: { parent?: string; picks?: Record<string, string>; rows?: Record<string, unknown[]>; pictures?: Record<string, { kept?: string[]; added?: string[] }>; items?: string[] }) => Promise<{ status: number; body: Body }>;
  now: () => Promise<App>;
  draft: () => Promise<import("@/lib/pages/types").LayoutContent>;
}

export const buttonsOf = (body: Body): ActionJson[] => [...(body.tools ?? []), ...(body.actions ?? []), ...(body.sections ?? []).flatMap((s: Body) => s.actions ?? []), ...(body.head ?? []).flatMap((s: Body) => s.actions ?? [])];
const withParts = (parent?: string, picks?: Record<string, string>) => ({ ...(parent ? { parent } : {}), ...Object.fromEntries(Object.entries(picks ?? {}).map(([k, v]) => [`pick.${k}`, v])) });

export async function studioWith(app: Partial<App> & Pick<App, "appType">, language: (typeof LANGS)[number] = "en"): Promise<Studio> {
  const phone = await phoneWith({ section: "studio", appName: "Gulizar", primaryColor: "#8A1538", brandingDoneAt: NOW, ...app } as Partial<App> & Pick<App, "appType">, language);
  // A Studio plan with own templates and designs, and motion in the app.
  await activateClient(world.store, { clientId: phone.client.id, appId: phone.app.id, plan: "studio_9", activeUntil: days(365), paymentNote: "" }, KEY, NOW);
  const at = `apps/${phone.app.id}/content`;
  const get: Studio["get"] = async (path, query = {}) => {
    const r = await phone.call("GET", `${at}/${path}`, { query });
    expect(r.status, `${path} ${JSON.stringify(r.body).slice(0, 300)}`).toBe(200);
    return r.body;
  };
  const now = async () => (await world.store.getAppById(phone.app.id))!;
  return {
    ...phone,
    at,
    get,
    now,
    draft: async () => (await loadLayout(world.store, await now(), NOW)).draft,
    press: async (path, action, values = {}, { parent, picks, rows, pictures, items } = {}) => {
      const shown = await get(path, withParts(parent, picks));
      const button = items ? (shown.bulk as ActionJson[]).find((b) => b.id === action) : buttonsOf(shown).find((b) => b.id === action);
      expect(button, `${path} has ${action}: ${buttonsOf(shown).map((b) => b.id).join()}`).toBeTruthy();
      const names = new Set((button!.fields ?? []).flatMap((f) => (f.type === "checks" ? f.options!.map((o) => o.value) : f.type === "place" ? [`${f.name}.lat`, `${f.name}.lng`] : [f.name])));
      for (const name of Object.keys(values)) expect(names, `${action} has the field ${name}`).toContain(name);
      const kept = Object.fromEntries(Object.entries(button!.pictures ?? {}).map(([name, list]) => [name, { kept: list.map((p) => p.id), added: [] }]));
      return phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values: { ...button!.values, ...values }, rows: { ...button!.rows, ...rows }, pictures: { ...kept, ...pictures }, ...(parent ? { parent } : {}), ...(picks ? { picks } : {}), ...(items ? { items } : {}) } });
    },
  };
}

/** What a screen says: everything but names, IDs, addresses and what a form holds. */
export const spoken = (body: Body): string[] =>
  Array.isArray(body) ? body.flatMap(spoken) : body && typeof body === "object" ? Object.entries(body).flatMap(([key, x]) => (["id", "name", "values", "rows", "pictures", "to", "when", "from", "image_url", "image_urls", "thumb_url", "icon", "collection"].includes(key) ? [] : key === "value" && "label" in body && Object.keys(body).length === 2 ? [] : typeof x === "string" ? [x] : spoken(x))) : [];

/** A key of the dictionary shown as it is, a value that isn't there. */
export function expectWords(body: Body, where: string): void {
  for (const text of spoken(body)) {
    expect(text, where).not.toMatch(/\b(?:studio|studioKit|phoneStudio|studioMarket|shopTypes|customLook|pages|media|start|stories|setup|samples)\.[a-z][A-Za-z]*(?:_[a-z_]+)?(?![a-z./])/);
    expect(text, where).not.toMatch(/\bundefined\b|\[object |\bNaN\b/);
  }
}

/** The whole draft replaced, as another editor would save it. */
export const saveLayout = async (s: Studio, change: (draft: Awaited<ReturnType<Studio["draft"]>>) => Awaited<ReturnType<Studio["draft"]>>) => {
  // A moment of its own: the time of the save is how a change made elsewhere is told, to the thousandth of a second.
  await new Promise((done) => setTimeout(done, 2));
  const r = await saveDraft(world.store, await s.now(), change(await s.draft()), new Date());
  expect(r.ok, JSON.stringify(r).slice(0, 400)).toBe(true);
};
