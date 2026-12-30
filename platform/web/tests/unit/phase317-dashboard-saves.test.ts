import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { VariantsEditor } from "@/app/dashboard/catalog/forms";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages, knownTranslator } from "@/i18n/dashboard";
import { newApp } from "@/lib/app/setup";
import { keptWords } from "@/lib/catalog/product-langs";
import { MemoryStore } from "@/lib/data/memory";
import type { App, MediaFile } from "@/lib/data/types";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { marketSettingsOf } from "@/lib/market/settings";
import { sentFileLinks } from "@/lib/media/files";
import type { MediaStorage } from "@/lib/media/storage";
import { NOW, setupClient } from "./helpers";

/** 317 What a dashboard form doesn't ask for stays as it was saved. */

const state: { store: MemoryStore; app: App | null } = { store: new MemoryStore(), app: null };

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  clientFor: vi.fn(async () => {
    const app = state.app ? await state.store.getAppById(state.app.id) : null;
    const client = app ? await state.store.getClientById(app.clientId) : null;
    return { user: { id: "u", email: "owner@nour.test", name: "Owner" }, client, app, apps: app ? [app] : [], license: null, state: "active", role: "owner", staff: null };
  }),
  mayUseDashboard: () => true,
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", () => ({ recordStaffChange: vi.fn(async () => undefined) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect ${url}`);
  },
}));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

let clientId = "";
async function appOf(kind: "restaurants" | "deliveries" | "rides" | "teachers" | "school" | "catalog", extra: Partial<App> = {}): Promise<App> {
  const connector = (kind === "teachers" ? { kind: "courses" } : { kind }) as App["connector"];
  const app: App = { ...newApp(clientId, null, NOW, "store"), backend: "hosted", siteUrl: null, connector, appName: "Nour", ...extra };
  await state.store.createApp(app);
  state.app = app;
  return app;
}

beforeEach(async () => {
  const { store, client } = await setupClient();
  state.store = store;
  clientId = client.id;
});

