import { expect } from "vitest";
import type { Phone } from "./owner-content-kit";

/** 315 What the tests of travel, homes, communities and stories share. */

const KEY = /^[a-z][A-Za-z]*\.[a-zA-Z_.]+$/;
const SHOWN = new Set(["label", "hint", "title", "subtitle", "text", "section", "confirm", "delete_text", "add_label", "empty", "message"]);

/** The words of an answer a person reads, by the name of what says them. */
export function words(body: unknown, only: ReadonlySet<string> = SHOWN): string[] {
  if (Array.isArray(body)) return body.flatMap((x) => words(x, only));
  if (!body || typeof body !== "object") return [];
  return Object.entries(body).flatMap(([name, value]) => (typeof value === "string" ? (only.has(name) ? [value] : []) : words(value, only)));
}

/** No key of the dictionary is shown as itself. */
export const noKeys = (body: unknown) => expect(words(body).filter((x) => KEY.test(x))).toEqual([]);

/** Every label, hint and section title has Arabic words; `but` are names and codes written the same everywhere. */
export function arabic(body: unknown, but: RegExp = /^$/) {
  noKeys(body);
  const labels = words(body, new Set(["label", "hint", "section", "confirm", "delete_text", "add_label", "empty"]));
  expect(labels.length).toBeGreaterThan(0);
  expect(labels.filter((x) => !/[\u0600-\u06ff]/.test(x) && !/^([A-Z]{3}|[\d\s★.,-]+|WhatsApp|UTC.*)$/.test(x) && !but.test(x))).toEqual([]);
}

/** The value of a fact by its label. */
export const factOf = (item: { sections: { facts: { label: string; value: string }[] }[] }, label: string) => item.sections.flatMap((s) => s.facts).find((f) => f.label === label)?.value;
/** A section by its title. */
export const sectionOf = (item: { sections: { title: string | null; text: string | null; facts: { label: string; value: string }[]; lines: { title: string; detail: string | null; amount: string | null }[] }[] }, title: string) => item.sections.find((s) => s.title === title);

/** A page of settings with some values changed, sent back as the phone does. */
export async function saveSettings(phone: Phone, collection: string, values: Record<string, string>) {
  const at = `apps/${phone.app.id}/content/${collection}`;
  const form = (await phone.call("GET", `${at}/form`)).body;
  for (const name of Object.keys(values)) expect(Object.keys(form.values), `${collection} has the field ${name}`).toContain(name);
  return phone.call("PUT", at, { body: { values: { ...form.values, ...values } } });
}
