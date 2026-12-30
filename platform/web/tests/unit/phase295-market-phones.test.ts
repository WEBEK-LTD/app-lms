import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AppPage } from "@/components/studio-market/app-page";
import { MarketPhones } from "@/components/studio-market/phone";
import { KINDS } from "@/lib/app/kinds";
import { registerClient } from "@/lib/auth/accounts";
import type { BlobStore } from "@/lib/blobs";
import { MemoryStore } from "@/lib/data/memory";
import type { Pickable, PickableEntry } from "@/lib/hosted/pages/pickable";
import { pageScreenOptionsFor } from "@/lib/pages/sources";
import { STUDIO_CATEGORY_STYLES, STUDIO_FLASH_LOOKS, STUDIO_PRODUCT_TYPES, type StudioNode, type StudioPage } from "@/lib/pages/types";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { coverView, marketCatalog, pageViews, SHARED_CONTENT, type CoverView, type PageView } from "@/lib/studio-market/catalog";
import { demoContent } from "@/lib/studio-market/demo-contents";
import { ensureHouseTemplates, houseContent, houseVersions } from "@/lib/studio-market/house";
import { phoneSaleEnd, type PhoneContent } from "@/lib/studio-market/phone-contents";
import { phonePicture, withPhonePictures } from "@/lib/studio-market/phone-pictures";
import { phonesFor, type PhonesData } from "@/lib/studio-market/phones";
import { publicTemplate } from "@/lib/studio-market/public";
import { sharedSamples } from "@/lib/studio-market/shared-samples";
import { TEMPLATE_LANGS } from "@/lib/studio-market/templates";
import { STORE_LOOK_IDS } from "@/lib/studio/store-looks";
import { STORE_LOOKS_OPEN } from "@/lib/studio/store-looks-open";

/** 311 The seven store looks, once they are open. */
const LOOKS: readonly string[] = STORE_LOOKS_OPEN ? STORE_LOOK_IDS : [];

/**
 * 295.9 The phones of Studio Market and /templates show an app that is full:
 * each of Yallapp's templates its demo's own products, hotels, news and the
 * rest, in the language the phone is in; a designer's the shared samples.
 * No numbered box, no "[Price]" or "Add a picture", and never a screen by
 * its name in the code. The pages are drawn here as a phone draws them, from
 * the data the market's pages send (lib/studio-market/phones.ts).
 */

