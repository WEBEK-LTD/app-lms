import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type CatalogProductInput } from "@/lib/data/types";
import { sitePictures, type PictureService } from "@/lib/owner/print-pictures";
import { handleOwner } from "@/lib/owner/service";
import { KEY, NOW, days } from "./helpers";
// The collections are read when first asked for: here before the tests, not on the first one's time.
import "@/lib/owner/content/service";

/**
 * 306 An order on paper (the owner, 28 December: "the order's full
 * information printed, not the page: a special look of its own"): the PDF
 * says everything the order's page does, in three languages, with the gift
 * card's message and its emoji, and the gift card prints alone. Everyone and
 * everything in it is made up. YALLAPP_WRITE_PRINT=<folder> keeps the PDFs.
 */

const PASSWORD = "a-long-owner-password";
const PICTURES: Record<string, string> = {
  "11111111-1111-4111-8111-111111111111": "blush-bouquet.jpg",
  "22222222-2222-4222-8222-222222222222": "baby-breath.jpg",
};
const [A, B] = Object.keys(PICTURES) as [string, string];

/** The site's picture service, answering from public/flower-photos. */
const pictures: PictureService = async (at) => {
  const file = PICTURES[at.split("/").pop()!];
  return file ? readFileSync(path.join(process.cwd(), "public/flower-photos", file)) : null;
};

/** The words on a PDF's pages, spaces apart. */
async function words(pdf: Buffer): Promise<{ pages: number; text: string }> {
  const doc = await getDocument({ data: new Uint8Array(pdf), useSystemFonts: false, verbosity: 0 }).promise;
  const text: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) for (const item of (await (await doc.getPage(i)).getTextContent()).items) if ("str" in item) text.push(item.str);
  return { pages: doc.numPages, text: text.join(" ").replace(/\s+/g, " ") };
}

