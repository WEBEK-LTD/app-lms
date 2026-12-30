import { phoneWith, type Phone } from "./owner-content-kit";
import { afterAll, beforeAll, expect, vi } from "vitest";
import { NOW } from "./helpers";

/** 315 A school's phone, for its tests: the day is the tests' own for the dashboard's actions too. */
beforeAll(() => void vi.useFakeTimers({ toFake: ["Date"], now: NOW }));
afterAll(() => void vi.useRealTimers());

export let phone: Phone;
export let at: string;

export async function openSchool(language: "en" | "ar" | "tr" = "en"): Promise<void> {
  phone = await phoneWith({ appType: "school", connector: { kind: "school" } } as never, language);
  at = `apps/${phone.app.id}/content`;
}

export const list = async (collection: string, query: Record<string, string> = {}) => (await phone.call("GET", `${at}/${collection}`, { query })).body;
export const item = async (collection: string, id: string, parent?: string) => (await phone.call("GET", `${at}/${collection}/items/${id}`, { query: parent ? { parent } : {} })).body;
export const act = (collection: string, id: string, action: string, values: Record<string, string> = {}, parent?: string) => phone.call("POST", `${at}/${collection}/items/${id}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });
export const remove = (collection: string, id: string, parent?: string) => phone.call("DELETE", `${at}/${collection}/items/${id}`, { query: parent ? { parent } : {} });
export const add = async (collection: string, values: Record<string, unknown>, options = {}) => {
  const made = await phone.save(collection, values, options);
  expect(made.body, JSON.stringify(made.body)).toMatchObject({ id: expect.any(String) });
  return made.body.id as string;
};

/** A class with a teacher, two students and a parent of the first. */
export async function school() {
  const teacher = await add("school-people", { role: "teacher", name: "Mona Adel", phone: "+201112223334", jobTitle: "Head of maths", workDay1: "on", workStart: "07:30", workEnd: "14:00" });
  const klass = await add("school-classes", { name: "Grade 5 A", grade: "Grade 5", homeroomTeacherId: teacher });
  const subject = await add("school-subjects", { name: "Mathematics" });
  const omar = await add("school-people", { role: "student", name: "Omar Hassan", phone: "+201001234567", classId: klass, code: "1023" });
  const lina = await add("school-people", { role: "student", name: "Lina Samy", phone: "+201001234568", classId: klass, code: "1024" });
  const parent = await add("school-people", { role: "parent", name: "Hassan Ali", phone: "+201007654321", children: "1023" });
  return { teacher, klass, subject, omar, lina, parent };
}
