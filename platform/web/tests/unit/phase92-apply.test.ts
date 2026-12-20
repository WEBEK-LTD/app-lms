import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  applicationMailValues,
  makeAgencyHref,
  readAgencyApplication,
  readPhone,
  readWebsite,
  submitAgencyApplication,
  typedValues,
  type ApplyDeps,
} from "@/lib/agencies/apply";
import { registerClient } from "@/lib/auth/accounts";
import type { AdminUser } from "@/lib/auth/session";
import { MemoryStore } from "@/lib/data/memory";
import type { AgencyApplication } from "@/lib/data/types";
import { EMAIL_TEMPLATES, renderTemplate } from "@/lib/email/templates";
import { localePath } from "@/i18n/paths";
import { RESERVED_SLUGS } from "@/lib/site-editor/addresses";
import { RESELLERS_WORDS } from "@/site/resellers-text";
import { NOW, days } from "./helpers";

/** 92.11 The resellers page's form: reading it, keeping an application, the limits, the team's email, and the admin's list. */

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

const state: { store: MemoryStore; admin: AdminUser; sent: { key: string; to: string; values: Record<string, unknown> }[]; failMail: boolean } = {
  store: new MemoryStore(),
  admin: { id: "admin-1", email: "team@yallapp.test", adminRole: "owner" } as unknown as AdminUser,
  sent: [],
  failMail: false,
};

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requestIp: async () => "203.0.113.40",
  requireAdmin: async () => state.admin,
}));
vi.mock("@/lib/contact", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/contact")>()),
  getContact: async () => ({ email: "hello@yallapp.test" }),
}));
vi.mock("@/lib/email/send", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/email/send")>()),
  sendTemplate: async (key: string, to: string, values: Record<string, unknown>) => {
    if (state.failMail) throw new Error("SMTP is down");
    state.sent.push({ key, to, values });
    return { ok: true };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const FORM = {
  name: "  Leyla   Kaya ",
  agencyName: "Kaya Digital",
  email: " Leyla@Kaya.Example ",
  phone: "+90 (532) 000-00-00",
  country: "tr",
  website: "kaya.example",
  clients: "6-20",
  message: "We build websites for cafés.\r\nWe'd like apps for them too.",
};

function fd(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

function application(over: Partial<AgencyApplication> = {}): AgencyApplication {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Leyla Kaya",
    agencyName: "Kaya Digital",
    email: "leyla@kaya.example",
    phone: "+905320000000",
    country: "TR",
    website: "https://kaya.example",
    clients: "6-20",
    message: "Hello",
    lang: "tr",
    status: "new",
    statusBy: null,
    statusAt: null,
    createdAt: NOW,
    ...over,
  };
}

async function redirected(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (error) {
    if (error instanceof Redirected) return error.url;
    throw error;
  }
  throw new Error("It didn't redirect");
}

beforeEach(() => {
  state.store = new MemoryStore();
  state.sent = [];
  state.failMail = false;
});

describe("92.11 reading the form", () => {
  it("reads every field, tidied: one-line names, a lower-case email, the phone as + and digits, the country's code, the website with https", () => {
    const read = readAgencyApplication(FORM, "tr");
    expect(read).toEqual({
      ok: true,
      input: {
        name: "Leyla Kaya",
        agencyName: "Kaya Digital",
        email: "leyla@kaya.example",
        phone: "+905320000000",
        country: "TR",
        website: "https://kaya.example",
        clients: "6-20",
        message: "We build websites for cafés.\nWe'd like apps for them too.",
        lang: "tr",
      },
    });
    // The website is optional; the page's language is one of ours.
    const bare = readAgencyApplication({ ...FORM, website: "  " }, "de");
    expect(bare.ok && bare.input.website).toBeNull();
    expect(bare.ok && bare.input.lang).toBe("en");
  });

  it("says which fields are empty, unusable or too long", () => {
    expect(readAgencyApplication({}, "en")).toEqual({
      ok: false,
      errors: { name: "required", agencyName: "required", email: "required", phone: "required", country: "required", clients: "required", message: "required" },
    });
    const read = readAgencyApplication(
      { ...FORM, name: "L", agencyName: "x".repeat(121), email: "leyla@", phone: "12", country: "ZZ", website: "not a site", clients: "1000", message: "m".repeat(2001) },
      "en",
    );
    expect(read).toEqual({
      ok: false,
      errors: { name: "invalid", agencyName: "long", email: "invalid", phone: "invalid", country: "invalid", website: "invalid", clients: "required", message: "long" },
    });
  });

  it("reads phone numbers as people type them, Arabic digits and 00 included", () => {
    expect(readPhone("+20 100 000 0000")).toBe("+201000000000");
    expect(readPhone("00905320000000")).toBe("+905320000000");
    expect(readPhone("905320000000")).toBe("+905320000000");
    expect(readPhone("‎+٢٠ ١٠٠ ٠٠٠ ٠٠٠٠")).toBe("+201000000000");
    expect(readPhone("+0 532")).toBeNull();
    expect(readPhone("call me")).toBeNull();
  });

  it("reads websites with or without https, never other schemes or bare words", () => {
    expect(readWebsite("kaya.example")).toBe("https://kaya.example");
    expect(readWebsite("http://kaya.example/work")).toBe("http://kaya.example/work");
    expect(readWebsite("javascript:alert(1)")).toBeNull();
    expect(readWebsite("localhost")).toBeNull();
  });

  it("gives back what was typed, never more than each field takes", () => {
    const values = typedValues({ ...FORM, message: "m".repeat(3000), fax: "spam", extra: "x" });
    expect(values.name).toBe(FORM.name);
    expect(values.message).toHaveLength(2000);
    expect(Object.keys(values).sort()).toEqual(["agencyName", "clients", "country", "email", "message", "name", "phone", "website"]);
  });
});

describe("92.11 keeping an application", () => {
  const deps = (over: Partial<ApplyDeps> = {}): ApplyDeps & { told: AgencyApplication[] } => {
    const told: AgencyApplication[] = [];
    return { store: state.store, now: NOW, ip: "203.0.113.7", notify: async (a) => void told.push(a), told, ...over };
  };

  it("keeps it as new and tells the team", async () => {
    const d = deps();
    const result = await submitAgencyApplication(d, FORM, "ar");
    expect(result.ok).toBe(true);
    const kept = result.ok ? result.application! : null;
    expect(kept).toMatchObject({ agencyName: "Kaya Digital", lang: "ar", status: "new", statusBy: null, statusAt: null, createdAt: NOW });
    expect(await state.store.getAgencyApplication(kept!.id)).toEqual(kept);
    expect(d.told.map((a) => a.id)).toEqual([kept!.id]);
  });

  it("keeps nothing when the hidden field is filled in, and says it worked", async () => {
    const d = deps();
    expect(await submitAgencyApplication(d, { ...FORM, fax: "123" }, "en")).toEqual({ ok: true, application: null });
    expect(await state.store.listAgencyApplications({ limit: 10 })).toEqual([]);
    expect(d.told).toEqual([]);
  });

  it("keeps nothing with a wrong field", async () => {
    expect(await submitAgencyApplication(deps(), { ...FORM, email: "nope" }, "en")).toEqual({ ok: false, errors: { email: "invalid" } });
    expect(await state.store.listAgencyApplications({ limit: 10 })).toEqual([]);
  });

  it("takes 5 an hour from one visitor and 3 a day from one email", async () => {
    for (let i = 0; i < 3; i++) expect((await submitAgencyApplication(deps(), FORM, "en")).ok).toBe(true);
    expect(await submitAgencyApplication(deps(), FORM, "en")).toEqual({ ok: false, error: "rate_limited" });
    // The visitor's fifth try in the hour (the one the email's limit refused counts), then the sixth.
    expect((await submitAgencyApplication(deps(), { ...FORM, email: "other@kaya.example" }, "en")).ok).toBe(true);
    expect(await submitAgencyApplication(deps(), { ...FORM, email: "new@kaya.example" }, "en")).toEqual({ ok: false, error: "rate_limited" });
    // Another visitor, the next day: the same email again.
    expect((await submitAgencyApplication(deps({ ip: "203.0.113.8", now: days(1) }), FORM, "en")).ok).toBe(true);
  });

  it("keeps it even when the team's email fails, and says so when it can't be kept", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const mailFails = await submitAgencyApplication(deps({ notify: async () => Promise.reject(new Error("SMTP")) }), FORM, "en");
    expect(mailFails.ok).toBe(true);
    expect(await state.store.listAgencyApplications({ limit: 10 })).toHaveLength(1);
    const broken = Object.assign(new MemoryStore(), { createAgencyApplication: async () => Promise.reject(new Error("db down")) });
    expect(await submitAgencyApplication(deps({ store: broken }), FORM, "en")).toEqual({ ok: false, error: "failed" });
    quiet.mockRestore();
  });
});

describe("92.11 the store", () => {
  it("lists newest first, by status, counts each status and changes one", async () => {
    const store = state.store;
    await store.createAgencyApplication(application({ id: "a1", createdAt: days(-2) }));
    await store.createAgencyApplication(application({ id: "a2", createdAt: days(-1), status: "contacted" }));
    await store.createAgencyApplication(application({ id: "a3", createdAt: NOW }));
    await expect(store.createAgencyApplication(application({ id: "a3" }))).rejects.toThrow();
    expect((await store.listAgencyApplications({ limit: 10 })).map((a) => a.id)).toEqual(["a3", "a2", "a1"]);
    expect((await store.listAgencyApplications({ status: "new", limit: 10 })).map((a) => a.id)).toEqual(["a3", "a1"]);
    expect((await store.listAgencyApplications({ limit: 1 })).map((a) => a.id)).toEqual(["a3"]);
    expect(await store.countAgencyApplications()).toEqual({ new: 2, contacted: 1, accepted: 0, declined: 0 });

    expect(await store.setAgencyApplicationStatus("a1", { status: "declined", by: "team@yallapp.test" }, days(1))).toBe(true);
    expect(await store.getAgencyApplication("a1")).toMatchObject({ status: "declined", statusBy: "team@yallapp.test", statusAt: days(1) });
    expect(await store.setAgencyApplicationStatus("missing", { status: "declined", by: "x" }, NOW)).toBe(false);
    expect(await store.getAgencyApplication("missing")).toBeNull();
    // What it hands out is a copy.
    const got = (await store.getAgencyApplication("a2"))!;
    got.status = "accepted";
    expect((await store.getAgencyApplication("a2"))!.status).toBe("contacted");
  });
});

describe("92.11 the page's form (server action)", () => {
  it("keeps the application and emails the team at Yallapp's contact address, in English", async () => {
    const { agencyApplyAction } = await import("@/app/actions/agency-apply");
    expect(await agencyApplyAction({}, fd({ ...FORM, lang: "tr" }))).toEqual({ ok: true, round: 1 });
    const [kept] = await state.store.listAgencyApplications({ limit: 10 });
    expect(kept).toMatchObject({ agencyName: "Kaya Digital", lang: "tr" });
    expect(state.sent).toHaveLength(1);
    expect(state.sent[0]).toMatchObject({ key: "agency_application", to: "hello@yallapp.test" });
    expect(state.sent[0]!.values).toMatchObject({ agency: "Kaya Digital", country: "Türkiye (TR)", clients: "6 to 20", lang: "Turkish" });
  });

  it("answers with codes and gives back what was typed", async () => {
    const { agencyApplyAction } = await import("@/app/actions/agency-apply");
    const answer = await agencyApplyAction({}, fd({ ...FORM, phone: "12", lang: "ar" }));
    expect(answer).toEqual({ ok: false, errors: { phone: "invalid" }, values: expect.objectContaining({ phone: "12", agencyName: "Kaya Digital" }), round: 1 });
    // Each answer is the next round, so the page draws the form again.
    expect((await agencyApplyAction(answer, fd({ ...FORM, phone: "12", lang: "ar" }))).round).toBe(2);
    expect(state.sent).toEqual([]);
  });

  it("still says it worked when the team's email fails", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    state.failMail = true;
    const { agencyApplyAction } = await import("@/app/actions/agency-apply");
    expect(await agencyApplyAction({}, fd(FORM))).toEqual({ ok: true, round: 1 });
    expect(await state.store.listAgencyApplications({ limit: 10 })).toHaveLength(1);
    quiet.mockRestore();
  });
});

