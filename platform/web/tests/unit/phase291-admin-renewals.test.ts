import { randomUUID } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newAppAddon } from "@/lib/addons/payment";
import type { AddonDef } from "@/lib/addons/types";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { newApp } from "@/lib/app/setup";
import type { RenewalsStopped, RenewalStopDeps } from "@/lib/billing/subscriptions";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, Client, YallappSubscription } from "@/lib/data/types";
import { plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { days, KEY, NOW, setupClient } from "./helpers";
import { fakeStripeBilling, saveAccounts } from "./phase291-fakes";

/**
 * 291.12 Admin › Clients › a client › Payments: our team stops an automatic
 * renewal, closes one it stopped at the gateway itself, and ends an add-on
 * that renews; what each button did, in words, and in the audit log.
 */

const state: { store: MemoryStore; role: AdminRole } = { store: null as unknown as MemoryStore, role: "owner" };
const closeStopped = vi.fn<(deps: RenewalStopDeps, subscription: YallappSubscription) => Promise<"stopped" | "closed" | "unreachable">>();
const stopAddon = vi.fn<(deps: RenewalStopDeps, addon: { id: string; clientId: string; appId: string }, why: string) => Promise<RenewalsStopped>>();

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission: Parameters<typeof can>[1]) => {
    if (!can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  },
}));
vi.mock("@/lib/billing/subscriptions", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/billing/subscriptions")>()),
  closeStoppedRenewal: (...args: Parameters<typeof closeStopped>) => closeStopped(...args),
  stopAddonRenewals: (...args: Parameters<typeof stopAddon>) => stopAddon(...args),
}));
vi.mock("@/lib/license/refresh-soon", () => ({ refreshSitesSoon: () => undefined, refreshPlanSitesSoon: () => undefined }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { renewalStoppedAction, stopRenewalAction } = await import("@/app/actions/admin-payments");
const { cancelAddonAction } = await import("@/app/actions/admin-addons");
const { ClientRenewals } = await import("@/app/admin/clients/[id]/renewals");
const { ClientAddons } = await import("@/app/admin/clients/[id]/addons");

let client: Client;
let app: App;
let stripe: ReturnType<typeof fakeStripeBilling>;

beforeEach(async () => {
  clearPlatformSettingsCache();
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("base64"));
  // What the gateway didn't do is logged.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  Object.assign(state, { store: setup.store, role: "owner" });
  client = setup.client;
  app = { ...newApp(client.id, null, NOW, "lms"), appName: "Ada Bakes" };
  await setup.store.createApp(app);
  await saveAccounts(setup.store);
  stripe = fakeStripeBilling();
  vi.stubGlobal("fetch", stripe.fetcher);
});

afterEach(() => {
  closeStopped.mockReset();
  stopAddon.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function redirectOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (error) {
    if (error instanceof Redirected) return error.url;
    throw error;
  }
  throw new Error("no redirect");
}

const form = (id: string) => {
  const data = new FormData();
  data.set("id", id);
  return data;
};

const subscription = (over: Partial<YallappSubscription> = {}): YallappSubscription => ({
  id: randomUUID(),
  clientId: client.id,
  appId: app.id,
  provider: "stripe",
  providerRef: "sub_1",
  customerRef: "cus_1",
  firstPaymentId: randomUUID(),
  purpose: "plan",
  plan: "growth",
  appAddonId: null,
  months: 1,
  amountCents: 2000,
  currency: "USD",
  status: "active",
  cancelAtPeriodEnd: false,
  currentPeriodEnd: days(30),
  failedAt: null,
  failedRef: null,
  payUrl: null,
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
});

/** The client's renewal, kept. */
async function renewal(over: Partial<YallappSubscription> = {}): Promise<YallappSubscription> {
  const s = subscription(over);
  await state.store.createYallappSubscription(s);
  return s;
}

const answered = (s: YallappSubscription, answer: string) => `/admin/clients/${client.id}?tab=payments&renewal=${answer}&of=${s.id}#h-subscriptions`;
const log = async () => (await state.store.listAuditEntries({ limit: 20, offset: 0 })).items.map((e) => [e.action, e.targetType, e.targetId, e.clientId, e.summary]);
/** The words on the page, without the icons' names. */
const words = (html: string) => html.replace(/<span[^>]*aria-hidden="true"[^>]*>.*?<\/span>/gs, "").replace(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

describe("291.12 our team stops a client's automatic renewal", () => {
  it("stops it at the gateway, says so on the client's page and in the log; again does nothing", async () => {
    // Started with the test keys saved here.
    const s = await renewal({ sandbox: true });
    stripe.startedBefore();
    expect(await redirectOf(() => stopRenewalAction(form(s.id)))).toBe(answered(s, "stopped"));
    expect(stripe.stops()).toEqual(["POST sub_1"]);
    expect(await state.store.getYallappSubscription(s.id)).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
    const stopped = ["renewals.stop", "renewal", s.id, client.id, "Stopped the renewal of $20 at Stripe (sub_1, test keys)"];
    expect(await log()).toEqual([stopped]);

    expect(await redirectOf(() => stopRenewalAction(form(s.id)))).toBe(answered(s, "over"));
    expect(stripe.stops()).toHaveLength(1);
    expect(await log()).toEqual([stopped]);
  });

  it("one the gateway didn't stop stays asked to stop, and the page says it's asked again", async () => {
    const s = await renewal({ sandbox: true });
    stripe.state.down = true;
    expect(await redirectOf(() => stopRenewalAction(form(s.id)))).toBe(answered(s, "asked"));
    const now = (await state.store.getYallappSubscription(s.id))!;
    expect(now).toMatchObject({ status: "active", cancelAtPeriodEnd: false });
    expect(now.stopAskedAt).toBeInstanceOf(Date);
    expect(await log()).toEqual([["renewals.stop", "renewal", s.id, client.id, "Asked to stop the renewal of $20 at Stripe (sub_1, test keys): not stopped there yet, asked again until it is"]]);
  });

  it("“It's stopped” asks once more, and says each of the three answers", async () => {
    const s = await renewal({ stopAskedAt: NOW });
    const press = async (answer: "stopped" | "closed" | "unreachable") => {
      closeStopped.mockResolvedValueOnce(answer);
      return redirectOf(() => renewalStoppedAction(form(s.id)));
    };
    // Nothing changed: nothing to log.
    expect(await press("unreachable")).toBe(answered(s, "unreachable"));
    expect(await log()).toEqual([]);
    expect(await press("closed")).toBe(answered(s, "closed"));
    expect(await press("stopped")).toBe(answered(s, "stopped"));
    expect((await log()).map((e) => [e[0], e[4]]).sort()).toEqual([
      ["renewals.closed", "Closed the renewal of $20 at Stripe (sub_1) as stopped there, on our team's word: the keys saved now don't know it"],
      ["renewals.closed", "Closed the renewal of $20 at Stripe (sub_1): it's stopped there"],
    ]);
    expect(closeStopped).toHaveBeenCalledTimes(3);
    const [deps, asked] = closeStopped.mock.calls[0]!;
    expect(asked).toMatchObject({ id: s.id, providerRef: "sub_1" });
    expect(deps.store).toBe(state.store);
    expect(deps.encryptionKey?.equals(KEY)).toBe(true);

    // One that had stopped by the time it was pressed.
    await state.store.updateYallappSubscription(s.id, { cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await redirectOf(() => renewalStoppedAction(form(s.id)))).toBe(answered(s, "over"));
    expect(closeStopped).toHaveBeenCalledTimes(3);
  });

  it("is only for those who manage payments, and only for a renewal there is", async () => {
    const s = await renewal({ stopAskedAt: NOW });
    for (const role of ["support", "viewer"] as const) {
      state.role = role;
      for (const run of [stopRenewalAction, renewalStoppedAction]) expect(await redirectOf(() => run(form(s.id)))).toBe("/admin?denied=payments.manage");
    }
    state.role = "owner";
    for (const run of [stopRenewalAction, renewalStoppedAction]) expect(await redirectOf(() => run(form("another")))).toBe("/admin/clients");
    expect(stripe.calls).toEqual([]);
    expect(closeStopped).not.toHaveBeenCalled();
    expect(await log()).toEqual([]);
  });
});

describe("291.12 the Renewals of a client's page", () => {
  const card = (list: YallappSubscription[], over: { canStop?: boolean; done?: unknown; of?: unknown } = {}) =>
    renderToStaticMarkup(ClientRenewals({ list, plans: plansWith(null), appNames: new Map([[app.id, "Ada Bakes"]]), canStop: true, ...over }));
  /** Each row: its words, and its buttons. */
  const rows = (html: string) => [...html.matchAll(/<li.*?<\/li>/gs)].map(([row]) => ({ text: words(row.replace(/<form.*?<\/form>/gs, "")), buttons: [...row.matchAll(/<form.*?<\/form>/gs)].map(([b]) => words(b)) }));
  const notice = (html: string) => {
    const found = /<div role="(status|alert)"[^>]*>(.*?)<\/div><\/div>/s.exec(html);
    return found ? { role: found[1], text: words(found[2]!) } : null;
  };

  it("each one still renewing can be stopped; one asked to stop can be said stopped too", () => {
    const list = [
      subscription(),
      subscription({ providerRef: "sub_2", stopAskedAt: NOW }),
      subscription({ provider: "paypal", providerRef: "I-3", purpose: "addon", plan: null, months: 12, status: "past_due", failedAt: NOW, stopAskedAt: NOW }),
      subscription({ providerRef: "sub_4", cancelAtPeriodEnd: true }),
      subscription({ providerRef: "sub_5", status: "canceled", cancelAtPeriodEnd: true }),
      subscription({ providerRef: "sub_6", sandbox: true }),
    ];
    expect(rows(card(list))).toEqual([
      { text: "Renewing Growth · $20 every month · Stripe sub_1 · Renews 11 Nov 2026, 10:00 UTC", buttons: ["Stop renewing"] },
      { text: "Asked to stop Growth · $20 every month · Stripe sub_2 · Renews 11 Nov 2026, 10:00 UTC · Stripe didn't stop it yet: last asked 12 Oct 2026, 10:00 UTC, and asked again on its own", buttons: ["Stop renewing", "It's stopped"] },
      {
        text: "Asked to stop Add-on · $20 every year · PayPal I-3 · Renews 11 Nov 2026, 10:00 UTC · Last renewal failed 12 Oct 2026, 10:00 UTC · PayPal didn't stop it yet: last asked 12 Oct 2026, 10:00 UTC, and asked again on its own",
        buttons: ["Stop renewing", "It's stopped"],
      },
      { text: "Stopping Growth · $20 every month · Stripe sub_4 · Ends 11 Nov 2026, 10:00 UTC", buttons: [] },
      { text: "Stopped Growth · $20 every month · Stripe sub_5 · Ends 11 Nov 2026, 10:00 UTC", buttons: [] },
      { text: "Renewing Test keys Growth · $20 every month · Stripe sub_6 · Renews 11 Nov 2026, 10:00 UTC", buttons: ["Stop renewing"] },
    ]);
    // Someone who doesn't manage payments sees them without the buttons.
    expect(rows(card(list, { canStop: false })).flatMap((r) => r.buttons)).toEqual([]);
    expect(words(card([]))).toContain("Nothing renews on its own.");
  });

  it("says what the last button did, about that renewal", () => {
    const s = subscription({ provider: "paypal", providerRef: "I-3" });
    const test = subscription({ providerRef: "sub_6", sandbox: true });
    const said = (done: unknown, of: unknown = s.id) => notice(card([s, test], { done, of }));
    expect(said("stopped")).toEqual({ role: "status", text: "Stopped. PayPal won't charge I-3 again, and what the client paid for runs to its end." });
    expect(said("stopped", test.id)).toEqual({ role: "status", text: "sub_6 is closed. It was started with test keys, so nobody was charged by it." });
    expect(said("asked")).toEqual({
      role: "alert",
      text: "PayPal didn't stop I-3 yet, so it still renews. It's asked again on its own every 15 minutes until it stops. If you stop it in PayPal's own dashboard, press “It's stopped” here after.",
    });
    expect(said("closed")).toEqual({
      role: "alert",
      text: "Closed here on your word, and not asked again: the PayPal keys saved now don't know I-3. Check in PayPal's own dashboard that it really is stopped there, because it can't be asked from here. If it isn't, the client is still charged.",
    });
    expect(said("unreachable")).toEqual({ role: "alert", text: "PayPal didn't answer, so nothing changed. Try again in a few minutes." });
    expect(said("over")).toEqual({ role: "status", text: "I-3 had already stopped: there was nothing to do." });
    // A made-up answer, or about a renewal that isn't this client's.
    for (const none of [said("free"), said(undefined), said("stopped", "another"), said(["stopped"])]) expect(none).toBeNull();
  });
});

describe("291.12 an add-on our team ends", () => {
  const PAGES: AddonDef = { id: "pages-10", kind: "quantity", icon: "note_add", en: { name: "+10 pages", description: "" }, limit: "pages", amount: 10, prices: {}, rule: { family: "both", belowTop: false, plans: null }, repeatable: true, active: true, order: 0 };
  const NONE: RenewalsStopped = { stopped: [], failed: [] };

  async function addon() {
    const made = newAppAddon({ client, appId: app.id, addon: PAGES, billing: "1", paymentId: randomUUID(), grantedBy: null, now: NOW });
    await state.store.createAppAddon(made);
    return made;
  }
  /** Ends it with this answer to the stop of its renewal: where it goes back to, its line in the log, and what the page says. */
  async function end(renewals: RenewalsStopped) {
    const made = await addon();
    let before: string | undefined;
    stopAddon.mockImplementationOnce(async (_, asked) => {
      before = (await state.store.getAppAddon(asked.id))!.status;
      return renewals;
    });
    const url = await redirectOf(() => cancelAddonAction(form(made.id)));
    expect(stopAddon.mock.lastCall![1]).toMatchObject({ id: made.id, clientId: client.id, appId: app.id });
    // Asked while the add-on was on, then ended whatever the gateway answered.
    expect([before, (await state.store.getAppAddon(made.id))!.status]).toEqual(["active", "cancelled"]);
    const notice = new URL(url, "https://yallapp.test").searchParams.get("addon");
    const page = renderToStaticMarkup(await ClientAddons({ store: state.store, clientId: client.id, apps: [app], canGrant: true, notice }));
    return { url, logged: (await log())[0], says: words(/<p role="(?:status|alert)".*?<\/p>/s.exec(page)![0]) };
  }
  const back = (addonParam: string) => `/admin/clients/${client.id}?addon=${addonParam}#addons`;

  it("stops renewing first, and the page says whether the gateway stopped it", async () => {
    const s = subscription({ purpose: "addon", plan: null });
    expect(await end(NONE)).toEqual({ url: back("ended"), logged: ["addon.cancel", "app", app.id, client.id, "Ended +10 pages"], says: "Add-on ended." });
    expect(await end({ stopped: [s], failed: [] })).toEqual({
      url: back("ended-stopped"),
      logged: ["addon.cancel", "app", app.id, client.id, "Ended +10 pages. 1 automatic renewal stopped"],
      says: "Add-on ended, and its automatic renewal is stopped: the client isn't charged for it again.",
    });
    expect(await end({ stopped: [], failed: [{ subscription: s, error: "Stripe has a problem" }] })).toEqual({
      url: back("ended-renewing"),
      logged: ["addon.cancel", "app", app.id, client.id, "Ended +10 pages. 1 automatic renewal not stopped yet, asked again until it stops"],
      says: "Add-on ended, but its automatic renewal isn't stopped yet: Stripe or PayPal didn't take it. It's asked again on its own until it stops: Renewals, on this page, shows when it has.",
    });
  });

  it("isn't ended when its renewal couldn't even be asked to stop, nor by someone who may not", async () => {
    const made = await addon();
    stopAddon.mockRejectedValueOnce(new Error("The database didn't answer"));
    await expect(cancelAddonAction(form(made.id))).rejects.toThrow("The database didn't answer");
    state.role = "viewer";
    expect(await redirectOf(() => cancelAddonAction(form(made.id)))).toBe("/admin?denied=clients.license");
    expect((await state.store.getAppAddon(made.id))!.status).toBe("active");
    expect(await log()).toEqual([]);
  });
});
