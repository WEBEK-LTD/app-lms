import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { world } from "./owner-content-kit";
import { studioWith, type Studio } from "./owner-content-your-studio-kit";
import { getBlobStore } from "@/lib/blobs";
import { registerClient } from "@/lib/auth/accounts";
import { activateClient } from "@/lib/admin/clients";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { applyTemplate } from "@/lib/studio-market/apply";
import { ensureHouseTemplates, houseTemplateId, houseTemplates } from "@/lib/studio-market/house";
import { templateFits } from "@/lib/studio-market/kinds";
import { randomUUID } from "node:crypto";
import { days, KEY, NOW } from "./helpers";

vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false }) }));

/** 326 The templates an account has from Studio Market, and a design read from Figma, from the phone over the website's real actions. */

const good = async (s: Studio, path: string, action: string, values: Record<string, unknown> = {}) => {
  const r = await s.press(path, action, values);
  expect(r.status, `${path} ${action}: ${JSON.stringify(r.body).slice(0, 500)}`).toBe(200);
  return r.body;
};
const actionIds = (body: { actions: { id: string }[]; sections: { actions?: { id: string }[] }[] }) => [...body.actions, ...body.sections.flatMap((x) => x.actions ?? [])].map((a) => a.id);

describe("Studio Market's templates the account has", () => {
  it("goes back to what was before, puts it on again and moves it to another project, and says so", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const s = await studioWith({ appType: "store" });
    const { store } = world;
    const demo = await registerClient(store, { name: "Yallapp demos", email: "demos@market-templates.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await store.setPlatformSetting("demo", { clientId: demo.client.id }, "team@yallapp.test", NOW);
    clearPlatformSettingsCache();
    const deps = { store, blobs: getBlobStore()!, now: new Date() };
    await ensureHouseTemplates(deps);
    const second = { ...(await s.now()), id: randomUUID(), appName: "Second shop", packageId: null, bundleId: null } as Awaited<ReturnType<Studio["now"]>>;
    await store.createApp(second);
    await activateClient(store, { clientId: s.client.id, appId: second.id, plan: "studio_9", activeUntil: days(365), paymentNote: "" }, KEY, NOW);

    const app = await s.now();
    let listing = null;
    for (const t of houseTemplates()) {
      const row = await store.getMarketTemplate(houseTemplateId(t));
      if (row && templateFits(row, app)) { listing = row; break; }
    }
    expect(listing).not.toBeNull();
    const before = JSON.stringify((await s.draft()).pages);
    const put = await applyTemplate(deps, { clientId: s.client.id, apps: [app, second], appId: app.id, template: listing!, by: "leyla@shop.test", plan: null });
    expect(put, JSON.stringify(put).slice(0, 300)).toMatchObject({ ok: true });
    const applied = JSON.stringify((await s.draft()).pages);
    expect(applied).not.toBe(before);

    const list = await s.get("studio-owned");
    expect(list.items).toHaveLength(1);
    const at = `studio-owned/items/${list.items[0].id}`;
    // Nothing to buy here, and no price.
    expect(JSON.stringify(await s.get(at))).not.toMatch(/\$|USD|checkout|\bbuy\b|renew/i);

    const back = await good(s, at, "restore");
    expect(back.message).toBeTruthy();
    expect(JSON.stringify((await s.draft()).pages)).toBe(before);
    expect(actionIds(await s.get(at))).toContain("apply");

    expect((await good(s, at, "apply", { app: s.app.id })).message).toBeTruthy();
    expect((await store.getTemplateLicence(list.items[0].id))!.appId).toBe(s.app.id);

    const shown = await s.get(at);
    if (actionIds(shown).includes("switch")) {
      expect((await good(s, at, "switch", { to: second.id })).message).toBeTruthy();
      expect((await store.getTemplateLicence(list.items[0].id))!.appId).toBe(second.id);
    } else throw new Error(`it can't be moved: ${JSON.stringify(shown).slice(0, 800)}`);
    // Another account's template is not there.
    expect((await s.call("POST", `${s.at}/studio-owned/items/${randomUUID()}/actions/restore`, { body: { values: {}, rows: {}, pictures: {} } })).status).toBe(404);
  });
});

describe("a design from Figma", () => {
  let server: Server | null = null;
  afterEach(() => {
    vi.unstubAllEnvs();
    server?.close();
  });

  it("reads the file, asks which screens, and brings one in as a page; the token is never kept", async () => {
    const TOKEN = "made-up-token-for-this-test";
    const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
    const frame = {
      id: "1:2", type: "FRAME", name: "Home", fills: [{ type: "SOLID", color: { r: 1, g: 1, b: 1, a: 1 } }], absoluteBoundingBox: box(0, 0, 390, 844),
      children: [{ id: "2:3", type: "TEXT", name: "Welcome", characters: "Welcome aboard", fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 } }], style: { fontFamily: "Cairo", fontSize: 28, fontWeight: 700, textAlignHorizontal: "LEFT", lineHeightPx: 40 }, absoluteBoundingBox: box(16, 80, 300, 40) }],
    };
    const asked: string[] = [];
    server = createServer((req, res) => {
      asked.push(req.url!);
      res.setHeader("content-type", "application/json");
      if (req.headers["x-figma-token"] !== TOKEN) { res.statusCode = 403; return void res.end(JSON.stringify({ err: "Invalid token" })); }
      if (req.url!.includes("/nodes")) return void res.end(JSON.stringify({ name: "Rose app", nodes: { "1:2": { document: frame } } }));
      if (req.url!.includes("/images/")) return void res.end(JSON.stringify({ images: {} }));
      res.end(JSON.stringify({ name: "Rose app", document: { id: "0:0", type: "DOCUMENT", children: [{ id: "0:1", type: "CANVAS", name: "Page 1", children: [frame] }] }, styles: {} }));
    });
    await new Promise<void>((done) => server!.listen(0, "127.0.0.1", done));
    vi.stubEnv("FIGMA_API_TEST_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);

    const s = await studioWith({ appType: "store" });
    const at = "studio-import/items/page";
    const link = "https://www.figma.com/design/AbCdEf0123456789AbCdEf/Rose-app";
    const refused = await s.press(at, "figma_read", { link, token: "a-wrong-token-of-the-test" });
    expect(refused.status).toBe(400);
    expect(refused.body.errors.token).toBeTruthy();

    await good(s, at, "figma_read", { link, token: TOKEN });
    await good(s, at, "figma_bring", { frames: JSON.stringify(["1:2"]), token: TOKEN });
    const pages = (await s.draft()).pages.length;
    await good(s, at, "bring", { place: "new_pages", pages: JSON.stringify(["0"]) });
    const draft = await s.draft();
    expect(draft.pages).toHaveLength(pages + 1);
    expect(JSON.stringify(draft.pages.at(-1))).toContain("Welcome aboard");
    expect(JSON.stringify(await s.get(at))).not.toContain(TOKEN);
    expect(asked.length).toBeGreaterThanOrEqual(3);
  });
});
