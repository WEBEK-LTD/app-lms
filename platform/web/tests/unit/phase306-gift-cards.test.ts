import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { CARD_DESIGNS, CARD_GROUPS, CARD_PAGE, DEFAULT_CARD, cardArt, cardPreview, type CardBox } from "@/lib/cards/designs";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder } from "@/lib/data/types";
import { sitePictures, type PictureService } from "@/lib/owner/print-pictures";
import { handleOwner } from "@/lib/owner/service";
import { KEY, NOW, days } from "./helpers";
import { expectOwnerContract } from "./owner-contract";

/**
 * 306 The gift cards a shop chooses from (the owner, 28 December: "more than
 * one look for the person to choose from in the app … for flower shops and
 * ordinary shops, and for every occasion"). Every card is drawn with a short
 * and with the longest message, one in English and one in Arabic, and its words
 * must stay in their place and be readable on its art. All made up.
 * YALLAPP_WRITE_PRINT=<folder> keeps the PDFs.
 */

const ART = path.join(process.cwd(), "public");
const LOGO = "11111111-1111-4111-8111-111111111111";
const LONGEST = 500;

const MESSAGES = {
  en: "Happy birthday, Mum. Thank you for everything, today and every day.",
  ar: "كل عام وأنتِ بخير يا أمي، وشكرًا على كل شيء. أدام الله ضحكتكِ. 🌷",
  long: "For the one who makes every ordinary day feel like a celebration: I hope this year brings you calm mornings, long walks, good books, old friends at the door and everything you have been quietly wishing for. Thank you for the kitchen light left on, for the calls at the right moment, for never once asking why we came home late, and for teaching us that a house is the people in it. We are all coming on Friday, with the cake, the children and far too many balloons. With all our love, today and always.".padEnd(LONGEST, "."),
  longAr: "إلى من تجعل كل يوم عادي عيدًا: أتمنى أن تحمل لك هذه السنة صباحات هادئة، ونزهات طويلة، وكتبًا جميلة، وأصدقاء قدامى على الباب، وكل ما تمنيتِه في سرّك. شكرًا على نور المطبخ الذي بقي مضاءً، وعلى المكالمات في وقتها، وعلى أنك لم تسألي مرة لماذا تأخرنا، وعلى أنك علّمتِنا أن البيت هو أهله. سنأتي جميعًا يوم الجمعة، ومعنا الكعكة والأطفال وبالونات أكثر مما ينبغي. مع كل حبنا، اليوم ودائمًا، ومن كل بيت من بيوتنا الصغيرة إلى بيتك الكبير الذي يجمعنا.",
};

const files = new Map<string, Buffer>();
const pictures: PictureService = async (at) => {
  if (at.endsWith(LOGO)) return sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="180"><rect width="640" height="180" fill="#fff"/><circle cx="90" cy="90" r="60" fill="#8f2f45"/><rect x="180" y="62" width="400" height="56" rx="8" fill="#8f2f45"/></svg>')).png().toBuffer();
  if (!files.has(at)) files.set(at, readFileSync(path.join(ART, at)));
  return files.get(at)!;
};

/** The words on the page and where each stands, in points from the top left. */
async function placed(pdf: Buffer) {
  const doc = await getDocument({ data: new Uint8Array(pdf), useSystemFonts: false, verbosity: 0 }).promise;
  expect(doc.numPages).toBe(1);
  const page = await doc.getPage(1);
  const items = (await page.getTextContent()).items.flatMap((i) => ("str" in i && i.str.trim() ? [{ text: i.str, left: i.transform[4] as number, baseline: CARD_PAGE.height - (i.transform[5] as number), size: Math.abs(i.transform[3] as number), width: i.width }] : []));
  return { size: [page.view[2]!, page.view[3]!], items, text: items.map((i) => i.text).join(" ").replace(/\s+/g, " ") };
}

const inside = (b: CardBox) => ({ left: b[0] * CARD_PAGE.width, right: (b[0] + b[2]) * CARD_PAGE.width, top: b[1] * CARD_PAGE.height, bottom: (b[1] + b[3]) * CARD_PAGE.height });

/** How light a colour is, as WCAG counts it. */
const light = (r: number, g: number, b: number) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const hex = (c: string) => light(...([1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16)) as [number, number, number]));

