import { readFileSync } from "node:fs";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeEach, describe, expect, it } from "vitest";
import { activateClient, revealLicenseKey } from "@/lib/admin/clients";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import type { OwnerDeps } from "@/lib/owner/http";
import { handleOwner } from "@/lib/owner/service";
import { sitePictureReader, soundPng } from "@/lib/owner/site-pictures";
import { parseSiteOrder, receiveSiteOrders } from "@/lib/site-orders/receive";
import { expectOwnerContract } from "./owner-contract";
import { KEY, NOW, days } from "./helpers";

/**
 * 306 A website order's products in full in Yallapp Business and on paper
 * (plugin 0.4.63): what the plugin sends is checked as anything from a site,
 * an order from an older plugin looks as it did, and the pictures are read
 * from the site only for the sheet, a broken one left out. Every shop,
 * person and product in it is made up.
 */

const PASSWORD = "a-long-owner-password";
const PHOTO = readFileSync(path.join(process.cwd(), "public/flower-photos/blush-bouquet.jpg"));

/** A line as plugin 0.4.63 sends it. */
const GARDEN = {
  name: "Morning Garden - Large",
  quantity: 2,
  total: "1000.00",
  product_id: 31,
  variation_id: 32,
  sku: "MG-01-L",
  image_url: "https://shop.test/wp-content/uploads/garden-600x600.jpg",
  permalink: "https://shop.test/product/morning-garden/?attribute_pa_size=large",
  choices: ["Size: Large", "Card message: With love"],
  description: "White lilies and blush roses.\n\n24 stems\nA glass vase",
  details: [
    { kind: "category", label: "Kategori", value: "Bouquets" },
    { label: "Care", value: "Change the water every day" },
    { kind: "weight", label: "Ağırlık", value: "1.25 kg" },
  ],
};

function wooOrder(id: number, lines: unknown[]): Record<string, unknown> {
  const at = new Date(NOW.getTime() - id * 60_000).toISOString();
  return {
    id, number: String(1000 + id), status: "processing", status_label: "Processing", currency: "TRY", total: "1250.00", subtotal: "1200.00", shipping_total: "50.00", created_at: at, paid_at: at, modified_at: at, lines,
    customer: { name: "Selin Aksoy", phone: "+90 555 000 00 01", email: "selin@example.com" }, shipping: { city: "Izmir", address: "8 Fig Street" }, payment_method: "Cash on delivery", edit_url: `https://shop.test/wp-admin/post.php?post=${id}&action=edit`,
  };
}

const linesOf = (lines: unknown[]) => parseSiteOrder(wooOrder(1, lines), "app-1", "shop.test", NOW)!.lines;

/** A PNG with transparency, `rows` as they are packed (a filter byte, then the pixels). */
function png(width: number, height: number, rows: Buffer, extra: Buffer[] = []): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "latin1");
    return Buffer.concat([head, data, Buffer.alloc(4)]);
  };
  const header = Buffer.from([0, 0, 0, 0, 0, 0, 0, 0, 8, 6, 0, 0, 0]);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), ...extra, chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
}
const rowsOf = (width: number, height: number, filter = 0) => Buffer.concat(Array.from({ length: height }, () => Buffer.concat([Buffer.from([filter]), Buffer.alloc(width * 4, 200)])));
const SOUND = png(20, 20, rowsOf(20, 20));

describe("306 what the plugin says of a line's product", () => {
  it("keeps it, and the line of a product deleted since", () => {
    const [garden, gone] = linesOf([GARDEN, { name: "Old vase", quantity: 1, total: "200.00", product_id: 40, choices: ["Colour: Blue"] }]);
    expect(garden).toEqual({
      name: "Morning Garden - Large", quantity: 2, totalMinor: 100000, choices: GARDEN.choices,
      product: { id: 31, variationId: 32, sku: "MG-01-L", imageUrl: GARDEN.image_url, url: GARDEN.permalink, description: GARDEN.description, details: GARDEN.details },
    });
    expect(gone).toEqual({ name: "Old vase", quantity: 1, totalMinor: 20000, choices: ["Colour: Blue"], product: null });
  });

  it("reads an order from an older plugin as it did", () => {
    expect(linesOf([{ name: "Red roses", quantity: 1, total: "10.00" }])).toEqual([{ name: "Red roses", quantity: 1, totalMinor: 1000 }]);
  });

  it("trusts none of it: no markup, lengths and counts kept, addresses of the site only", () => {
    const [line] = linesOf([
      {
        ...GARDEN,
        product_id: "31",
        sku: "<b>MG</b>",
        choices: [...Array.from({ length: 30 }, () => "<i>Size</i>: Large"), 7],
        description: `<p>One</p>\r\n\r\n\r\n\r\nTwo   words<script>x</script>${"🌸".repeat(2000)}`,
        details: [{ kind: "admin", label: "Note", value: "Kept" }, { label: "", value: "Dropped" }, "junk", ...Array.from({ length: 40 }, () => ({ label: "L", value: "V".repeat(900) }))],
        permalink: "https://elsewhere.test/product/1",
        image_url: "javascript:alert(1)",
      },
    ]);
    const product = line!.product!;
    expect(line!.choices).toHaveLength(20);
    expect(line!.choices![0]).toBe("Size: Large");
    expect(product).toMatchObject({ id: null, sku: "MG", url: null, imageUrl: null });
    expect(product.description).toMatch(/^One\n\nTwo wordsx🌸/);
    expect(product.description!.length).toBeLessThanOrEqual(1500);
    expect(product.description!.isWellFormed()).toBe(true);
    expect(product.details[0]).toEqual({ label: "Note", value: "Kept" });
    expect(product.details.length).toBeLessThanOrEqual(20);
    expect(product.details[1]!.value).toHaveLength(300);
    // A shop's pictures may be on another host, over https there; its own site may still be on http.
    const picture = (image_url: string) => linesOf([{ ...GARDEN, image_url }])[0]!.product!.imageUrl;
    expect(picture("https://cdn.test/a.jpg")).toBe("https://cdn.test/a.jpg");
    expect(picture("http://cdn.test/a.jpg")).toBeNull();
    expect(picture("http://www.shop.test/ورد.jpg")).toBe("http://www.shop.test/%D9%88%D8%B1%D8%AF.jpg");
    expect(picture(`https://cdn.test/${"a".repeat(1000)}`)).toBeNull();
  });
});

