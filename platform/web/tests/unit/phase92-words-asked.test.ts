import { beforeEach, describe, expect, it, vi } from "vitest";
import { addAgencyClient } from "@/lib/agencies/service";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Client } from "@/lib/data/types";
import { clearPlatformSettingsCache, platformSettings } from "@/lib/settings/platform";
import { NOW } from "./helpers";

/**
 * 92.14 The agency's name in the dashboard's words costs a page nothing more:
 * the account a page has already loaded says whose client it is, and the
 * agency is asked for once, however many texts and parts the page has (one
 * page has one connection to the database). A client without an agency asks
 * nothing, and a server action never loads the account twice for them.
 */

const state = vi.hoisted(() => ({
  store: null as unknown as MemoryStore,
  jar: new Map<string, string>(),
  /** What React's `cache` remembers for one page; null in a server action, where it remembers nothing. */
  page: null as Map<unknown, Map<unknown, unknown>> | null,
  /** The questions the store was asked, by name. */
  asked: [] as string[],
}));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache:
    <A extends unknown[], R>(run: (...args: A) => R) =>
    (...args: A): R => {
      if (!state.page || args.length > 1) return run(...args);
      let answers = state.page.get(run);
      if (!answers) state.page.set(run, (answers = new Map()));
      if (!answers.has(args[0])) answers.set(args[0], run(...args));
      return answers.get(args[0]) as R;
    },
}));
vi.mock("@/lib/data", () => ({
  getStore: async () =>
    new Proxy(state.store, {
      get(store, name) {
        const value: unknown = Reflect.get(store, name);
        if (typeof value !== "function") return value;
        return (...args: unknown[]) => {
          state.asked.push(String(name));
          return (value as (...args: unknown[]) => unknown).apply(store, args);
        };
      },
    }),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (state.jar.has(name) ? { name, value: state.jar.get(name)! } : undefined),
    has: (name: string) => state.jar.has(name),
    set: (name: string, value: string) => void state.jar.set(name, value),
    delete: (name: string) => void state.jar.delete(name),
  }),
  headers: async () => new Headers(),
}));

const { getClientContext, startSession } = await import("@/lib/auth/session");
const { currentBrand, supportContact } = await import("@/lib/agencies/current");
const { dashboardText, unbrandedText } = await import("@/lib/dashboard-lang");
const { dashboardMessages } = await import("@/i18n/dashboard");
const { flattenMessages } = await import("@/i18n/format");
const { loadBellAction } = await import("@/app/actions/updates");

describe("92.14 what the words of a page ask the database", () => {
  let cafe: Client;
  let alone: Client;

  beforeEach(async () => {
    state.store = new MemoryStore();
    state.page = null;
    clearPlatformSettingsCache();
    const { client: own } = await registerClient(state.store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const agency = (await state.store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    await state.store.updateAgency(agency.id, { brand: { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null } }, NOW);
    ({ client: cafe } = await addAgencyClient(state.store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW));
    ({ client: alone } = await registerClient(state.store, { name: "Else", email: "x@else.test", whatsapp: "+201001234599", siteUrl: "", password: null }, NOW));
  });

  /** Signs the client in and opens a page of the dashboard: its account loaded, as every page's frame does, and the settings every page reads. */
  async function openPage(client: Client): Promise<void> {
    state.jar = new Map();
    await startSession((await state.store.getUserById(client.userId))!);
    await platformSettings(state.store);
    state.page = new Map();
    expect((await getClientContext())?.client.id).toBe(client.id);
    state.asked = [];
  }

  it("is the agency, once, for a white-labelled agency's client", async () => {
    await openPage(cafe);
    // Forty parts of the page ask for the words at the same time, then every text there is.
    const all = await Promise.all(Array.from({ length: 40 }, () => dashboardText()));
    const { t, k } = all[0]!;
    for (const key of flattenMessages(dashboardMessages("en")).keys()) t(key as Parameters<typeof t>[0]);
    expect(t("nav.updates")).toBe("Updates from Nile Apps");
    expect(k("Yallapp is still setting up your push notifications, so this build may not have them yet. The next build will.")).toMatch(/^Nile Apps is still/);
    expect(state.asked).toEqual(["getAgency"]);
    // The frame's logo and whom to message, from the same answer.
    expect([(await currentBrand())?.name, (await supportContact()).url]).toEqual(["Nile Apps", "https://wa.me/201001112222"]);
    expect(state.asked).toEqual(["getAgency"]);
  });

  it("is nothing for a client without an agency", async () => {
    await openPage(alone);
    const { t, brand } = await dashboardText();
    expect([t("nav.updates"), brand]).toEqual(["Updates from Yallapp", null]);
    expect(state.asked).toEqual([]);
  });

  it("is only the person's language for our own pages, without their account", async () => {
    await openPage(cafe);
    state.page = new Map();
    const { t } = await unbrandedText();
    expect(t("nav.updates")).toBe("Updates from Yallapp");
    expect(state.asked.filter((name) => name !== "getUserById" && !/Session/.test(name))).toEqual([]);
  });

  it("is not the account in a server action, where nothing is remembered: the words are in our name, the bell's in the agency's", async () => {
    await openPage(cafe);
    state.page = null;
    const { t, brand } = await dashboardText();
    expect([t("nav.updates"), brand]).toEqual(["Updates from Yallapp", null]);
    expect(state.asked).not.toContain("listLicensesByClient");
    // The bell loads the account itself, once, and takes the brand from it.
    const now = new Date();
    await state.store.createAnnouncement({
      id: "a1",
      title: "What's new in Yallapp",
      body: "Yallapp has new screens.",
      audience: { kind: "all" },
      severity: "info",
      // 92.13 Service news: what markets Yallapp doesn't reach a white-labelled client.
      kind: "update",
      showAsBanner: false,
      titleAr: null,
      bodyAr: null,
      titleTr: null,
      bodyTr: null,
      linkUrl: null,
      linkLabel: null,
      startsAt: new Date(now.getTime() - 60_000),
      endsAt: null,
      emailedAt: null,
      emailedCount: 0,
      createdAt: now,
      updatedAt: now,
      createdBy: "admin",
    });
    state.asked = [];
    const bell = await loadBellAction();
    expect(bell?.items.find((item) => item.key.includes("a1"))?.title).toBe("What's new in Nile Apps");
    expect(state.asked.filter((name) => name === "listLicensesByClient")).toHaveLength(1);
    expect(state.asked.filter((name) => name === "getAgency")).toHaveLength(1);
  });
});
