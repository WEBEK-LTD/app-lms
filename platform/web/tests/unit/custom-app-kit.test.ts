import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { newApp, queueBuild, storeListingOf } from "@/lib/app/setup";
import { customAppKit } from "@/lib/custom-apps";
import { effectiveKit, KIT_ART, KIT_MANUAL_FIELDS, kitImageUrl, kitShots, listingWithKit } from "@/lib/custom-apps/kit";
import { KIT_DEFAULTS } from "@/lib/custom-apps/kits.generated";
import { BEDO_PRO_SEED } from "@/lib/custom-apps/seed";
import { storedZip } from "@/lib/custom-apps/zip";
import { MemoryStore } from "@/lib/data/memory";
import type { App, StoreListing } from "@/lib/data/types";
import { days, licenseOf, NOW, setupClient } from "./helpers";

/**
 * 255 A custom app's store kit (Admin › Custom apps › Store kit): the
 * repository's kit as the default, the team's changes on top, and an assigned
 * app's build listing filled from it where the client's own has nothing.
 */

const state: { store: MemoryStore; role: AdminRole } = { store: new MemoryStore(), role: "admin" };
const blobs = new Map<string, { data: Buffer; contentType: string }>();
const audit = vi.fn(async () => null);

vi.mock("@/lib/auth/session", () => ({
  requireAdmin: vi.fn(async (permission = "view") => {
    if (!can(state.role, permission)) throw new Error(`redirect /admin?denied=${permission}`);
    return { id: "u-admin", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  }),
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", () => ({ recordAudit: audit }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("@/lib/blobs", () => ({
  getBlobStore: () => ({
    put: async (key: string, data: Buffer, contentType: string) => void blobs.set(key, { data, contentType }),
    get: async (key: string) => blobs.get(key) ?? null,
  }),
}));

const { replaceKitImageAction, saveKitTextsAction } = await import("@/app/actions/admin-custom-apps");
const { GET: kitImage } = await import("@/app/api/custom-apps/kit/[name]/route");
// @ts-expect-error -- a plain ES module script without types
const generator = (await import("../../scripts/custom-app-kits.mjs")) as { readKit: (slug: string) => { images: { key: string; source: string; path: string }[] }; moduleText: (kits: Record<string, unknown>) => string; slugs: () => string[] };

const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082", "hex");
const assetUrl = (id: string) => `https://yallapp.com.tr/api/v1/assets/${id}`;

function form(values: Record<string, string | Blob>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "admin";
  blobs.clear();
  audit.mockClear();
});