describe("306 a website order's products in Yallapp Business", () => {
  let store: MemoryStore;
  let app: App;
  let token: string | null;
  let asked: string[];
  let site: (url: string) => Response;

  const deps = (): OwnerDeps => ({
    store, now: NOW, ip: "198.51.100.7", signingSecret: "test-signing-secret-0123456789abcdef0123456789", encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined,
    site: { fetcher: async (url) => (asked.push(url), site(url)) },
  });

  async function call(method: string, route: string, params: Record<string, string | number> = {}, options: { body?: unknown; lang?: string; query?: Record<string, string> } = {}) {
    const result = await handleOwner(deps(), { method, path: route.replace(/\{(\w+)\}/g, (_, n: string) => String(params[n])).split("/").filter(Boolean), query: new URLSearchParams(options.query), body: options.body, token, acceptLanguage: options.lang ?? null });
    if (!result.file) expectOwnerContract(method, route, result);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return result as { status: number; body: any; file?: { name: string; content: Buffer } };
  }

  /** The order's ID in Yallapp, once the plugin sent it with these lines. */
  async function sent(lines: unknown[]): Promise<number> {
    const license = (await store.getLicenseForApp(app.clientId, app.id))!;
    const result = await receiveSiteOrders(store, { license_key: revealLicenseKey(license, KEY), site_url: "https://shop.test/", plugin_version: "0.4.63", orders: [wooOrder(1, lines)] }, { now: NOW });
    expect(result).toEqual({ status: 200, body: { saved: 1, skipped: 0 } });
    return (await store.listSiteOrders({ appId: app.id, groups: ["processing"], offset: 0, limit: 1 })).items[0]!.id;
  }

  async function print(id: number) {
    const result = await call("GET", "/apps/{app_id}/site-orders/{order_id}/print", { app_id: app.id, order_id: id });
    expect(result.status).toBe(200);
    const { content } = result.file!;
    const doc = await getDocument({ data: new Uint8Array(content), useSystemFonts: false, verbosity: 0 }).promise;
    const words: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) for (const item of (await (await doc.getPage(i)).getTextContent()).items) if ("str" in item) words.push(item.str);
    return { text: words.join(" ").replace(/\s+/g, " "), pictures: content.toString("latin1").split("/Subtype /Image").length - 1 };
  }

  beforeEach(async () => {
    token = null;
    asked = [];
    site = () => new Response(new Uint8Array(PHOTO));
    store = new MemoryStore();
    const { user, client } = await registerClient(store, { name: "Deniz Arı", email: "deniz@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await store.updateUser(user.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
    app = { ...newApp(client.id, "https://shop.test", NOW, "store"), backend: "wordpress", websiteDoneAt: NOW, appName: "Fig & Fern" };
    await store.createApp(app);
    await activateClient(store, { clientId: client.id, appId: app.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    const license = (await store.getLicenseForApp(client.id, app.id))!;
    await store.claimActivation({ licenseId: license.id, siteUrl: "shop.test", siteUrlRaw: "https://shop.test/", pluginVersion: "0.4.63", wpVersion: "7.2", lms: "", store: "woocommerce", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    token = (await call("POST", "/auth/sign-in", {}, { body: { email: "deniz@shop.test", password: PASSWORD, device: { name: "iPhone", platform: "ios", app_version: "1.0.9" } } })).body.access_token;
  });

  it("gives them in full on the order's page, their picture only in the list", async () => {
    const id = await sent([GARDEN, { name: "Old vase", quantity: 1, total: "200.00", product_id: 40 }]);
    const { body } = await call("GET", "/apps/{app_id}/site-orders/{order_id}", { app_id: app.id, order_id: id });
    expect(body.lines[0]).toMatchObject({ name: "Morning Garden - Large", unit: { amount_cents: 50000 }, options: ["Size: Large", "Card message: With love"], image_url: GARDEN.image_url });
    expect(body.lines[0].product).toEqual({
      id: 31, url: GARDEN.permalink, sku: "MG-01-L", images: [GARDEN.image_url], description: GARDEN.description, info: [],
      details: [
        { label: "Code (SKU)", value: "MG-01-L" },
        { label: "Category", value: "Bouquets" },
        { label: "Care", value: "Change the water every day" },
        { label: "Weight", value: "1.25 kg" },
      ],
    });
    expect(body.lines[1]).toMatchObject({ name: "Old vase", options: [], image_url: null, product: null });
    // The names Yallapp knows are said in the person's language.
    const arabic = await call("GET", "/apps/{app_id}/site-orders/{order_id}", { app_id: app.id, order_id: id }, { lang: "ar" });
    expect(arabic.body.lines[0].product.details[1]).toEqual({ label: "التصنيف", value: "Bouquets" });

    const list = await call("GET", "/apps/{app_id}/orders", { app_id: app.id }, { query: { include: "website" } });
    expect(list.body.items[0].lines[0]).toMatchObject({ image_url: GARDEN.image_url, options: ["Size: Large", "Card message: With love"] });
    expect(list.body.items[0].lines[0]).not.toHaveProperty("product");
    expect(asked).toEqual([]);
  });

  it("looks as it did for an order from an older plugin", async () => {
    const id = await sent([{ name: "Red roses", quantity: 1, total: "1200.00" }]);
    const { body } = await call("GET", "/apps/{app_id}/site-orders/{order_id}", { app_id: app.id, order_id: id });
    expect(Object.keys(body.lines[0])).toEqual(["name", "quantity", "unit", "total", "options"]);
    expect((await print(id)).text).toContain("Red roses");
    expect(asked).toEqual([]);
  });

  it("prints them with their pictures, each read once from the site", async () => {
    const id = await sent([GARDEN, { ...GARDEN, name: "Evening Garden" }]);
    const sheet = await print(id);
    for (const said of ["Morning Garden - Large", "Evening Garden", "Size: Large", "MG-01-L", "White lilies and blush roses.", "Change the water every day", "1.25 kg", "Selin Aksoy"]) expect(sheet.text, said).toContain(said);
    expect(asked).toEqual([GARDEN.image_url]);
    expect(sheet.pictures).toBe(2);
  });

  it("leaves out a picture it can't read, never the sheet", async () => {
    const broken = png(20, 20, rowsOf(20, 20, 9));
    site = (url) => {
      if (url.endsWith("/1.jpg")) return new Response("Not here", { status: 404 });
      if (url.endsWith("/2.jpg")) return new Response("<html></html>");
      if (url.endsWith("/3.jpg")) return new Response(new Uint8Array(4 * 1024 * 1024 + 1).fill(0xff));
      if (url.endsWith("/4.jpg")) throw new Error("connect ECONNREFUSED");
      if (url.endsWith("/5.jpg")) return new Response(new Uint8Array(broken));
      return new Response(new Uint8Array(SOUND));
    };
    const id = await sent(Array.from({ length: 15 }, (_, i) => ({ ...GARDEN, name: `Garden number ${i + 1}`, image_url: `https://cdn.test/${i + 1}.jpg` })));
    const sheet = await print(id);
    expect(sheet.text).toContain("Garden number 15");
    expect(asked).toHaveLength(12);
    // Seven PNGs, each with its transparency beside it.
    expect(sheet.pictures).toBe(14);
  });
});

describe("306 reading a picture from outside", () => {
  it("takes a PNG only when it unpacks to what it says", () => {
    expect(soundPng(SOUND)).toBe(true);
    expect(soundPng(SOUND.subarray(0, SOUND.length - 20))).toBe(false);
    expect(soundPng(png(20, 20, rowsOf(20, 19)))).toBe(false);
    expect(soundPng(png(20, 20, rowsOf(20, 20, 9)))).toBe(false);
    // Far more inside than it says, or a second header with another size.
    expect(soundPng(png(20, 20, Buffer.alloc(5_000_000)))).toBe(false);
    expect(soundPng(png(20, 20, rowsOf(20, 20), [SOUND.subarray(8, 33)]))).toBe(false);
    expect(soundPng(png(3000, 3000, rowsOf(1, 1)))).toBe(false);
  });

  it("never reaches a private address", async () => {
    const read = sitePictureReader();
    expect(await read("http://127.0.0.1:9/garden.jpg")).toBeNull();
    expect(await read("https://[::1]/garden.jpg")).toBeNull();
  });
});