const BLOBS = mkdtempSync(join(tmpdir(), "market-phones-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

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

const NOW = new Date("2026-12-24T10:00:00Z");
type Lang = (typeof TEMPLATE_LANGS)[number];

/** A page as a phone draws it, with what its market page gave the phones; `own`: the buyer's app's entries (the demo). */
function draw(phones: PhonesData, view: CoverView, lang: string = view.lang, { dark = false, own = null }: { dark?: boolean; own?: Pickable | null } = {}): string {
  return renderToStaticMarkup(createElement(MarketPhones, { phones, own } as ComponentProps<typeof MarketPhones>, createElement(AppPage, { view, dark, lang })));
}

const plain = (html: string) => html.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
/** What a drawn page writes, without its icons (a ligature may have a screen's name, as the settings' does). */
const texts = (html: string): string[] => [...html.replace(/<span[^>]*material-symbols-rounded[^>]*>[^<]*<\/span>|<style[^>]*>[\s\S]*?<\/style>/g, "").matchAll(/>([^<]+)</g)].map((m) => plain(m[1]!).trim()).filter(Boolean);

/** What only an empty list, an empty picture or a price nobody has says, as the canvas writes it in each language. */
const EMPTY = /\[\d+\]|\[Price\]|\[السعر\]|\[Fiyat\]|Add a picture|أضف صورة|ضيف صورة|Resim ekleyin|Add the video|أضف عنوان الفيديو|Videonun adresini/;
/** Every screen a page can be drawn around, by its name in the code. */
const SCREENS = new Set<string>([...KINDS.flatMap((kind) => pageScreenOptionsFor({ appType: kind.engine, vertical: kind.vertical }).map((s) => s.value)), ...houseVersions().flatMap((v) => v.file.pages.flatMap((p) => p.studio.screen ?? []))]);

/** What is wrong with a drawn page: an empty box, a screen's name in the code, or words in brackets that aren't the design's own (a review its owner is to write). */
function unfinished(html: string, design = ""): string[] {
  return texts(html).filter((text) => EMPTY.test(text) || SCREENS.has(text) || (/^\[.*\]$/.test(text) && !design.includes(JSON.stringify(text).slice(1, -1))));
}

let store: MemoryStore;
let blobs: MemoryBlobs;
/** Each of Yallapp's templates as its page shows it: its pages in each language, and what their phones were given. */
const pagesOf = new Map<string, Record<Lang, PageView[]>>();
const phonesOf = new Map<string, PhonesData>();

beforeAll(async () => {
  store = new MemoryStore();
  blobs = new MemoryBlobs();
  clearPlatformSettingsCache();
  const { client } = await registerClient(store, { name: "Yallapp demos", email: "demos@market-phones.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.setPlatformSetting("demo", { clientId: client.id }, "team@yallapp.test", NOW);
  clearPlatformSettingsCache();
  await ensureHouseTemplates({ store, blobs, now: NOW });
  for (const v of houseVersions()) {
    const { template, version } = (await publicTemplate(store, v.slug))!;
    pagesOf.set(v.id, Object.fromEntries(TEMPLATE_LANGS.map((lang) => [lang, pageViews(template, version, v.file, lang)])) as Record<Lang, PageView[]>);
    phonesOf.set(v.id, await phonesFor([{ views: pagesOf.get(v.id)!.en.map((p) => p.view), langs: version.languages }], NOW));
  }
}, 120_000);

beforeEach(() => void vi.useFakeTimers({ now: NOW, toFake: ["Date"] }));
afterEach(() => void vi.useRealTimers());

describe("295.9 the 68 templates' phones", () => {
  it("every page of every one is full in English, Arabic and Turkish, by day and by night", () => {
    const wrong: string[] = [];
    let drawn = 0;
    for (const v of houseVersions()) {
      const design = JSON.stringify(v.file);
      for (const lang of TEMPLATE_LANGS)
        for (const { slug, view } of pagesOf.get(v.id)![lang])
          for (const dark of [false, true]) {
            const html = draw(phonesOf.get(v.id)!, view, lang, { dark });
            drawn += 1;
            expect(html.length, `${v.slug} ${slug}`).toBeGreaterThan(300);
            wrong.push(...unfinished(html, design).map((text) => `${v.slug}/${slug} ${lang}${dark ? " dark" : ""}: ${text}`));
          }
    }
    expect(wrong).toEqual([]);
<<<<<<< HEAD
    expect(houseVersions()).toHaveLength(68);
    expect(drawn).toBeGreaterThan(68 * 11 * 6);
=======
    // 313 And the flower shop's four more.
    expect(houseVersions()).toHaveLength(72 + LOOKS.length);
    expect(drawn).toBeGreaterThan(72 * 11 * 6);
>>>>>>> origin/main
  }, 120_000);

  it("each shows its own demo's content, in the phone's language, and nothing is sent that no phone shows", () => {
    for (const v of houseVersions()) {
      const phones = phonesOf.get(v.id)!;
      expect(Object.keys(phones.contents), v.id).toEqual([houseContent(v)]);
      expect(Object.keys(phones.words).sort(), v.id).toEqual([...TEMPLATE_LANGS].sort());
      for (const lang of TEMPLATE_LANGS) {
        const app = pagesOf.get(v.id)![lang].map((p) => draw(phones, p.view, lang)).join("");
        const content = phones.contents[houseContent(v)]![lang]!;
        // (An academy's screens in Studio's looks take the courses they need from all of them.)
        const entries = [...Object.entries(content.items).flatMap(([source, list]) => (source === "courses" ? [] : list)), ...Object.values(content.rows ?? {}).flat()];
        const missing = entries.filter((e) => !plain(app).includes(e.title) && !(e.imageUrl && app.includes(e.imageUrl))).map((e) => e.title);
        expect(missing, `${v.id} ${lang}`).toEqual([]);
      }
    }
  }, 120_000);

  it("what is left out changes no page: each is drawn the same from the whole content", async () => {
    for (const v of houseVersions()) {
      const key = houseContent(v);
      const lang = "ar";
      // (295.13 The samples of a person's own screens come beside the content.)
      const { screens } = phonesOf.get(v.id)!.contents[key]![lang]!;
      const whole: PhonesData = { ...phonesOf.get(v.id)!, contents: { [key]: { [lang]: { ...(await demoContent(key, lang))!, screens } } } };
      for (const { slug, view } of pagesOf.get(v.id)![lang]) expect(draw(whole, view, lang) === draw(phonesOf.get(v.id)!, view, lang), `${v.id} ${slug}`).toBe(true);
    }
  }, 120_000);

  it("a shop's home, its search, cart, compare and product page: photos, prices, the sale, its categories", () => {
    const page = (id: string, slug: string, lang: Lang) => draw(phonesOf.get(id)!, pagesOf.get(id)![lang].find((p) => p.slug === slug)!.view, lang);
    // Lujain's home in Arabic: its dresses with their photos, a price struck through, the sale running out.
    const home = page("clothes_signature_a", "home", "ar");
    expect(home.match(/\/clothes-photos\/[a-z0-9-]+\.jpg/g)!.length).toBeGreaterThan(6);
    expect(home).toContain("line-through");
    expect(home).toContain("SAR");
    // The search lists products two by two under the search field; the cart, the three first.
    const search = page("clothes_signature_a", "shop", "en");
    expect(search).toContain('data-studio-screen-entries="6"');
    expect(page("clothes_signature_a", "cart", "en")).toContain('data-studio-screen-entries="3"');
    // Phones to compare by name, with their specs.
    expect(page("mobiles_signature_d", "compare", "en")).toMatch(/Orbit|Lumen|Veyra/);
    // Maarad's boutiques, Safra's hotels, the academy's teachers in Turkish.
    expect(page("clothes_maarad", "home", "en")).toMatch(/Dar Ward|Kohl Studio|Nawar Atelier/);
    expect(page("travel_signature_a", "home", "tr")).toContain("Safra Bay Resort");
    expect(page("instructors_signature_a", "home", "tr")).toContain("Deniz Kaya");
  });

  it("their photos are files of the site, in every content", async () => {
    const urls = new Set<string>();
    const collect = (value: unknown): void => {
      if (typeof value === "string") {
        if (/\.(jpe?g|png|webp|svg)$/i.test(value)) urls.add(value);
      } else if (value && typeof value === "object") Object.values(value).forEach(collect);
    };
    for (const key of new Set(houseVersions().map(houseContent))) for (const lang of TEMPLATE_LANGS) collect(await demoContent(key, lang));
    for (const lang of TEMPLATE_LANGS) collect(await sharedSamples(lang, NOW));
    expect(urls.size).toBeGreaterThan(200);
    expect([...urls].filter((url) => !url.startsWith("/") || !existsSync(join(process.cwd(), "public", url)))).toEqual([]);
  });

  it("a sale in the phones never ends while it is looked at", () => {
    for (const at of ["2026-12-24T00:00:00Z", "2026-12-24T10:00:00Z", "2026-12-24T17:59:59Z", "2026-12-24T18:00:01Z", "2026-12-31T23:59:59Z"]) {
      const hours = (phoneSaleEnd(new Date(at)).getTime() - Date.parse(at)) / 3_600_000;
      expect(hours, at).toBeGreaterThan(6);
      expect(hours, at).toBeLessThanOrEqual(30);
    }
  });
});

describe("295.9 what a page of phones carries", () => {
  const bytes = (value: unknown) => Buffer.byteLength(JSON.stringify(value));

  it("the market's list: each content once, in the reader's language, and light", async () => {
    vi.useRealTimers();
    for (const lang of TEMPLATE_LANGS) {
      const cards = (await marketCatalog(store, lang, NOW, blobs)).cards;
      const phones = await phonesFor([{ views: cards.map((c) => c.cover) }], NOW);
      expect(Object.keys(phones.contents).sort()).toEqual([...new Set(houseVersions().map(houseContent))].sort());
      for (const [key, by] of Object.entries(phones.contents)) expect(Object.keys(by!), key).toEqual([lang]);
      expect(Object.keys(phones.words)).toEqual([lang]);
      for (const card of cards) expect(unfinished(draw(phones, card.cover!)), card.slug).toEqual(unfinished(draw(phones, card.cover!)).filter((text) => /^\[\D/.test(text)));
      // About 60 KB for the 68 (5% of the page); a card's page itself weighs 20.
      expect(bytes(phones), lang).toBeLessThan(75_000);
    }
  }, 60_000);

  it("a template's page: its own content in the three languages, under 32 KB, and its screens' samples, at most 13 KB as it is sent", () => {
    for (const v of houseVersions()) {
      const phones = phonesOf.get(v.id)!;
      const contents = Object.fromEntries(Object.entries(phones.contents).map(([key, by]) => [key, Object.fromEntries(Object.entries(by!).map(([lang, content]) => [lang, { ...content, screens: undefined }]))]));
      expect(bytes({ ...phones, contents }), v.id).toBeLessThan(32_000);
      expect(gzipSync(JSON.stringify(phones)).length, v.id).toBeLessThan(13_000);
    }
  });

  it("295.11 a card's page: without the other languages, the night and the editor's names, and drawn the same", async () => {
    vi.useRealTimers();
    for (const lang of TEMPLATE_LANGS) {
      const { cards } = await marketCatalog(store, lang, NOW, blobs);
      const phones = await phonesFor([{ views: cards.map((c) => c.cover) }], NOW);
      let whole = 0;
      let sent = 0;
      for (const card of cards) {
        const { version } = (await publicTemplate(store, card.slug))!;
        const page = version.cover!.page as StudioPage;
        whole += bytes(page);
        sent += bytes(card.cover!.page);
        const text = JSON.stringify(card.cover!.page);
        expect(text, card.slug).not.toMatch(/"dark_|"translations":\{\}/);
        for (const other of TEMPLATE_LANGS) if (other !== lang) expect(text, card.slug).not.toContain(`"translations":{"${other}"`);
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
        expect(draw(phones, card.cover!) === draw(phones, { ...card.cover!, page }), `${card.slug} ${lang}`).toBe(true);
        vi.useRealTimers();
      }
      // The 68 pages whole: about 1.4 MB.
      expect(sent / whole, lang).toBeLessThan(0.85);
    }
  }, 120_000);
});

describe("295.11 the phones' pictures, at the size a phone shows them", () => {
  const SITE = "https://yallapp.test";
  /** The width an address asks for; null: the file as it is. */
  const asked = (url: string) => (url.startsWith("/_next/image?") ? Number(new URLSearchParams(url.split("?")[1]).get("w")) : null);

  it("asks for twice what the phone shows, of the site's own photos only", () => {
    const at = (url: string, width = 170) => phonePicture(url, SITE, width);
    for (const url of [`${SITE}/clothes-photos/fence-jeans.jpg`, "/clothes-photos/fence-jeans.jpg"]) {
      expect(new URLSearchParams(at(url).split("?")[1]).get("url")).toBe("/clothes-photos/fence-jeans.jpg");
      expect([26, 46, 62, 150, 170, 214, 220, 250, 300].map((width) => asked(at(url, width)))).toEqual([48, 96, 128, 256, 384, 384, 384, 640, 640]);
    }
    // An uploaded picture, a customer's site, a drawing, a film, and addresses that only look like the site's.
    for (const url of [
      `${SITE}/api/v1/assets/0b7c7d2e-3d0f-4a53-9a8f-0f4a2c0c1f11`,
      `${SITE}/api/v1/media/a.jpg`,
      "https://shop.example/clothes-photos/fence-jeans.jpg",
      `${SITE}.example/a.jpg`,
      "//shop.example/a.jpg",
      `${SITE}/logo.svg`,
      `${SITE}/stories/ride.mp4`,
      "/_next/static/media/a.jpg",
      "",
      "Order by 4 pm, it's there today",
    ])
      expect(at(url)).toBe(url);
    expect(phonePicture("/clothes-photos/fence-jeans.jpg", "", 170)).toContain("/_next/image?");
  });

  it("changes nothing else of a page or a content", () => {
    const value = { id: "y1", gap: 0, wide: true, none: null, list: [1, "a", { image_url: "/kids-photos/a.jpg" }], text: "a.jpg" };
    expect(withPhonePictures(value, SITE, 170)).toEqual({ ...value, list: [1, "a", { image_url: phonePicture("/kids-photos/a.jpg", SITE, 170) }] });
  });

  it("no phone of the market's list loads a photo of ours whole", async () => {
    vi.useRealTimers();
    const { cards } = await marketCatalog(store, "ar", NOW, blobs);
    const phones = await phonesFor([{ views: cards.map((c) => c.cover) }], NOW);
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    const loaded = (width?: number) =>
      cards.flatMap((card) => {
        const html = renderToStaticMarkup(createElement(MarketPhones, { phones } as ComponentProps<typeof MarketPhones>, createElement(AppPage, { view: card.cover!, width })));
        return [...plain(html).matchAll(/(?:src="|url\("?)([^")]+)/g)].map((m) => m[1]!);
      });
    // (The sample shops' small drawings aside: `design-pictures/art-…`, 35 KB at most.)
    const photos = (urls: string[]) => urls.filter((url) => asked(url) === null && /\.(?:jpe?g|png|webp)$/i.test(url) && !url.includes("/design-pictures/art-"));
    expect(photos(loaded()).length).toBeGreaterThan(200);
    expect([...new Set(photos(loaded(170)))]).toEqual([]);
    // 640: the sample photo of an academy's course, which the canvas draws itself.
    expect(new Set(loaded(170).map(asked).filter(Boolean))).toEqual(new Set([384, 640]));
  }, 60_000);
});

/** A page of a designer's own template, whose content nobody has. */
const designers = { id: "0b7c7d2e-3d0f-4a53-9a8f-0f4a2c0c1f11", slug: "a-designers", texts: { en: { title: "Studio nine", short: "", description: "" } }, kinds: ["store"] };
const LIST = { category_id: null, featured: false, sort: "newest" as const, limit: 6, ids: [] };
let n = 0;
const node = (rest: Partial<StudioNode> & { type: StudioNode["type"] }): StudioNode => ({ id: `n${(n += 1)}`, ...rest });
const pageOf = (children: StudioNode[], rest: Partial<StudioPage> = {}): StudioPage => ({ body: node({ type: "column", children }), ...rest }) as StudioPage;
const designersView = (page: StudioPage, lang: Lang, kinds = ["store"]): CoverView => coverView({ ...designers, kinds }, { cover: { page, lang: "en", font: "Cairo", brand: "#E4572E", accent: null, tabs: [] }, languages: [...TEMPLATE_LANGS] }, lang)!;

/** Everything a shop's page can list or read from the shop. */
const SHOP: StudioNode[] = [
  ...(["grid", "carousel", "list"] as const).map((layout) => node({ type: "items", source: "products", layout, query: LIST })),
  node({ type: "items", source: "products", layout: "grid", query: { ...LIST, on_sale: true } }),
  ...STUDIO_CATEGORY_STYLES.map((style) => node({ type: "categories", source: "products", style })),
  node({ type: "categories", source: "products", style: "rows", category_menu: { look: "label" } }),
  ...STUDIO_FLASH_LOOKS.map((look) => node({ type: "flash_sale", flash_sale: { look } })),
  node({ type: "coupon", coupon: { bind: "public" } }),
  ...(["spec_table", "compare", "trade_in"] as const).map((type) => node({ type, tech: {} })),
  node({ type: "spec_filter", tech: { spec: "ram" } }),
  node({ type: "listing_filters" }),
  ...(["size_chart", "delivery_slots"] as const).map((type) => node({ type })),
];

describe("295.9 a designer's template", () => {
  it("lists a small shop that could be any, in the three languages: no numbered box in a phone", async () => {
    for (const lang of TEMPLATE_LANGS) {
      const view = designersView(pageOf(SHOP), lang);
      expect(view.content).toBe(SHARED_CONTENT);
      const phones = await phonesFor([{ views: [view] }], NOW);
      const html = draw(phones, view);
      expect(unfinished(html), lang).toEqual([]);
      const shop = phones.contents[SHARED_CONTENT]![lang]!;
      expect(shop.items.products!.length).toBe(8);
      for (const word of [shop.items.products![0]!.title, shop.categories!.products![0]!.name, "WELCOME10", shop.listingFilter!.name]) expect(html, `${lang} ${word}`).toContain(word);
      if (lang === "ar") for (const text of shop.items.products!.map((e) => e.title)) expect(text).toMatch(/\p{Script=Arabic}/u);
      // Its samples whole or as they are sent, the same page (but for a list of those on sale, which only the sent ones answer).
      const all = designersView(pageOf(SHOP.filter((x) => !x.query?.on_sale)), lang);
      expect(draw({ ...phones, contents: { [SHARED_CONTENT]: { [lang]: await sharedSamples(lang, NOW) } } }, all)).toBe(draw(phones, all));
    }
  });

  it("its product page shows a product of that shop", async () => {
    const view = designersView(pageOf(STUDIO_PRODUCT_TYPES.map((type) => node({ type })), { screen: "product" }), "tr");
    const html = draw(await phonesFor([{ views: [view] }], NOW), view);
    expect(unfinished(html)).toEqual([]);
    expect(html).toContain("Pamuklu gömlek");
    expect(html).toContain("/design-pictures/");
    // Its elements are all there is of it: no second product under them.
    expect(view.screen).toBeUndefined();
    expect(html).not.toContain("data-studio-screen=");
  });

  it("a page around any screen of any kind of app shows what the screen lists, never its name in the code", async () => {
    const seen = new Set<string>();
    for (const kind of KINDS)
      for (const { value: screen } of pageScreenOptionsFor({ appType: kind.engine, vertical: kind.vertical })) {
        seen.add(screen);
        for (const lang of TEMPLATE_LANGS) {
          const view = designersView(pageOf([], { screen: screen as StudioPage["screen"], header: undefined }), lang, [kind.id]);
          expect(view.screen, `${kind.id} ${screen}`).toBeTruthy();
          const html = draw(await phonesFor([{ views: [view] }], NOW), view);
          expect(unfinished(html), `${kind.id} ${screen} ${lang}`).toEqual([]);
          expect(texts(html).length, `${kind.id} ${screen} ${lang}`).toBeGreaterThan(0);
          expect(html, `${kind.id} ${screen}`).toContain("data-studio-screen");
        }
      }
    expect(seen.size).toBeGreaterThan(100);
  }, 60_000);

  it("the words a price list says are the phone's language's, and the editor's notes stay in the editor", async () => {
    const page = pageOf([node({ type: "pricing", entries: [{ title: "Basic", price: 100_00, highlight: true }, { title: "Empty" }] }), node({ type: "timeline", timeline: { source: "latest_order" }, entries: [{ title: "Sent" }, { title: "Arrived" }] })]);
    const view = designersView(page, "ar");
    const phones = await phonesFor([{ views: [view] }], NOW);
    const html = draw(phones, view);
    expect(html).toContain("الأكثر طلبًا");
    for (const note of ["In the app", "Set a price", "Most popular"]) expect(html, note).not.toContain(note);
    // Words no element of the page says aren't sent.
    expect(Object.keys(phones.words.ar!).sort()).toEqual(["premiumWords", "words"]);
  });

  it("a shop with nothing to filter by shows no filters, as in the app", () => {
    const toys = houseVersions().find((v) => v.id === "toys_signature_c")!;
    const shop = pagesOf.get(toys.id)!.tr.find((p) => JSON.stringify(p.view.page).includes('"listing_filters"'))!;
    expect(draw(phonesOf.get(toys.id)!, shop.view, "tr")).not.toContain("data-studio-listing-filters");
    const clothes = pagesOf.get("clothes_signature_c")!.tr.find((p) => JSON.stringify(p.view.page).includes('"listing_filters"'))!;
    expect(draw(phonesOf.get("clothes_signature_c")!, clothes.view, "tr")).toContain('data-studio-listing-filters="shop"');
  });
});

describe('295.9 "Preview it on my app first"', () => {
  const entry = (id: string, title: string): PickableEntry => ({ id, title, imageUrl: "/clothes-photos/mine.jpg", price: "₺10" }) as PickableEntry;
  const shown = async (own: Pickable, slug: string, id = "clothes_signature_a") => draw(phonesOf.get(id)!, pagesOf.get(id)!.en.find((p) => p.slug === slug)!.view, "en", { own });

  it("shows the app's own products in the template's lists, and none of the template's beside them", async () => {
    const own: Pickable = { items: { products: [1, 2, 3, 4, 5, 6].map((i) => entry(String(i), `Mine ${i}`)) }, categories: { products: [{ id: "7", name: "My category" }] } };
    const content: PhoneContent = phonesOf.get("clothes_signature_a")!.contents.clothes!.en!;
    const search = await shown(own, "shop");
    expect(search.match(/Mine \d/g)).toHaveLength(6);
    for (const { title } of content.items.products!) expect(plain(search)).not.toContain(title);
    expect(unfinished(await shown(own, "home"), JSON.stringify(houseVersions().find((v) => v.id === "clothes_signature_a")!.file))).toEqual([]);
  });

  it("an app that keeps nothing yet shows the template's content", async () => {
    const empty: Pickable = { items: {}, categories: {} };
    for (const slug of ["home", "shop", "cart"]) expect(await shown(empty, slug)).toBe(draw(phonesOf.get("clothes_signature_a")!, pagesOf.get("clothes_signature_a")!.en.find((p) => p.slug === slug)!.view, "en"));
  });
});

describe("295.11 the phones' turns", () => {
  /** A phone in a page whose screen is 100 by 100, its middle `at` (x, y). */
  const phone = (x: number, y: number) => ({ getBoundingClientRect: () => ({ left: x - 5, top: y - 5, width: 10, height: 10 }) }) as unknown as Element;

  it("one after another, the nearest first; one scrolled past waits until the visitor is back", async () => {
    const asked: { rootMargin?: string; scrollMargin?: string }[] = [];
    let seen: (list: [Element, boolean][]) => void = () => {};
    vi.stubGlobal("innerWidth", 100);
    vi.stubGlobal("innerHeight", 100);
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(on: (entries: { target: Element; isIntersecting: boolean }[]) => void, options: { rootMargin?: string }) {
          asked.push(options);
          seen = (list) => on(list.map(([target, isIntersecting]) => ({ target, isIntersecting })));
        }
        observe() {}
        unobserve() {}
      },
    );
    vi.resetModules();
    const { whenNear } = await import("@/components/studio-market/near");
    const drawn: string[] = [];
    const [below, shown, beside, far] = [phone(50, 180), phone(50, 40), phone(130, 50), phone(50, 5000)];
    const done = new Map([["below", below], ["shown", shown], ["beside", beside], ["far", far]].map(([name, el]) => [name as string, whenNear(el as Element, () => void drawn.push(name as string))]));
    // One watcher for them all: a screen above and below, and a row's width beside.
    expect(asked).toEqual([{ rootMargin: "100% 0%", scrollMargin: "0% 100%" }]);
    expect(drawn).toEqual([]);
    seen([[below, true], [shown, true], [beside, true], [far, false]]);
    expect(drawn).toEqual(["shown"]);
    // Scrolled past while the first is drawn: its turn doesn't come.
    seen([[below, false], [far, true]]);
    done.get("shown")!();
    expect(drawn).toEqual(["shown", "beside"]);
    // Taken off the page before it was drawn: the next one's turn.
    done.get("beside")!();
    expect(drawn).toEqual(["shown", "beside", "far"]);
    done.get("far")!();
    seen([[below, true]]);
    expect(drawn).toEqual(["shown", "beside", "far", "below"]);
    done.get("below")!();
    vi.unstubAllGlobals();
  });
});
