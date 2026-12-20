import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ClientContext } from "@/lib/auth/session";
import { newApp } from "@/lib/app/setup";
import { boutiqueStatementCsv, boutiqueStatementFilename, ownerStatementWords, partnerStatementWords } from "@/lib/catalog/boutique-statement-csv";
import { BOUTIQUE_MENU, loadBoutiqueStatement, newBoutiqueInput, type BoutiqueFields, type BoutiqueStatement } from "@/lib/catalog/boutiques";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type Client, type Restaurant, type User, type VendorRole } from "@/lib/data/types";
import { dashboardTextFor } from "@/lib/dashboard-words";
import { finishPanelSignIn, panelCookie, startPanelSignIn } from "@/lib/market/panel";
import { PANEL_WORDS } from "@/lib/market/panel-words";
import { OWNER_ACCESS, type TeamAccess } from "@/lib/team/permissions";
import { NOW, setupClient } from "./helpers";

/**
 * 289.12 A boutique's monthly statement as a CSV file: the owner's from
 * Store › Boutiques and the boutique's own from its partner panel. The same
 * numbers as the statement on screen, in the viewer's words; nobody gets
 * another app's or another boutique's.
 */

const state = vi.hoisted(() => ({
  store: null as unknown as MemoryStore,
  context: null as ClientContext | null,
  lang: "en" as "en" | "ar" | "tr",
  cookies: new Map<string, string>(),
}));

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  getClientContext: async () => state.context,
  getCurrentUser: async () => state.context?.user ?? null,
}));
vi.mock("@/lib/dashboard-lang", async () => {
  const words = await import("@/lib/dashboard-words");
  return { dashboardText: async () => words.dashboardTextFor(state.lang) };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (state.cookies.has(name) ? { name, value: state.cookies.get(name)! } : undefined) }),
  headers: async () => new Headers(),
}));

const { GET: ownerCsv } = await import("@/app/api/dashboard/boutiques/[id]/statement/route");
const { GET: partnerCsv } = await import("@/app/api/partner/[appId]/boutique-statement/route");

const BOM = "\uFEFF";
const MONTH = NOW.toISOString().slice(0, 7);
const FROM = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), 1));
const TO = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth() + 1, 1));

const fields = (over: Partial<BoutiqueFields> = {}): BoutiqueFields => ({ name: "Lina Atelier", description: null, phone: null, area: "Moda", commissionBp: 1000, commissionFixed: null, active: true, paused: false, position: null, ...over });

/** The CSV's lines, without the mark and the last line's end. */
const lines = (body: string) => body.replace(/^\uFEFF/, "").replace(/\r\n$/, "").split("\r\n");

/** The file as sent, its mark kept (`Response.text()` drops it). */
const file = async (response: Response) => new TextDecoder("utf-8", { ignoreBOM: true }).decode(await response.arrayBuffer());