describe("92.11 the team's email", () => {
  it("names the agency in its subject and links to the applications", () => {
    const values = applicationMailValues(application({ website: null }), "https://yallapp.test");
    expect(values).toMatchObject({ website: "None given", lang: "Turkish", admin_url: "https://yallapp.test/admin/agencies/applications" });
    const template = EMAIL_TEMPLATES.find((t) => t.key === "agency_application")!;
    for (const name of Object.keys(values)) expect(template.placeholders.map((p) => p.name)).toContain(name);
    const mail = renderTemplate({ subject: template.subject, body: template.body }, values);
    expect(mail.subject).toBe("Agency application: Kaya Digital");
    expect(mail.text).toContain("https://yallapp.test/admin/agencies/applications");
  });
});

describe("92.11 Admin › Agencies › Applications", () => {
  it("changes an application's status, in the audit log, and goes back to its place in the list", async () => {
    await state.store.createAgencyApplication(application());
    const { setAgencyApplicationStatusAction } = await import("@/app/actions/admin-agencies");
    const url = await redirected(() => setAgencyApplicationStatusAction(fd({ id: application().id, status: "contacted", show: "new" })));
    expect(url).toBe(`/admin/agencies/applications?show=new&done=contacted#application-${application().id}`);
    expect(await state.store.getAgencyApplication(application().id)).toMatchObject({ status: "contacted", statusBy: "team@yallapp.test" });
    const { items } = await state.store.listAuditEntries({ action: "agency.application", offset: 0, limit: 10 });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ targetType: "agency_application", targetId: application().id });

    expect(await redirected(() => setAgencyApplicationStatusAction(fd({ id: "nope", status: "contacted" })))).toBe("/admin/agencies/applications?error=not_found");
    expect(await redirected(() => setAgencyApplicationStatusAction(fd({ id: application().id, status: "maybe" })))).toBe("/admin/agencies/applications?error=status");
  });

  it("makes the agency from an application, filled in, and marks the application accepted", async () => {
    await state.store.createAgencyApplication(application());
    expect(makeAgencyHref(application())).toBe(`/admin/agencies?email=leyla%40kaya.example&name=Kaya+Digital&from=${application().id}#make`);
    const { makeAgencyAction } = await import("@/app/actions/admin-agencies");
    // No Yallapp account with that email yet: back to the form, still from the application.
    expect(await redirected(() => makeAgencyAction(fd({ email: "leyla@kaya.example", name: "Kaya Digital", application: application().id })))).toBe(
      `/admin/agencies?error=no-account&email=leyla%40kaya.example&name=Kaya+Digital&from=${application().id}#make`,
    );
    expect((await state.store.getAgencyApplication(application().id))!.status).toBe("new");

    const { client } = await registerClient(state.store, { name: "Leyla Kaya", email: "leyla@kaya.example", whatsapp: "+905320000000", siteUrl: "", password: null }, NOW);
    const url = await redirected(() => makeAgencyAction(fd({ email: "leyla@kaya.example", name: "Kaya Digital", application: application().id })));
    const agency = await state.store.getAgencyByClient(client.id);
    expect(url).toBe(`/admin/agencies/${agency!.id}?done=made`);
    expect(await state.store.getAgencyApplication(application().id)).toMatchObject({ status: "accepted", statusBy: "team@yallapp.test" });
    const { items } = await state.store.listAuditEntries({ action: "agency.application", offset: 0, limit: 10 });
    expect(items[0]!.summary).toContain("made it the agency Kaya Digital");
  });
});