describe("317 a save keeps what its form doesn't show", () => {
  it("Delivery settings: a marketplace's own settings, its couriers' terms and a ride app's stay", async () => {
    const app = await appOf("restaurants", { vertical: "marketplace" });
    const before = deliverySettingsOf(null);
    const marketApp = { ...marketSettingsOf(before), country: "EG", club: true, serviceAreas: [{ id: "a1", name: "Dokki", lat: 30.03, lng: 31.21, km: 3 }] };
    await state.store.saveDeliverySettings(app.id, { ...before, marketApp, taxi: { marker: "kept" } as never }, NOW);
    const { saveDeliverySettingsAction } = await import("@/app/actions/delivery");
    const saved = await saveDeliverySettingsAction({}, form({ currency: "EGP", pricing: "fixed", fixed: "35", cash: "on", tracking: "live", assignment: "open", foodCourierJob: "accepted", timezone: "Africa/Cairo", cuisines: "Grills" }));
    expect(saved).toMatchObject({ ok: true });
    const now = (await state.store.getDeliverySettings(app.id))!;
    expect(now).toMatchObject({ currency: "EGP", fixedCents: 3500, marketApp, taxi: { marker: "kept" } });
  });

  it("a courier and a driver: the email stays when the form asks for the number only", async () => {
    const app = await appOf("deliveries");
    const made = await state.store.createCourier({ appId: app.id, name: "Samir", phone: "+201001112233", email: "samir@nour.test", vehicle: null, active: true }, NOW);
    if (!made.ok) throw new Error("courier");
    const { updateCourierAction } = await import("@/app/actions/delivery");
    expect(await updateCourierAction({}, form({ id: String(made.courier.id), name: "Samir A.", phone: "+201001112244", vehicle: "Bike" }))).toMatchObject({ ok: true });
    expect(await state.store.getCourier(app.id, made.courier.id)).toMatchObject({ name: "Samir A.", phone: "+201001112244", email: "samir@nour.test" });

    const rides = await appOf("rides");
    const driver = await state.store.createCourier({ appId: rides.id, name: "Hany", phone: "+201001112255", email: "hany@nour.test", vehicle: null, active: true }, NOW);
    if (!driver.ok) throw new Error("driver");
    const { saveDriverAction } = await import("@/app/actions/rides");
    expect(await saveDriverAction({}, form({ id: String(driver.courier.id), name: "Hany", phone: "+201001112255" }))).toMatchObject({ ok: true });
    expect(await state.store.getCourier(rides.id, driver.courier.id)).toMatchObject({ email: "hany@nour.test" });
  });

  it("a teacher: the same", async () => {
    const app = await appOf("teachers", { vertical: "instructors" });
    const made = await state.store.createTeacher({ appId: app.id, name: "Mona", phone: "+201001112266", email: "mona@nour.test", userId: null, photoAssetId: null, bio: null, subjects: [], status: "active", shareBp: null, featured: false } as never, NOW);
    if (!made.ok) throw new Error("teacher");
    const { saveTeacherAction } = await import("@/app/actions/teachers");
    const saved = await saveTeacherAction({}, form({ id: String(made.teacher.id), name: "Mona S.", phone: "+201001112266", share: "70" }));
    expect(saved).toMatchObject({ ok: true });
    expect(await state.store.getTeacher(app.id, made.teacher.id)).toMatchObject({ name: "Mona S.", email: "mona@nour.test" });
  });

  it("a person of a school: unticking Active is saved, and ticking it again", async () => {
    const app = await appOf("school");
    const made = await state.store.createSchoolPerson({ appId: app.id, role: "student", name: "Ali", phone: "+201001112277", email: null, classId: null, code: "S-1", photoAssetId: null, active: true } as never, NOW);
    if (!made.ok) throw new Error("person");
    const { saveSchoolPersonAction } = await import("@/app/actions/school");
    const fields = { id: String(made.person.id), name: "Ali", phone: "+201001112277", email: "", code: "S-1" };
    expect(await saveSchoolPersonAction({}, form(fields))).toMatchObject({ ok: true });
    expect(await state.store.getSchoolPerson(app.id, made.person.id)).toMatchObject({ active: false });
    expect(await saveSchoolPersonAction({}, form({ ...fields, active: "on" }))).toMatchObject({ ok: true });
    expect(await state.store.getSchoolPerson(app.id, made.person.id)).toMatchObject({ active: true });
  });

  it("a restaurant's dish keeps its size, its days and its file mark", async () => {
    const app = await appOf("catalog", { vertical: "restaurant" });
    const base = { appId: app.id, name: "Cake", description: "", priceCents: 9000, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, featured: false, active: true, sku: null };
    const dish = await state.store.createCatalogProduct({ ...base, digital: true, dimensions: { width: 20, depth: 20, height: 10 }, makeDays: { min: 1, max: 2 } } as never, NOW);
    const { saveProductAction } = await import("@/app/actions/catalog");
    await expect(saveProductAction({}, form({ id: String(dish.id), name: "Cake", description: "", price: "95", active: "on" }))).rejects.toThrow("saved=Cake");
    expect(await state.store.getCatalogProduct(app.id, dish.id)).toMatchObject({ priceCents: 9500, digital: true, dimensions: { width: 20, depth: 20, height: 10 }, makeDays: { min: 1, max: 2 } });
  });

  it("a variation's price in a currency of three digits is read as the product's own price is", () => {
    const sent = (price: string, currency: string) => {
      const initial = { attributes: [{ name: "Size", values: "S" }], items: [{ values: ["S"], price, sale: "", stock: "", sku: "", active: true }] };
      const html = renderToStaticMarkup(createElement(DashboardI18n, { lang: "en", messages: dashboardMessages("en"), knownEnglish: {} } as ComponentProps<typeof DashboardI18n>, createElement(VariantsEditor, { initial, currency })));
      const value = /name="variants" value="([^"]*)"/.exec(html)![1]!.replaceAll("&quot;", '"');
      return (JSON.parse(value) as { items: { priceCents: unknown }[] }).items[0]!.priceCents;
    };
    // How the page writes KWD 1.25 back in the field.
    expect(sent("1.250", "KWD")).toBe(125);
    expect(sent("450,50", "EGP")).toBe(45050);
    expect(sent("٤٥٠", "EGP")).toBe(45000);
    expect(sent("", "EGP")).toBeNull();
    expect(sent("abc", "EGP")).toBe("abc");
  });

  it("a product's translated lines stay; a removed choice goes with its words", () => {
    const saved = {
      variants: { attributes: [{ name: "Size", values: ["Small", "Large"] }], items: [] },
      optionGroups: null,
      translations: { ar: { name: "وردة", words: { Size: "المقاس", Small: "صغير", Large: "كبير", "Keep it dry": "احفظها جافة" } }, tr: { words: { "Keep it dry": "Kuru tutun" } } },
    };
    expect(keptWords(saved, ["Size", "Large"], { ar: { name: "وردة", words: { Size: "المقاس", Large: "كبير جدًا" } } })).toEqual({
      ar: { name: "وردة", words: { Size: "المقاس", Large: "كبير جدًا", "Keep it dry": "احفظها جافة" } },
      tr: { words: { "Keep it dry": "Kuru tutun" } },
    });
    expect(keptWords(null, [], null)).toBeNull();
  });
});