describe("255 the repository's kit is the default", () => {
  it("is copied as it is: the generated texts and the public images match custom-apps/<slug>/store/", () => {
    const slugs = generator.slugs();
    expect(slugs).toContain("bedo-pro");
    const kits = Object.fromEntries(slugs.map((slug) => [slug, generator.readKit(slug)]));
    expect(readFileSync(path.resolve(process.cwd(), "src/lib/custom-apps/kits.generated.ts"), "utf8")).toBe(generator.moduleText(kits));
    for (const image of kits["bedo-pro"]!.images) {
      expect(readFileSync(path.resolve(process.cwd(), "public", `.${image.path}`)).equals(readFileSync(image.source)), image.key).toBe(true);
    }
  });

  it("has Bedo Pro's whole kit: three sizes × English and Arabic, the art, texts in both languages, links and drafts", () => {
    const kit = customAppKit(BEDO_PRO_SEED);
    for (const size of ["iphone-6.9", "iphone-6.5", "android-phone"] as const) for (const lang of ["en", "ar"] as const) expect(kitShots(kit, size, lang).length, `${size}/${lang}`).toBeGreaterThanOrEqual(5);
    for (const key of KIT_ART) expect(kit.images[key]).toMatch(/^\/custom-apps\/bedo-pro\/kit\//);
    expect(kit.texts.en).toMatchObject({ name: "Bedo Pro", category: "EDUCATION" });
    expect(kit.texts.ar.fullDescription).toContain("بيدو برو");
    expect(kit.urls).toEqual({ privacy: "https://australiandentalacademy.com/privacy-policy/", support: "https://australiandentalacademy.com/contact/", accountDeletion: "https://australiandentalacademy.com/account/delete/" });
    for (const draft of Object.values(kit.drafts)) expect(draft.length).toBeGreaterThan(100);
  });

  it("takes the team's changes on top, a replaced image at its own address", () => {
    const kit = effectiveKit(KIT_DEFAULTS["bedo-pro"], { texts: { ar: { subtitle: "جديد" } }, images: { iosIcon: "11111111-2222-4333-8444-555555555555.png" } });
    expect(kit.texts.ar.subtitle).toBe("جديد");
    expect(kit.texts.en.subtitle).toBe(KIT_DEFAULTS["bedo-pro"]!.texts.en.subtitle);
    expect(kit.images.iosIcon).toBe(kitImageUrl("11111111-2222-4333-8444-555555555555.png"));
    expect(kit.images.playIcon).toBe(KIT_DEFAULTS["bedo-pro"]!.images.playIcon);
  });
});

describe("255 an assigned app's build listing", () => {
  const kit = customAppKit(BEDO_PRO_SEED);
  const listing: StoreListing = { storeTitle: "ADA", shortDescription: "Short.", fullDescription: "Full.", supportEmail: "a@b.test", privacyUrl: "https://ada.test/privacy", phoneScreenshots: [], iphoneScreenshots: [] };

  it("takes the kit's screenshots and Arabic listing where the client's has none, with full addresses", () => {
    const next = listingWithKit(listing, kit, "https://yallapp.com.tr");
    expect(next.storeTitle).toBe("ADA");
    expect(next.phoneScreenshots![0]).toBe("https://yallapp.com.tr/custom-apps/bedo-pro/kit/screenshots/android-phone/en/01-home.jpg");
    expect(next.iphoneScreenshots![0]).toBe("https://yallapp.com.tr/custom-apps/bedo-pro/kit/screenshots/iphone-6.9/en/01-home.jpg");
    expect(next.translations).toEqual([expect.objectContaining({ language: "ar", storeTitle: kit.texts.ar.name, phoneScreenshots: expect.arrayContaining([expect.stringContaining("/android-phone/ar/")]) })]);
  });

  it("never carries the texts the kit marks as pasted by hand (subtitle, keywords, promotional text)", () => {
    expect([...KIT_MANUAL_FIELDS].sort()).toEqual(["keywords", "promoText", "subtitle"]);
    const sent = JSON.stringify(listingWithKit(listing, kit, "https://yallapp.com.tr"));
    for (const lang of ["en", "ar"] as const) {
      for (const field of KIT_MANUAL_FIELDS) {
        const value = kit.texts[lang][field];
        expect(value.length, `${lang} ${field}`).toBeGreaterThan(0);
        expect(sent.includes(JSON.stringify(value).slice(1, -1)), `${lang} ${field}`).toBe(false);
      }
    }
  });

  it("keeps the client's own screenshots and Arabic listing", () => {
    const own = { ...listing, phoneScreenshots: ["https://x.test/1.png"], iphoneScreenshots: ["https://x.test/2.png"], translations: [{ language: "ar", storeTitle: "عربي", shortDescription: "ق", fullDescription: "ك", captions: [] }] };
    expect(listingWithKit(own, kit, "https://yallapp.com.tr")).toEqual(own);
  });

  it("is the client's listing exactly, for an app without a custom app", async () => {
    const setup = await setupClient({ plan: "growth", activeUntil: days(60) });
    const store = setup.store;
    const client = (await store.getClientById(setup.client.id))!;
    const app: App = {
      ...newApp(client.id, "https://flowers.test", NOW),
      websiteDoneAt: NOW,
      appName: "Kech Flora",
      shortName: "Kech",
      iconAssetId: "7f1d2c4e-1111-4222-8333-944455556666",
      brandingDoneAt: NOW,
      androidPackage: "com.kechflora.app",
      iosBundleId: "com.kechflora.app",
      storeTitle: "Kech Flora",
      shortDescription: "Flowers delivered today.",
      fullDescription: "Kech Flora brings fresh bouquets and gifts to your door, the same day or the next.",
      supportEmail: "help@flowers.test",
      privacyUrl: "https://flowers.test/privacy",
      listingDoneAt: NOW,
      publishingDoneAt: NOW,
      googlePlayKeyEncrypted: "v1.play",
    };
    await store.createApp(app);
    const license = await licenseOf(store, client.id);
    const plain = await queueBuild(store, { client, app, license, versionName: "1.0.0" }, NOW, assetUrl);
    if (!plain.ok) throw new Error(plain.reason);
    expect(plain.build.storeListing).toEqual(storeListingOf(app, assetUrl));

    await store.updateBuild(plain.build.id, { status: "ready", finishedAt: NOW }, NOW);
    await store.createCustomAppAssignment({ id: "as-1", customAppId: BEDO_PRO_SEED.id, clientId: client.id, appId: app.id, createdAt: NOW, createdBy: "team@yallapp.test" });
    const custom = await queueBuild(store, { client, app, license, versionName: "1.0.1" }, new Date(NOW.getTime() + 60_000), assetUrl);
    if (!custom.ok) throw new Error(custom.reason);
    expect(custom.build.storeListing.phoneScreenshots![0]).toMatch(/\/custom-apps\/bedo-pro\/kit\/screenshots\/android-phone\/en\/01-home\.jpg$/);
    expect(custom.build.storeListing.storeTitle).toBe("Kech Flora");
  });
});

describe("255 the team edits the kit", () => {
  it("keeps only what differs from the repository's, and checks the stores' limits", async () => {
    const kit = customAppKit(BEDO_PRO_SEED);
    const values: Record<string, string> = { customAppId: BEDO_PRO_SEED.id };
    for (const lang of ["en", "ar"] as const) for (const [field, value] of Object.entries(kit.texts[lang])) values[`text.${lang}.${field}`] = value;
    for (const [field, value] of Object.entries(kit.urls)) values[`url.${field}`] = value;
    for (const [field, value] of Object.entries(kit.drafts)) values[`draft.${field}`] = value;
    expect(await saveKitTextsAction({}, form(values))).toMatchObject({ ok: true });
    expect((await state.store.getCustomApp(BEDO_PRO_SEED.id))!.kit).toBeNull();

    expect(await saveKitTextsAction({}, form({ ...values, "text.en.subtitle": "x".repeat(31) }))).toMatchObject({ errors: { "text.en.subtitle": "Over the store's limit of 30 characters." } });
    expect(await saveKitTextsAction({}, form({ ...values, "text.ar.promoText": "نص ترويجي جديد", "url.support": "https://australiandentalacademy.com/ar/contact/" }))).toMatchObject({ ok: true });
    expect((await state.store.getCustomApp(BEDO_PRO_SEED.id))!.kit).toEqual({ texts: { ar: { promoText: "نص ترويجي جديد" } }, urls: { support: "https://australiandentalacademy.com/ar/contact/" } });
    expect(customAppKit((await state.store.getCustomApp(BEDO_PRO_SEED.id))!).texts.ar.promoText).toBe("نص ترويجي جديد");
  });

  it("replaces an image with a PNG or JPEG, serves it, and puts the original back", async () => {
    const key = "shot/iphone-6.9/ar/01-home";
    expect(await replaceKitImageAction({}, form({ customAppId: BEDO_PRO_SEED.id, key, image: new File([Buffer.from("not an image")], "x.png", { type: "image/png" }) }))).toMatchObject({ message: "Choose a PNG or JPEG image." });
    expect(await replaceKitImageAction({}, form({ customAppId: BEDO_PRO_SEED.id, key: "../../etc", image: new File([PNG], "x.png") }))).toMatchObject({ message: "That client or app isn't there any more." });
    expect(await replaceKitImageAction({}, form({ customAppId: BEDO_PRO_SEED.id, key, image: new File([PNG], "x.png", { type: "image/png" }) }))).toMatchObject({ ok: true });
    const name = (await state.store.getCustomApp(BEDO_PRO_SEED.id))!.kit!.images![key]!;
    expect(customAppKit((await state.store.getCustomApp(BEDO_PRO_SEED.id))!).images[key]).toBe(`/api/custom-apps/kit/${name}`);
    const served = await kitImage(new Request("https://yallapp.test"), { params: Promise.resolve({ name }) });
    expect(served.status).toBe(200);
    expect(served.headers.get("content-type")).toBe("image/png");
    expect((await kitImage(new Request("https://yallapp.test"), { params: Promise.resolve({ name: "00000000-0000-4000-8000-000000000000.png" }) })).status).toBe(404);

    expect(await replaceKitImageAction({}, form({ customAppId: BEDO_PRO_SEED.id, key, reset: "1" }))).toMatchObject({ ok: true });
    expect((await state.store.getCustomApp(BEDO_PRO_SEED.id))!.kit).toBeNull();
    expect((await kitImage(new Request("https://yallapp.test"), { params: Promise.resolve({ name }) })).status).toBe(404);
  });

  it("is for owners and admins only", async () => {
    state.role = "support";
    await expect(saveKitTextsAction({}, form({ customAppId: BEDO_PRO_SEED.id }))).rejects.toThrow("denied=custom_apps.manage");
    await expect(replaceKitImageAction({}, form({ customAppId: BEDO_PRO_SEED.id, key: "iosIcon", reset: "1" }))).rejects.toThrow("denied=custom_apps.manage");
  });
});

describe("255 Download all", () => {
  it("makes a zip unzip reads", async () => {
    const { execFileSync } = await import("node:child_process");
    const { mkdtempSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const dir = mkdtempSync(path.join(tmpdir(), "kit-zip-"));
    const zip = storedZip([
      { name: "app-store-icon-1024.png", data: new Uint8Array(PNG) },
      { name: "screenshots/iphone-6.9/ar/01-home.png", data: new Uint8Array(PNG) },
    ]);
    writeFileSync(path.join(dir, "kit.zip"), zip);
    let listing = "";
    try {
      listing = execFileSync("python3", ["-c", "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print('\\n'.join(z.namelist()))", path.join(dir, "kit.zip")], { encoding: "utf8" });
    } catch (error) {
      throw new Error(`the zip didn't open: ${String(error)}`);
    }
    expect(listing.trim().split("\n")).toEqual(["app-store-icon-1024.png", "screenshots/iphone-6.9/ar/01-home.png"]);
  });
});
