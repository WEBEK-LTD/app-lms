import { teamWith, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { App, Client } from "@/lib/data/types";
import { KEY } from "./helpers";

/** 326 A client's app opened by Yallapp's team in Yallapp Business. */

let team: Team;
let client: Client;
let app: App;
const seed = async (role: "owner" | "support" | "viewer" = "support") => {
  team = await teamWith(role);
  const now = new Date();
  ({ client } = await registerClient(team.store, { name: "Leyla Kaya", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, now));
  app = { ...newApp(client.id, null, now, "store", null), backend: "hosted", connector: { kind: "catalog" }, websiteDoneAt: now, appName: "Nile Roses" } as App;
  await team.store.createApp(app);
  await activateClient(team.store, { clientId: client.id, appId: app.id, plan: "pro", activeUntil: new Date(now.getTime() + 365 * 86_400_000), paymentNote: "" }, KEY, now);
};
beforeEach(() => seed());
const at = (rest = "") => `apps/${app.id}/content${rest}`;

describe("326 a client's app, opened by the team", () => {
  it("is reached from the app's page, and has what the client has but what is their own", async () => {
    const page = await team.item("client-apps", app.id, { parent: client.id });
    expect(page.children.find((x: { collection: string }) => x.collection === "as-client").to).toMatchObject({ collection: "as-client", item: app.id });
    const menu = await team.call("GET", at(), { query: { v: "2" } });
    expect(menu.body.app).toEqual({ id: app.id, name: "Nile Roses", client: "Leyla Kaya" });
    const ids = menu.body.items.map((i: { id: string }) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["products", "coupons", "shop-settings"]));
    for (const own of ["account-details", "account-security", "delete-account"]) {
      expect(ids).not.toContain(own);
      expect((await team.call("GET", at(`/${own}/form`))).status).toBe(404);
    }
  });

  it("changes it with the client's own rules, and the log says who did", async () => {
    const form = (await team.call("GET", at("/products/form"))).body;
    const made = await team.call("POST", at("/products"), { body: { values: { ...form.values, name: "Red roses", price: "450" }, rows: form.rows } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    expect(await team.store.getCatalogProduct(app.id, Number(made.body.id))).toMatchObject({ name: "Red roses" });
    await team.call("GET", at(), { query: { v: "2" } });
    await team.call("GET", at(), { query: { v: "2" } });
    await team.settle();
    const rows = (await team.store.listAuditEntries({ offset: 0, limit: 50 })).items;
    expect(rows.filter((r) => r.action === "client.manage_app")).toHaveLength(1);
    expect(JSON.stringify(rows)).toContain(team.user.email);
  });

  it("327 is in the log however it is opened: a page asked for directly, once in an hour", async () => {
    expect((await team.call("GET", at("/products"))).status).toBe(200);
    expect((await team.call("GET", at("/shop-settings/form"))).status).toBe(200);
    await team.settle();
    const rows = (await team.store.listAuditEntries({ offset: 0, limit: 50 })).items;
    expect(rows.filter((r) => r.action === "client.manage_app")).toMatchObject([{ clientId: client.id }]);
  });

  it("is refused to a role that only reads, and for an app that isn't there", async () => {
    expect((await team.call("GET", `apps/${client.id}/content`)).status).toBe(404);
    await seed("viewer");
    expect((await team.call("GET", at())).status).toBe(403);
    expect((await team.item("client-apps", app.id, { parent: client.id })).children.map((x: { collection: string }) => x.collection)).not.toContain("as-client");
  });
});