describe("306 the gift cards", () => {
  let store: MemoryStore;
  let app: App;
  let token: string | null = null;
  const orders = {} as Record<keyof typeof MESSAGES, number>;

  async function call(method: string, route: string, options: { lang?: string; query?: string; body?: unknown; service?: PictureService } = {}) {
    return handleOwner(
      { store, now: NOW, ip: "198.51.100.7", signingSecret: "test-signing-secret-0123456789abcdef0123456789", encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined, printPictures: options.service ?? pictures },
      { method, path: route.split("/").filter(Boolean), query: new URLSearchParams(options.query), body: options.body, token, acceptLanguage: options.lang ?? null },
    );
  }

  async function card(message: keyof typeof MESSAGES, design: string | null, lang = "en") {
    const result = await call("GET", `/apps/${app.id}/orders/${orders[message]}/print`, { lang, query: `part=card${design ? `&design=${design}` : ""}` });
    expect(result.status, design ?? "default").toBe(200);
    const folder = process.env.YALLAPP_WRITE_PRINT;
    if (folder) {
      mkdirSync(folder, { recursive: true });
      writeFileSync(path.join(folder, `${design ?? "default"}-${message}.pdf`), result.file!.content);
    }
    return placed(result.file!.content);
  }

  beforeAll(async () => {
    const password = "a-long-owner-password";
    store = new MemoryStore();
    const { user, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await store.updateUser(user.id, { passwordHash: await hashPassword(password) }, NOW);
    app = { ...newApp(client.id, null, NOW, "store", null), backend: "hosted", websiteDoneAt: NOW, appName: "Rosewater", section: "studio", primaryColor: "#8C3B52", logoAssetId: LOGO, connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "MAD" } };
    await store.createApp(app);
    await activateClient(store, { clientId: client.id, appId: app.id, plan: "studio_1", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    const signed = await call("POST", "/auth/sign-in", { body: { email: "leyla@studio.test", password, device: { name: "iPhone", platform: "ios", app_version: "1.0.8" } } });
    token = (signed.body as { access_token: string }).access_token;
    for (const [key, message] of Object.entries(MESSAGES) as [keyof typeof MESSAGES, string][]) {
      const order = await store.createCatalogOrder({
        appId: app.id, tokenHash: sha256Hex(`o-${key}`), userId: null, status: "pending", subtotalCents: 100_00, shippingCents: 0, totalCents: 100_00, currency: "MAD", couponCode: null, discountCents: 0,
        customer: { name: "Salma Haddad", email: "salma@example.com", phone: "+212 600 000 001", city: "Rabat", address: "4 Palm Street" }, paymentId: null, createdAt: NOW, paidAt: null, updatedAt: NOW, commissionCents: null, itemTransactionIds: null, payoutApprovedAt: null,
        lines: [{ productId: 1, name: "Morning Garden", quantity: 1, unitCents: 100_00, imageAssetId: null, digital: false }],
        delivery: { date: null, slot: null, feeCents: 0, sender: { name: key.endsWith("r") ? "سلمى حدّاد" : "Salma Haddad", phone: "+212 600 000 001", email: "" }, recipient: { name: "Nour Amrani", phone: "+212 600 000 002", address: "12 Olive Avenue" }, message, anonymous: false },
      } as unknown as Omit<CatalogOrder, "id">);
      await store.payCatalogOrder(app.id, order.id, "demo", NOW);
      orders[key] = order.id;
    }
  });

  it("lists every design by its group, in three languages, each with its picture", async () => {
    for (const lang of ["en", "ar", "tr"]) {
      const result = await call("GET", `/apps/${app.id}/gift-cards`, { lang });
      expectOwnerContract("GET", "/apps/{app_id}/gift-cards", result);
      const { groups, designs, ...rest } = result.body as { groups: { id: string; name: string }[]; designs: { id: string; group: string; name: string; preview_url: string | null }[]; default: string; shop: unknown };
      expect(rest).toEqual({ default: DEFAULT_CARD, shop: { name: "Rosewater", color: "#8C3B52", logo_url: `https://yallapp.test/api/v1/assets/${LOGO}` } });
      expect(groups.map((g) => g.id)).toEqual([...CARD_GROUPS]);
      expect(new Set(designs.map((d) => d.name)).size, "each its own name").toBe(CARD_DESIGNS.length);
      for (const text of [...groups, ...designs].map((x) => x.name)) expect(text).not.toMatch(/^owner\.|cardGroup|^card_/);
      if (lang === "ar") for (const g of groups) expect(g.name).toMatch(/[\u0600-\u06FF]/);
      for (const g of groups) expect(designs.filter((d) => d.group === g.id).length, g.id).toBeGreaterThanOrEqual(2);
      // A group's cards follow one another, as the app shows them.
      expect([...new Set(designs.map((d) => d.group))]).toEqual([...CARD_GROUPS]);
      for (const d of designs) expect(d.preview_url).toBe(CARD_DESIGNS.find((x) => x.id === d.id)!.marks ? null : `https://yallapp.test/gift-cards/small/${d.id}.webp`);
    }
  });

  it("has each design's art to print at 300 dots an inch, its words readable on it", async () => {
    for (const d of CARD_DESIGNS) {
      for (const [x, y, w, h] of [d.words, d.foot]) expect(x >= 0.03 && y >= 0.03 && x + w <= 0.97 && y + h <= 0.97, `${d.id} keeps off the edges`).toBe(true);
      expect(d.words[1] + d.words[3], `${d.id}: the logo under the words`).toBeLessThanOrEqual(d.foot[1] + 0.005);
      if (d.marks) continue;
      const art = sharp(path.join(ART, cardArt(d.id)));
      const { width, height } = await art.metadata();
      expect([width, height], d.id).toEqual([1748, 1240]);
      expect((await sharp(path.join(ART, cardPreview(d.id))).metadata()).width).toBe(720);
      const [x, y, w, h] = d.words;
      const area = { left: Math.round(x * 1748), top: Math.round(y * 1240), width: Math.round(w * 1748), height: Math.round(h * 1240) };
      const { data, info } = await art.extract(area).resize(60, 40, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const ink = hex(d.ink);
      let poor = 0;
      for (let i = 0; i < data.length; i += info.channels) if (contrast(light(data[i]!, data[i + 1]!, data[i + 2]!), ink) < 4.5) poor++;
      expect(poor / (60 * 40), `${d.id}: how much of the words' place is too close to their colour`).toBeLessThan(0.012);
    }
  });

  // One card in each language, short and long by turns; all four with YALLAPP_WRITE_PRINT.
  it.each(CARD_DESIGNS.map((d, i) => [d.id, d, i] as const))("prints %s: a short and the longest message, each inside its place", async (id, d, i) => {
    const place = inside(d.words);
    const keys = process.env.YALLAPP_WRITE_PRINT ? (["en", "ar", "long", "longAr"] as const) : i % 2 ? (["ar", "long"] as const) : (["en", "longAr"] as const);
    for (const key of keys) {
      const page = await card(key, id, key.toLowerCase().endsWith("ar") ? "ar" : "en");
      expect(page.size.map(Math.round)).toEqual([420, 298]);
      const name = page.items.filter((i) => i.text.includes("Rosewater"));
      expect(name.length, `${id}: its name only without the logo`).toBe(d.dark ? 1 : 0);
      const words = page.items.filter((i) => !i.text.includes("Rosewater"));
      expect(words.length).toBeGreaterThan(1);
      for (const w of words) {
        expect(w.baseline - w.size * 0.75, `${id} ${key}: "${w.text}"`).toBeGreaterThanOrEqual(place.top - 2);
        expect(w.baseline, `${id} ${key}: "${w.text}"`).toBeLessThanOrEqual(place.bottom + 2);
        expect(w.left, `${id} ${key}: "${w.text}"`).toBeGreaterThanOrEqual(place.left - 3);
        expect(w.left + w.width, `${id} ${key}: "${w.text}"`).toBeLessThanOrEqual(place.right + 3);
      }
      if (key === "en") expect(page.text).toContain("Salma Haddad");
    }
  }, 60_000);

  it("prints the framed card when none is named, and never another in place of the one chosen", async () => {
    expect((await card("en", null)).text).toBe((await card("en", DEFAULT_CARD)).text);
    const route = `/apps/${app.id}/orders/${orders.en}/print`;
    const gone = await call("GET", route, { query: "part=card&design=nope" });
    expect(gone.status).toBe(400);
    expectOwnerContract("GET", "/apps/{app_id}/orders/{order_id}/print", gone);
    const away = await call("GET", route, { query: "part=card&design=lanterns", lang: "ar", service: async () => null });
    expect(away).toMatchObject({ status: 503, body: { code: "card_unavailable", message: "لم تُحمَّل صورة البطاقة. حاول مرة أخرى بعد لحظة." } });
    expectOwnerContract("GET", "/apps/{app_id}/orders/{order_id}/print", away);
    // A plain card needs no picture, nor a logo: the shop's name stands there.
    expect((await call("GET", route, { query: "part=card&design=band", service: async () => null })).status).toBe(200);
  });

  it("reads the art from the website's own address, as it is", async () => {
    const asked: string[] = [];
    const service = sitePictures("https://yallapp.test", (async (url: string | URL | Request) => (asked.push(String(url)), new Response(new Uint8Array(readFileSync(path.join(ART, cardArt("noir"))))))) as typeof fetch);
    expect((await service(cardArt("noir"), 1748, "jpg"))!.length).toBeGreaterThan(10_000);
    expect(asked).toEqual(["https://yallapp.test/gift-cards/noir.jpg"]);
  });
});