describe("92.11 the page", () => {
  it("has its address in every language and keeps it from the site editor's pages", () => {
    expect(localePath("ar", "/resellers")).toBe("/ar/resellers");
    expect(localePath("tr", "/resellers#apply")).toBe("/tr/resellers#apply");
    expect(RESERVED_SLUGS.has("resellers")).toBe(true);
  });

  it("has every word in English, Arabic and Turkish, and promises nothing that isn't built", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const w = RESELLERS_WORDS[lang];
      const all = JSON.stringify(w);
      expect(`${w.seoTitle} · Yallapp`.length, lang).toBeGreaterThanOrEqual(30);
      expect(`${w.seoTitle} · Yallapp`.length, lang).toBeLessThanOrEqual(60);
      expect(w.description.length, lang).toBeGreaterThanOrEqual(70);
      expect(w.description.length, lang).toBeLessThanOrEqual(160);
      expect(w.benefits).toHaveLength(8);
      expect(w.steps).toHaveLength(4);
      for (const field of ["name", "agencyName", "email", "phone", "country", "clients", "message"] as const) expect(w.form.required[field], `${lang} ${field}`).toBeTruthy();
      for (const field of ["name", "agencyName", "email", "phone", "country", "website"] as const) expect(w.form.invalid[field], `${lang} ${field}`).toBeTruthy();
      // No percentages or prices (the team sets each agency's tier), and none of the words kept off the public pages.
      expect(all, lang).not.toMatch(/%|\$|€|₺|£/);
      expect(all.toLowerCase(), lang).not.toContain("marketplace");
    }
    expect(RESELLERS_WORDS.en.benefits.map((b) => b.icon)).toEqual(RESELLERS_WORDS.ar.benefits.map((b) => b.icon));
  });
});
