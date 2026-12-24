import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BlobStore } from "@/lib/blobs";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { ensureHouseTemplates, HOUSE_RECHECK_MS, houseTemplatesReady, houseVersions } from "@/lib/studio-market/house";

/**
 * 270.4 The designers' page and the market were slow (4 s on a fresh answer): every read made
 * Yallapp's own designs and checked them in the database before the page. Now the check waits
 * only on a database that has none of them yet; otherwise it runs after the answer, at most once
 * in ten minutes for each store.
 */

const inRequest = { on: false, later: [] as (() => unknown)[] };
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => {
    if (!inRequest.on) throw new Error("`after` was called outside a request scope");
    inRequest.later.push(task);
  },
}));

class MemoryBlobs implements BlobStore {
  files = new Map<string, { data: Buffer; contentType: string }>();
  async put(key: string, data: Buffer, contentType: string) {
    this.files.set(key, { data, contentType });
  }
  async get(key: string) {
    return this.files.get(key) ?? null;
  }
  async delete(key: string) {
    this.files.delete(key);
  }
}

const NOW = new Date("2026-12-22T10:00:00Z");
let store: MemoryStore;
let blobs: MemoryBlobs;
const houseCount = async () => (await store.listMarketTemplates({ ids: houseVersions().map((v) => v.templateId) })).length;

beforeEach(async () => {
  store = new MemoryStore();
  blobs = new MemoryBlobs();
  clearPlatformSettingsCache();
  inRequest.on = false;
  inRequest.later = [];
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  // The demo account, as Admin › Demo apps makes it (platform setting `demo`): its designer owns them.
  const { client } = await registerClient(store, { name: "Yallapp demos", email: "demos@house-check.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.setPlatformSetting("demo", { clientId: client.id }, "team@yallapp.test", NOW);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("270.4 Yallapp's own templates, checked out of the page's way", () => {
  it("a database with none of them yet: the read waits until they're on the market, even in a request", async () => {
    inRequest.on = true;
    await houseTemplatesReady(store, blobs, NOW);
    expect(await houseCount()).toBe(houseVersions().length);
    expect(inRequest.later).toHaveLength(0);
  });

  it("once they're there, a request doesn't wait: the check runs after the answer, and not again for ten minutes", async () => {
    // On the market already (an earlier process put them there); this process hasn't looked yet.
    await ensureHouseTemplates({ store, blobs, now: NOW });
    inRequest.on = true;
    const designer = vi.spyOn(store, "getTemplateDesigner");
    await houseTemplatesReady(store, blobs, NOW);
    expect(designer).not.toHaveBeenCalled();
    expect(inRequest.later).toHaveLength(1);
    await inRequest.later[0]!();
    expect(designer).toHaveBeenCalled();

    const reads = vi.spyOn(store, "listMarketTemplates");
    vi.setSystemTime(new Date(NOW.getTime() + HOUSE_RECHECK_MS - 1000));
    await houseTemplatesReady(store, blobs, NOW);
    expect(reads).not.toHaveBeenCalled();
    expect(inRequest.later).toHaveLength(1);

    vi.setSystemTime(new Date(NOW.getTime() + HOUSE_RECHECK_MS + 1000));
    await houseTemplatesReady(store, blobs, NOW);
    expect(inRequest.later).toHaveLength(2);
  });

  it("295.7 a market that has the looks and not yet the templates of their own: the read waits for them, once", async () => {
    await ensureHouseTemplates({ store, blobs, now: NOW });
    const added = houseVersions().filter((v) => !v.look);
    for (const v of added) {
      store["marketVersions"].delete(v.versionId);
      store["marketTemplates"].delete(v.templateId);
    }
    inRequest.on = true;
    // Two visitors at once: both wait for the one check, and see them all.
    await Promise.all([houseTemplatesReady(store, blobs, NOW), houseTemplatesReady(store, blobs, NOW)]);
    expect(added.length).toBeGreaterThan(0);
    expect(await houseCount()).toBe(houseVersions().length);
    expect(inRequest.later).toHaveLength(0);
    // Then as ever: not looked at again for ten minutes, and after the answer.
    const reads = vi.spyOn(store, "listMarketTemplates");
    await houseTemplatesReady(store, blobs, NOW);
    expect(reads).not.toHaveBeenCalled();
    vi.setSystemTime(new Date(NOW.getTime() + HOUSE_RECHECK_MS + 1000));
    await houseTemplatesReady(store, blobs, NOW);
    expect(inRequest.later).toHaveLength(1);
  });

  it("270.5 before the demo account is made: nothing is trusted, and they show on the first read after it", async () => {
    const fresh = new MemoryStore();
    const here = async () => (await fresh.listMarketTemplates({ ids: houseVersions().map((v) => v.templateId) })).length;
    clearPlatformSettingsCache();
    inRequest.on = true;
    await houseTemplatesReady(fresh, blobs, NOW);
    expect(await here()).toBe(0);
    const { client } = await registerClient(fresh, { name: "Yallapp demos", email: "demos@house-check.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await fresh.setPlatformSetting("demo", { clientId: client.id }, "team@yallapp.test", NOW);
    clearPlatformSettingsCache();
    // At once, not ten minutes later.
    await houseTemplatesReady(fresh, blobs, NOW);
    expect(await here()).toBe(houseVersions().length);
    expect(inRequest.later).toHaveLength(0);
  });

  it("outside a request (a script, a test), the check runs in line, as before", async () => {
    await houseTemplatesReady(store, blobs, NOW);
    vi.setSystemTime(new Date(NOW.getTime() + HOUSE_RECHECK_MS + 1000));
    const designer = vi.spyOn(store, "getTemplateDesigner");
    await houseTemplatesReady(store, blobs, NOW);
    expect(designer).toHaveBeenCalled();
  });

  it("a check that fails is logged and the page is still answered", async () => {
    vi.spyOn(store, "getTemplateDesigner").mockRejectedValue(new Error("database away"));
    vi.spyOn(store, "getTemplateDesignerByClient").mockRejectedValue(new Error("database away"));
    await expect(houseTemplatesReady(store, blobs, NOW)).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });
});