describe("289.12 the statement as CSV", () => {
  const statement: BoutiqueStatement = {
    from: FROM,
    to: TO,
    orders: 2,
    salesCents: 75050,
    commissionCents: 7505,
    netCents: 67545,
    rows: [
      { orderId: 1, paidAt: new Date("2026-10-03T22:30:00Z"), salesCents: 45000, commissionCents: 4500, netCents: 40500 },
      { orderId: 2, paidAt: new Date("2026-10-04T08:00:00Z"), salesCents: 30050, commissionCents: 3005, netCents: 27045 },
    ],
  };

  it("writes UTF-8 with its mark and CRLF: who and which month, the totals, then each order", () => {
    const body = boutiqueStatementCsv(statement, { store: "Moda Closet", boutique: "Lina Atelier", month: "2026-10", currency: "TRY" }, ownerStatementWords(dashboardTextFor("en").t));
    expect(body.startsWith(BOM)).toBe(true);
    expect(body.endsWith("\r\n")).toBe(true);
    expect(body.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    expect(lines(body)).toEqual([
      "Store,Moda Closet",
      "Boutique,Lina Atelier",
      "Month,2026-10",
      "Currency,TRY",
      "Orders,2",
      "Sales,750.50",
      "Your commission,75.05",
      "Owed to the boutique,675.45",
      "",
      "Order,Paid on,Sales,Your commission,Owed to the boutique",
      "1001,2026-10-03,450.00,45.00,405.00",
      "1002,2026-10-04,300.50,30.05,270.45",
    ]);
  });

  it("quotes commas and quotes, and starts a would-be formula with an apostrophe", () => {
    for (const evil of ["=HYPERLINK(\"https://x.test\",\"pay\")", "+1+1", "-2", "@SUM(A1)", "\tcmd", "\rcmd"]) {
      const body = boutiqueStatementCsv({ ...statement, rows: [] }, { store: evil, boutique: "Lina, \"the\" Atelier", month: "2026-10", currency: "TRY" }, ownerStatementWords(dashboardTextFor("en").t));
      const [store, boutique] = body.slice(1).split("\r\n");
      expect(store!.startsWith("Store,")).toBe(true);
      const cell = store!.slice("Store,".length);
      // Quoted when it holds a quote or a line break; either way the apostrophe comes first.
      expect(cell.replace(/^"/, "").startsWith("'")).toBe(true);
      expect(cell.replace(/^"/, "").slice(1, 2)).toBe(evil[0]);
      expect(boutique).toBe('Boutique,"Lina, ""the"" Atelier"');
    }
  });

  it("writes the owner's words and the boutique's own, in each language", () => {
    const about = { store: "Moda Closet", boutique: "Lina Atelier", month: "2026-10", currency: "TRY" };
    const head = (body: string) => lines(body)[9];
    expect(head(boutiqueStatementCsv(statement, about, ownerStatementWords(dashboardTextFor("ar").t)))).toBe("الطلب,تاريخ الدفع,المبيعات,عمولتك,المستحق للبوتيك");
    expect(head(boutiqueStatementCsv(statement, about, ownerStatementWords(dashboardTextFor("tr").t)))).toBe("Sipariş,Ödeme tarihi,Satışlar,Komisyonunuz,Butiğe ödenecek");
    expect(head(boutiqueStatementCsv(statement, about, partnerStatementWords(PANEL_WORDS.en)))).toBe("Order,Paid,Your sales,Store's commission,Yours");
    expect(head(boutiqueStatementCsv(statement, about, partnerStatementWords(PANEL_WORDS.ar)))).toBe("الطلب,تاريخ الدفع,مبيعاتك,عمولة المتجر,صافيك");
    expect(head(boutiqueStatementCsv(statement, about, partnerStatementWords(PANEL_WORDS.tr)))).toBe("Sipariş,Ödendi,Satışınız,Mağazanın komisyonu,Size kalan");
    // The rest of each language's words are there too, none of them English by mistake.
    for (const lang of ["ar", "tr"] as const) {
      for (const words of [ownerStatementWords(dashboardTextFor(lang).t), partnerStatementWords(PANEL_WORDS[lang])]) {
        expect(Object.values(words).every((w) => w.trim() !== "" && !/^(Store|Boutique|Month|Currency|Orders|Order|Paid)$/.test(w))).toBe(true);
      }
    }
  });

  it("names the file after the boutique in Latin letters and the month", () => {
    expect(boutiqueStatementFilename({ id: 7, name: "Lina Atelier" }, "2026-11")).toBe("lina-atelier-statement-2026-11.csv");
    expect(boutiqueStatementFilename({ id: 7, name: "Çiçek Butik" }, "2026-11")).toBe("cicek-butik-statement-2026-11.csv");
    expect(boutiqueStatementFilename({ id: 7, name: "بوتيك ليلى" }, "2026-11")).toMatch(/^[a-z0-9-]+-statement-2026-11\.csv$/);
    expect(boutiqueStatementFilename({ id: 7, name: "时装" }, "2026-11")).toBe("boutique-7-statement-2026-11.csv");
    expect(boutiqueStatementFilename({ id: 7, name: "\"; rm -rf /" }, "2026-11")).toBe("rm-rf-statement-2026-11.csv");
  });
});

describe("289.12 the downloads", () => {
  let app: App;
  let otherApp: App;
  let client: Client;
  let user: User;
  let lina: Restaurant;
  let deniz: Restaurant;
  let elsewhere: Restaurant;

  const storeApp = (base: App, name: string): App => ({ ...base, backend: "hosted", appName: name, websiteDoneAt: NOW, connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS } });

  /** A paid order with these boutiques' parts. */
  async function paidOrder(appId: string, parts: { vendor: Restaurant; cents: number; commission: number }[]) {
    const order = await state.store.createCatalogOrder({
      appId,
      tokenHash: sha256Hex(`o-${Math.random()}`),
      userId: null,
      status: "pending",
      lines: parts.map((p, i) => ({ productId: 900 + i, name: `Item ${i}`, quantity: 1, unitCents: p.cents, imageAssetId: null, digital: false, vendorId: p.vendor.id })),
      subtotalCents: parts.reduce((n, p) => n + p.cents, 0),
      shippingCents: 0,
      totalCents: parts.reduce((n, p) => n + p.cents, 0),
      currency: "TRY",
      customer: { name: "Sara Yilmaz", phone: "+905321234567", email: "sara@example.com", city: "Istanbul", address: "Moda Cd. 1" },
      paymentId: null,
      createdAt: NOW,
      paidAt: null,
      updatedAt: NOW,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
      vendorParts: parts.map((p) => ({ vendorId: p.vendor.id, name: p.vendor.name, subtotalCents: p.cents, commissionCents: p.commission, status: "new" as const, updatedAt: NOW })),
    } as Omit<CatalogOrder, "id">);
    await state.store.payCatalogOrder(appId, order.id, `PAY-${order.id}`, NOW);
    return order;
  }

  const contextOf = (access: TeamAccess = OWNER_ACCESS, current: App = app): ClientContext =>
    ({ user, staff: null, member: null, access, businesses: [], client, apps: [app, otherApp], app: current, license: null, state: "active", account: "active", licenses: [] }) as unknown as ClientContext;

  const ownerGet = (id: number, query = `?month=${MONTH}`) => ownerCsv(new Request(`https://yallapp.test/api/dashboard/boutiques/${id}/statement${query}`), { params: Promise.resolve({ id: String(id) }) });
  const partnerGet = (appId: string, query = `?month=${MONTH}`) => partnerCsv(new Request(`https://yallapp.test/api/partner/${appId}/boutique-statement${query}`), { params: Promise.resolve({ appId }) });

  /** Signs a boutique's staff member in to the panel, as its sign-in does: the session's cookie for that app. */
  async function signIn(target: App, vendor: Restaurant, email: string, role: VendorRole = "owner") {
    await state.store.createRestaurantStaff({ appId: target.id, restaurantId: vendor.id, name: email, phone: null, email, active: true, role }, NOW);
    const now = new Date();
    const started = (await startPanelSignIn(state.store, target, email, now))!;
    const done = await finishPanelSignIn(state.store, target, started.token, started.code, now);
    if (!done.ok) throw new Error("sign-in");
    state.cookies.set(panelCookie(target.id), done.sessionId);
    return done.sessionId;
  }

  beforeEach(async () => {
    const setup = await setupClient();
    state.store = setup.store;
    state.context = null;
    state.lang = "en";
    state.cookies = new Map();
    user = setup.user;
    client = (await state.store.getClientById(setup.client.id))!;
    expect(client.status).toBe("active");
    app = storeApp(newApp(client.id, null, NOW, "store"), "Moda Closet");
    otherApp = storeApp(newApp(client.id, null, NOW, "store"), "Other Closet");
    await state.store.createApp(app);
    await state.store.createApp(otherApp);
    lina = await state.store.createRestaurant(newBoutiqueInput(app.id, fields(), 1), BOUTIQUE_MENU, NOW);
    deniz = await state.store.createRestaurant(newBoutiqueInput(app.id, fields({ name: "Deniz Denim", commissionBp: 0, commissionFixed: 250 }), 2), BOUTIQUE_MENU, NOW);
    elsewhere = await state.store.createRestaurant(newBoutiqueInput(otherApp.id, fields({ name: "Far Away" }), 1), BOUTIQUE_MENU, NOW);
    await paidOrder(app.id, [{ vendor: lina, cents: 45000, commission: 4500 }, { vendor: deniz, cents: 30000, commission: 250 }]);
    await paidOrder(app.id, [{ vendor: lina, cents: 12050, commission: 1205 }]);
    await paidOrder(app.id, [{ vendor: deniz, cents: 99900, commission: 250 }]);
    await paidOrder(otherApp.id, [{ vendor: elsewhere, cents: 77700, commission: 7770 }]);
  });

  describe("Store › Boutiques", () => {
    it("serves the page's own statement of the month, in the dashboard's language", async () => {
      state.context = contextOf();
      const response = await ownerGet(lina.id);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("text/csv; charset=utf-8");
      expect(response.headers.get("content-disposition")).toBe(`attachment; filename="lina-atelier-statement-${MONTH}.csv"`);
      expect(response.headers.get("cache-control")).toContain("no-store");
      const body = await file(response);
      expect(body.charCodeAt(0)).toBe(0xfeff);
      // The statement the page shows, the same function's numbers written out.
      const shown = await loadBoutiqueStatement(state.store, app.id, lina.id, FROM, TO);
      expect(shown).toMatchObject({ orders: 2, salesCents: 57050, commissionCents: 5705, netCents: 51345 });
      expect(body).toBe(boutiqueStatementCsv(shown, { store: "Moda Closet", boutique: "Lina Atelier", month: MONTH, currency: "TRY" }, ownerStatementWords(dashboardTextFor("en").t)));
      expect(lines(body).slice(4, 8)).toEqual(["Orders,2", "Sales,570.50", "Your commission,57.05", "Owed to the boutique,513.45"]);
      expect(body).not.toContain("999.00");

      state.lang = "ar";
      const arabic = await file(await ownerGet(lina.id));
      expect(lines(arabic)[0]).toBe("المتجر,Moda Closet");
      expect(lines(arabic)[4]).toBe("الطلبات,2");
    });

    it("refuses another app's boutique, a missing one and a bad number", async () => {
      state.context = contextOf();
      for (const id of [elsewhere.id, 999999]) {
        const response = await ownerGet(id);
        expect(response.status).toBe(404);
        expect(await response.text()).not.toContain("Far Away");
      }
      expect((await ownerCsv(new Request("https://yallapp.test/api/dashboard/boutiques/abc/statement"), { params: Promise.resolve({ id: "abc" }) })).status).toBe(404);
      // The other app's own team gets its own boutique, never this one's.
      state.context = contextOf(OWNER_ACCESS, otherApp);
      expect((await ownerGet(lina.id)).status).toBe(404);
      expect((await ownerGet(elsewhere.id)).status).toBe(200);
    });

    it("is for the team given the catalog on this app only; a visitor signs in", async () => {
      state.context = null;
      const visitor = await ownerGet(lina.id);
      expect(visitor.status).toBe(303);
      expect(visitor.headers.get("location")).toMatch(/\/sign-in$/);
      state.context = contextOf({ role: "staff", areas: ["orders"], appIds: null });
      expect((await ownerGet(lina.id)).status).toBe(403);
      state.context = contextOf({ role: "staff", areas: ["catalog"], appIds: [otherApp.id] });
      expect((await ownerGet(lina.id)).status).toBe(403);
      state.context = contextOf({ role: "staff", areas: ["catalog"], appIds: [app.id] });
      expect((await ownerGet(lina.id)).status).toBe(200);
      state.context = contextOf({ role: "manager", areas: [], appIds: null });
      expect((await ownerGet(lina.id)).status).toBe(200);
    });
  });

  describe("the partner panel", () => {
    it("serves the signed-in boutique its own statement, as its panel shows it", async () => {
      await signIn(app, lina, "lina@atelier.test");
      const response = await partnerGet(app.id, `?month=${MONTH}&lang=en`);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-disposition")).toBe(`attachment; filename="lina-atelier-statement-${MONTH}.csv"`);
      const body = await file(response);
      const shown = await loadBoutiqueStatement(state.store, app.id, lina.id, FROM, TO);
      expect(body).toBe(boutiqueStatementCsv(shown, { store: "Moda Closet", boutique: "Lina Atelier", month: MONTH, currency: "TRY" }, partnerStatementWords(PANEL_WORDS.en)));
      expect(lines(body).slice(9)).toEqual(["Order,Paid,Your sales,Store's commission,Yours", expect.stringMatching(/^\d+,\d{4}-\d{2}-\d{2},450\.00,45\.00,405\.00$/), expect.stringMatching(/,120\.50,12\.05,108\.45$/)]);
      // Only its own part of the order shared with Deniz, nothing of Deniz's own order.
      expect(body).not.toMatch(/300\.00|999\.00|Deniz/);

      const turkish = await file(await partnerGet(app.id, `?month=${MONTH}&lang=tr`));
      expect(lines(turkish)[9]).toBe("Sipariş,Ödendi,Satışınız,Mağazanın komisyonu,Size kalan");
    });

    it("never gives another boutique's statement, whatever is asked", async () => {
      await signIn(app, lina, "lina@atelier.test");
      for (const query of [`?month=${MONTH}&vendor=${deniz.id}`, `?month=${MONTH}&boutique=${deniz.id}&id=${deniz.id}`]) {
        const body = await file(await partnerGet(app.id, query));
        expect(lines(body)[1]).toBe("Boutique,Lina Atelier");
        expect(body).not.toMatch(/Deniz|999\.00/);
      }
      // Deniz's own staff get Deniz's.
      await signIn(app, deniz, "deniz@denim.test");
      const theirs = await file(await partnerGet(app.id));
      expect(lines(theirs)[1]).toBe("Boutique,Deniz Denim");
      expect(lines(theirs).slice(4, 8)).toEqual(["Orders,2", "Your sales,1299.00", "Store's commission,5.00", "Yours,1294.00"]);
    });

    it("refuses another app's statement, a visitor and a role without the statement", async () => {
      // Signed in to this app's panel: the other app's address has no session.
      await signIn(app, lina, "lina@atelier.test");
      expect((await partnerGet(otherApp.id)).status).toBe(401);
      // This app's session sent as the other app's cookie: not the other app's.
      state.cookies.set(panelCookie(otherApp.id), state.cookies.get(panelCookie(app.id))!);
      const crossed = await partnerGet(otherApp.id);
      expect(crossed.status).toBe(401);
      expect(await crossed.text()).not.toContain("Far Away");
      // Nobody signed in.
      state.cookies = new Map();
      expect((await partnerGet(app.id)).status).toBe(401);
      // A staff member who only handles orders.
      await signIn(app, lina, "picker@atelier.test", "orders");
      expect((await partnerGet(app.id)).status).toBe(403);
      // A hidden boutique's staff are signed out.
      await signIn(app, lina, "manager@atelier.test", "manager");
      expect((await partnerGet(app.id)).status).toBe(200);
      await state.store.updateRestaurant(app.id, lina.id, { active: false }, NOW);
      expect((await partnerGet(app.id)).status).toBe(401);
      // Not a store, or no such app.
      expect((await partnerGet("no-such-app")).status).toBe(404);
    });
  });
});