describe("317 a file someone sent, and the marketplace's messages", () => {
  const file = (id: string, kind: "pdf" | "image", appId: string): MediaFile => ({ id, appId, name: "work", kind, status: "ready", contentType: "", size: 1, storageKey: `k/${id}`, public: false, createdAt: NOW, updatedAt: NOW }) as unknown as MediaFile;
  const PDF = "11111111-1111-4111-8111-111111111111";
  const OTHER = "22222222-2222-4222-8222-222222222222";
  const PICTURE = "33333333-3333-4333-8333-333333333333";

  it("a PDF opens by a signed link, another app's and a picture by their own link", async () => {
    const app = await appOf("school");
    await state.store.createMediaFile(file(PDF, "pdf", app.id));
    await state.store.createMediaFile(file(OTHER, "pdf", "another-app"));
    const storage = { link: (_: string, key: string) => ({ url: `https://media.test/${key}?signed`, expiresAt: NOW }) } as unknown as MediaStorage;
    const open = await sentFileLinks(state.store, storage, app.id, "https://yallapp.test", [{ fileId: PDF, kind: "pdf" }, { fileId: OTHER, kind: "pdf" }, { fileId: PICTURE, kind: "image" }, null]);
    expect(open(PDF)).toBe(`https://media.test/k/${PDF}?signed`);
    expect(open(OTHER)).toBe(`https://yallapp.test/m/${OTHER}`);
    expect(open(PICTURE)).toBe(`https://yallapp.test/m/${PICTURE}`);
  });

  it("what the offers, settings, couriers' terms and joining forms answer is in the dashboard's three languages", async () => {
    const { readFileSync } = await import("node:fs");
    const english = new Set(Object.values(dashboardMessages("en").market.known));
    for (const path of ["offer-forms", "settings-form", "delivery-forms", "joining-forms"]) {
      const source = readFileSync(`src/lib/market/${path}.ts`, "utf8");
      for (const m of source.matchAll(/error: "([^"]+)"/g)) expect(english, `${path}: ${m[1]}`).toContain(m[1]);
    }
    expect(knownTranslator("ar")("Enter a whole number from 1 to 14.")).toBe("أدخل عددًا صحيحًا من 1 إلى 14.");
    expect(knownTranslator("tr")("That code is in use already. Choose another.")).toBe("Bu kod zaten kullanılıyor. Başka bir kod seçin.");
  });
});