describe("306 an order on paper", () => {
  let store: MemoryStore;
  let app: App;
  let token: string | null;

  async function call(method: string, route: string, options: { body?: unknown; lang?: string; query?: string } = {}) {
    return handleOwner(
      { store, now: NOW, ip: "198.51.100.7", signingSecret: "test-signing-secret-0123456789abcdef0123456789", encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined, printPictures: pictures },
      { method, path: route.split("/").filter(Boolean), query: new URLSearchParams(options.query), body: options.body, token, acceptLanguage: options.lang ?? null },
    );
  }

  async function print(orderId: number, name: string, options: { lang?: string; query?: string } = {}) {
    const result = await call("GET", `/apps/${app.id}/orders/${orderId}/print`, options);
    expect(result.status).toBe(200);
    expect(result.file!.type).toBe("application/pdf");
    const folder = process.env.YALLAPP_WRITE_PRINT;
    if (folder) {
      mkdirSync(folder, { recursive: true });
      writeFileSync(path.join(folder, `${name}.pdf`), result.file!.content);
    }
    return { name: result.file!.name, ...(await words(result.file!.content)) };
  }

  const product = (patch: Partial<CatalogProductInput>) =>
    store.createCatalogProduct({ appId: app.id, name: "Morning Garden", description: "White lilies, blush roses and eucalyptus, tied by hand on the morning they leave.", priceCents: 799_00, salePriceCents: null, categoryIds: [], imageAssetIds: [A], stock: 6, digital: false, featured: false, active: true, sku: "MG-01", ...patch } as CatalogProductInput, NOW);

  async function gift(patch: Partial<CatalogOrder> = {}, message = "Happy birthday, my dear!\nMay this year bring you every good thing 🌸🎂") {
    const main = await product({
      brand: "Rosewater Atelier",
      dimensions: { width: 30, depth: null, height: 45 },
      details: { facts: [{ name: "Stems", value: "24" }], info: [{ kind: "care", text: "Change the water every day." }], badges: ["handmade"] },
      translations: { ar: { name: "حديقة الصباح", description: "زنابق بيضاء وورود وردية مع الأوكالبتوس، تُنسَّق باليد صباح يوم التوصيل." } },
    });
    const vase = await product({ name: "Glass vase", description: "", sku: "GV-20", imageAssetIds: [B], priceCents: 120_00 });
    const order = await store.createCatalogOrder({
      appId: app.id, tokenHash: sha256Hex(`o-${Math.random()}`), userId: null, status: "pending", subtotalCents: 919_00, shippingCents: 40_00, totalCents: 909_00, currency: "MAD", couponCode: "SPRING", discountCents: 50_00,
      customer: { name: "Salma Haddad", email: "salma@example.com", phone: "+212 600 000 001", city: "Rabat", address: "4 Palm Street" }, paymentId: null, createdAt: NOW, paidAt: null, updatedAt: NOW, commissionCents: null, itemTransactionIds: null, payoutApprovedAt: null,
      lines: [
        { productId: main.id, name: "Morning Garden", quantity: 1, unitCents: 799_00, imageAssetId: A, digital: false, options: [{ group: "Wrap", name: "Ivory paper", priceDeltaCents: 0 }], variant: "Deluxe" },
        { productId: vase.id, name: "Glass vase", quantity: 1, unitCents: 120_00, imageAssetId: B, digital: false, addonOf: main.id },
      ],
      delivery: {
        date: "2026-10-14", slot: { id: "s1", start: "16:00", end: "18:00" }, feeCents: 0,
        sender: { name: "Salma Haddad", phone: "+212 600 000 001", email: "salma@example.com" },
        recipient: { name: "Nour Amrani", phone: "+212 600 000 002", address: "12 Olive Avenue, building B, 3rd floor" },
        place: { country: "MA", city: "Marrakech", lat: 31.63, lng: -7.99 }, message, anonymous: false,
      },
      ...patch,
    } as Omit<CatalogOrder, "id">);
    await store.payCatalogOrder(app.id, order.id, "demo", NOW);
    return order.id;
  }

  beforeEach(async () => {
    token = null;
    store = new MemoryStore();
    const { user, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await store.updateUser(user.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
    app = { ...newApp(client.id, null, NOW, "store", null), backend: "hosted", websiteDoneAt: NOW, appName: "Rosewater", section: "studio", primaryColor: "#8C3B52", connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "MAD" } };
    await store.createApp(app);
    await activateClient(store, { clientId: client.id, appId: app.id, plan: "studio_1", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    const signed = await call("POST", "/auth/sign-in", { body: { email: "leyla@studio.test", password: PASSWORD, device: { name: "iPhone", platform: "ios", app_version: "1.0.8" } } });
    token = (signed.body as { access_token: string }).access_token;
  });

  it("says everything on one page: when, who, each product, the money and the card", async () => {
    const id = await gift();
    const sheet = await print(id, "order-en");
    expect(sheet.name).toBe(`order-${1000 + id}.pdf`);
    expect(sheet.pages).toBe(1);
    for (const said of [`#${1000 + id}`, "Wednesday, 14 October 2026", "16:00–18:00", "Nour Amrani", "+212 600 000 002", "12 Olive Avenue, building B, 3rd floor", "Marrakech", "Salma Haddad", "salma@example.com", "Morning Garden", "Deluxe", "Wrap: Ivory paper", "MG-01", "Rosewater Atelier", "24", "White lilies, blush roses", "Change the water every day.", "Glass vase", "Goes with Morning Garden", "SPRING", "MAD 40", "MAD 909", "Happy birthday, my dear!", "Page 1 of 1"])
      expect(sheet.text, said).toContain(said);
    // Of no use to whoever packs it.
    expect(sheet.text).not.toContain("Left in stock");
    expect(sheet.text).not.toContain("Price today");
  });

  it("prints in Arabic, right to left, and in Turkish", async () => {
    const id = await gift({}, "كل عام وأنت بخير يا نور 🌷\nأتمنى لك سنة مليئة بالفرح والنجاح");
    const arabic = await print(id, "order-ar", { lang: "ar" });
    expect(arabic.pages).toBe(1);
    expect(arabic.text).toContain("+212 600 000 002");
    expect(arabic.text).toContain("MG-01");
    const turkish = await print(id, "order-tr", { lang: "tr" });
    expect(turkish.text).toContain("Teslim alacak kişi");
    expect(turkish.text).toContain("Sayfa 1 / 1");
  });

  it("runs onto more pages with many products, each whole on its page", async () => {
    const p = await product({ details: { facts: [{ name: "Stems", value: "12" }], info: [], badges: [] } });
    const lines = Array.from({ length: 14 }, (_, i) => ({ productId: p.id, name: `Bouquet number ${i + 1}`, quantity: i + 1, unitCents: 10_00, imageAssetId: i % 2 ? A : null, digital: false }));
    const id = await gift({ lines } as Partial<CatalogOrder>);
    const sheet = await print(id, "order-long");
    expect(sheet.pages).toBeGreaterThan(1);
    for (const line of lines) expect(sheet.text).toContain(line.name);
    expect(sheet.text).toContain(`Page ${sheet.pages} of ${sheet.pages}`);
  });

  it("prints the gift card alone, and keeps an anonymous sender's name off both", async () => {
    const id = await gift();
    const card = await print(id, "card-en", { query: "part=card" });
    expect(card).toMatchObject({ name: `card-${1000 + id}.pdf`, pages: 1 });
    expect(card.text).toContain("Happy birthday, my dear!");
    expect(card.text).toContain("Salma Haddad");
    expect(card.text).not.toContain("Nour");
    await print(id, "card-ar", { lang: "ar", query: "part=card" });

    const secret = await gift({ delivery: { date: null, slot: null, feeCents: 0, sender: { name: "Salma Haddad", phone: "+212 600 000 001", email: "" }, recipient: { name: "Nour Amrani", phone: "+212 600 000 002", address: "12 Olive Avenue" }, message: "Guess who", anonymous: true } } as Partial<CatalogOrder>);
    expect((await print(secret, "card-anonymous", { lang: "en", query: "part=card" })).text).not.toContain("Salma");
    expect((await print(secret, "order-anonymous", { lang: "en" })).text).toContain("they asked to stay anonymous");
  });

  it("has no card to print without a message, and prints nobody else's order", async () => {
    const id = await gift({ delivery: null } as Partial<CatalogOrder>);
    expect((await print(id, "order-plain")).text).toContain("4 Palm Street, Rabat");
    expect((await call("GET", `/apps/${app.id}/orders/${id}/print`, { query: "part=card" })).status).toBe(404);
    expect((await call("GET", `/apps/${app.id}/orders/999/print`)).status).toBe(404);
    token = null;
    expect((await call("GET", `/apps/${app.id}/orders/${id}/print`)).status).toBe(401);
  });

  it("asks the site's own picture service, and draws only a JPEG or a PNG", async () => {
    const asked: string[] = [];
    const answer = (body: Uint8Array, status = 200) => (async (url: string | URL | Request) => (asked.push(String(url)), new Response(new Uint8Array(body), { status }))) as typeof fetch;
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0]);
    expect(await sitePictures("https://yallapp.test", answer(jpeg))("/m/abc", 420, "jpg")).toHaveLength(9);
    expect(asked[0]).toBe("https://yallapp.test/.netlify/images?url=%2Fm%2Fabc&w=420&fm=jpg&q=82");
    expect(await sitePictures("https://yallapp.test", answer(new TextEncoder().encode("<svg></svg>")))("/m/abc", 420, "jpg")).toBeNull();
    expect(await sitePictures("https://yallapp.test", answer(jpeg, 404))("/m/abc", 420, "jpg")).toBeNull();
  });
});
