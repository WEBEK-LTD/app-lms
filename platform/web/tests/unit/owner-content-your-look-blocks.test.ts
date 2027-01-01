import { phoneWith, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ENGINES } from "@/lib/app/kinds";
import type { App, AppType } from "@/lib/data/types";
import { BLOCK_DEFINITIONS } from "@/lib/pages/blocks";
import { loadLayout } from "@/lib/pages/layout";
import { blockTypesFor } from "@/lib/pages/sources";
import { BLOCK_TYPES, type BlockType, type LayoutBlock } from "@/lib/pages/types";
import { NOW } from "./helpers";

/** 326 Every block a regular app's page can have, with every setting it can have, from its form on the phone. */

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let phone: Phone;
let at: string;
const open = async (app: Partial<App> & Pick<App, "appType">) => {
  phone = await phoneWith({ appName: "Rose House", ...app });
  at = `apps/${phone.app.id}/content`;
  await loadLayout(world.store, phone.app, NOW);
};
beforeEach(() => {
  vi.stubEnv("APP_URL", "https://yallapp.test");
  return open({ appType: "store", connector: { kind: "catalog" } as never });
});

const home = async () => (await world.store.getAppLayout(phone.app.id))!.draft.pages[0]!;
const blockOf = async (id: string): Promise<LayoutBlock> => (await home()).blocks.find((b) => b.id === id)!;
/** What a new block of these can't start without. */
const FIRST: Partial<Record<BlockType, Record<string, string>>> = {
  video: { new_video: "https://videos.test/a.mp4" },
  contact: { new_phone: "+905320000000" },
  embed: { new_embed: "https://pages.test/" },
  map: { "new_map.lat": "30.0444", "new_map.lng": "31.2357" },
  social: { new_network: "x", new_profile: "https://x.com/rosehouse" },
};
const add = async (type: BlockType): Promise<string> => {
  const r = await phone.save("design-blocks", { type, ...FIRST[type] }, { parent: (await home()).slug });
  expect(r.status, `${type}: ${JSON.stringify(r.body)}`).toBe(201);
  return r.body.id;
};
const save = async (id: string, values: Record<string, unknown>, rows?: Record<string, unknown[]>) => {
  const r = await phone.save("design-blocks", values, { item: id, parent: (await home()).slug, ...(rows ? { rows } : {}) });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
  return blockOf(id);
};
const form = async (id: string): Promise<Json> => (await phone.call("GET", `${at}/design-blocks/form`, { query: { item: id, parent: (await home()).slug } })).body;

const PIC = "https://pictures.test/a.jpg";
const toUrl = (name: string) => ({ [`${name}_type`]: "url", [`${name}_url`]: "https://shop.test/", [`${name}_browser`]: "on" });
const URL_ACTION = { type: "url", url: "https://shop.test/", open_in: "browser" };
// The business is in Istanbul (its WhatsApp number): three hours ahead.
const show = { "show_from": "2030-01-01T10:00", "show_until": "2030-02-01T10:00", show_platforms: '["ios"]' };
const SHOW = { from: "2030-01-01T07:00:00Z", until: "2030-02-01T07:00:00Z", platforms: ["ios"] };

/** Each kind's own settings, all of them, and what is stored. */
const FULL: Record<BlockType, { values?: Record<string, unknown>; rows?: Record<string, unknown[]>; stored: Partial<LayoutBlock> }> = {
  banner: { values: { image_url: PIC, heading: "Spring", subheading: "New in", ...toUrl("action") }, stored: { image_url: PIC, heading: "Spring", subheading: "New in", action: URL_ACTION as never } },
  slider: {
    values: { auto_advance: "on", interval_ms: "8", aspect_ratio: "1.33", indicator: "count" },
    rows: { slides: [{ image_url: PIC, heading: "One", subheading: "Two", ...toUrl("action") }, { heading: "Only words" }] },
    stored: { auto_advance: true, interval_ms: 8000, aspect_ratio: 1.33, indicator: "count", slides: [{ image_url: PIC, heading: "One", subheading: "Two", action: URL_ACTION as never }, { image_url: null, heading: "Only words", subheading: null, action: null }] },
  },
  text: { values: { html: "<h2>Hi</h2><script>x</script>" }, stored: { html: expect.stringContaining("<h2>Hi</h2>") as never } },
  image: { values: { image_url: PIC, aspect_ratio: "1,5", ...toUrl("action") }, stored: { image_url: PIC, aspect_ratio: 1.5, action: URL_ACTION as never } },
  video: { values: { url: "https://videos.test/b.mp4", poster_url: PIC }, stored: { url: "https://videos.test/b.mp4", poster_url: PIC } },
  button: { values: { label: "Order", style: "text", icon: "sell", ...toUrl("action") }, stored: { label: "Order", style: "text", icon: "sell", action: URL_ACTION as never } },
  notice: { values: { tone: "warning", text: "Closed on Friday", label: "More", ...toUrl("action") }, stored: { tone: "warning", text: "Closed on Friday", label: "More", action: URL_ACTION as never } },
  items: {
    values: { source: "products", layout: "grid", category_products: "", sort_products: "price_asc", limit: "6", featured: "on", on_sale: "on", max_price: "100.5", ids_products: '["products:1"]', ...toUrl("see_all") },
    stored: { source: "products", layout: "grid", see_all: URL_ACTION as never, query: { category_id: null, featured: true, sort: "price_asc", limit: 6, ids: ["1"], on_sale: true, max_price: 100.5 } },
  },
  categories: { values: { source: "products", style: "tiles" }, stored: { source: "products", style: "tiles" } },
  search: { values: { source: "products", placeholder: "Find a flower" }, stored: { source: "products", placeholder: "Find a flower" } },
  continue_learning: { stored: {} },
  quick_links: { values: { style: "row" }, rows: { links: [{ label: "Call", icon: "call", icon_url: PIC, ...toUrl("action") }] }, stored: { style: "row", links: [{ label: "Call", icon: "call", icon_url: PIC, action: URL_ACTION as never }] } },
  team: { values: { layout: "list" }, rows: { people: [{ name: "Nur", role: "Florist", bio: "Ten years", photo_url: PIC, ...toUrl("action") }] }, stored: { layout: "list", people: [{ name: "Nur", role: "Florist", bio: "Ten years", photo_url: PIC, action: URL_ACTION as never }] } },
  stats: { rows: { stats: [{ value: "10", label: "Years" }, { value: "9", label: "Shops" }] }, stored: { stats: [{ value: "10", label: "Years" }, { value: "9", label: "Shops" }] } },
  testimonials: { rows: { quotes: [{ text: "Lovely", name: "Ada", role: "Client", photo_url: PIC, rating: "4" }] }, stored: { quotes: [{ text: "Lovely", name: "Ada", role: "Client", photo_url: PIC, rating: 4 }] } },
  faq: { rows: { questions: [{ question: "Open?", answer: "Daily" }] }, stored: { questions: [{ question: "Open?", answer: "Daily" }] } },
  countdown: { values: { heading: "Sale", subheading: "Soon", ends_at: "2030-05-01T12:30", ended_text: "Over", label: "See", ...toUrl("action") }, stored: { heading: "Sale", subheading: "Soon", ends_at: "2030-05-01T09:30:00Z", ended_text: "Over", label: "See", action: URL_ACTION as never } },
  contact: { values: { phone: "+905320000000", whatsapp: "+905320000001", email: "hello@shop.test", website: "https://shop.test/", address: "1 Flower St", "map.lat": "41.01", "map.lng": "28.97" }, stored: { phone: "+905320000000", whatsapp: "+905320000001", email: "hello@shop.test", website: "https://shop.test/", address: "1 Flower St", latitude: 41.01, longitude: 28.97 } },
  hours: { values: { closed_dates: "2030-12-31، 2030-01-01", note: "Ring the bell" }, rows: { hours: [{ day: "tue", opens: "10:00", closes: "19:00" }, { day: "mon", opens: "09:00", closes: "18:00" }] }, stored: { closed_dates: ["2030-01-01", "2030-12-31"], note: "Ring the bell", hours: [{ day: "mon", opens: "09:00", closes: "18:00" }, { day: "tue", opens: "10:00", closes: "19:00" }] } },
  social: { rows: { profiles: [{ network: "instagram", url: "https://instagram.com/rosehouse" }] }, stored: { profiles: [{ network: "instagram", url: "https://instagram.com/rosehouse" }] } },
  embed: { values: { url: "https://pages.test/b", height: "600" }, stored: { url: "https://pages.test/b", height: 600 } },
  spacer: { values: { size: "large" }, stored: { size: "large" } },
  cards: { values: { columns: "3" }, rows: { cards: [{ title: "One", text: "Words", image_url: PIC, ...toUrl("action") }] }, stored: { columns: 3, cards: [{ title: "One", text: "Words", image_url: PIC, action: URL_ACTION as never }] } },
  gallery: { values: { columns: "2" }, rows: { images: [{ image_url: PIC, caption: "Tulips" }] }, stored: { columns: 2, images: [{ image_url: PIC, caption: "Tulips" }] } },
  map: { values: { name: "Shop", address: "1 Flower St", "map.lat": "41.01", "map.lng": "28.97", label: "Go" }, stored: { name: "Shop", address: "1 Flower St", latitude: 41.01, longitude: 28.97, label: "Go" } },
  divider: { values: { style: "dots" }, stored: { style: "dots" } },
  form: {
    values: { send_to: "chat", submit_label: "Ask", success_text: "Thanks" },
    rows: { fields: [{ id: "0", label: "Your name", kind: "text", required: "on" }, { label: "Size", kind: "choice", options: "Small\nLarge\n" }] },
    stored: { send_to: "chat", submit_label: "Ask", success_text: "Thanks", fields: [{ id: "name", label: "Your name", kind: "text", required: true, options: null }, { id: expect.stringMatching(/^field-/) as never, label: "Size", kind: "choice", required: false, options: ["Small", "Large"] }] },
  },
};
const APP: Partial<Record<BlockType, Partial<App> & Pick<App, "appType">>> = { continue_learning: { appType: "lms", connector: { kind: "courses" } as never } };

describe("326 the blocks' forms", () => {
  it.each(BLOCK_TYPES.map((type) => [type]))("%s: added, and every setting of it saved", async (type) => {
    if (APP[type]) await open(APP[type]);
    if (type === "items") await phone.save("products", { name: "Red roses", price: "450" });
    const id = await add(type);
    const { values, rows, stored } = FULL[type];
    const common = { ...(type === "spacer" ? {} : { title: "Above" }), visibility: "signed_in", look_background: "tint", look_spacing: "large", look_align: "center", look_text_size: "small", look_corners: "round", ...(["banner", "image", "slider"].includes(type) ? { look_image_fit: "contain" } : {}), ...show };
    const block = await save(id, { ...values, ...common }, rows);
    expect(block).toMatchObject({ type, ...stored, visibility: "signed_in", look: { background: "tint", spacing: "large", align: "center", text_size: "small", corners: "round" }, show: SHOW });
    if (type !== "spacer") expect(block.title).toBe("Above");

    // Its form shows what was saved: sent back as it is, nothing changes.
    const again = await form(id);
    expect(await save(id, {}, again.rows)).toEqual(block);
    // And back to the usual look, always shown.
    const plain = await save(id, { visibility: "everyone", look_background: "none", look_spacing: "medium", look_align: "start", look_text_size: "medium", look_corners: "app", ...(["banner", "image", "slider"].includes(type) ? { look_image_fit: "cover" } : {}), "show_from": "", "show_until": "", show_platforms: '["android","ios"]' }, again.rows);
    expect([plain.look, plain.show]).toEqual([undefined, undefined]);
    // Every text a block of this kind has is in its form.
    const names = again.fields.map((f: Json) => f.name);
    for (const text of Object.keys(BLOCK_DEFINITIONS[type].texts)) if (!(type === "spacer" && text === "title")) expect(names, `${type} ${text}`).toContain(text);
    for (const list of Object.keys(BLOCK_DEFINITIONS[type].lists ?? {})) expect(names, `${type} ${list}`).toContain(list);
  });

  it("has every field the draft keeps for a block", async () => {
    // What is stored for the full block of each kind above, beside its place in the page.
    const kept: Record<string, string[]> = { query: ["source", "limit"], action: ["action_type"], see_all: ["see_all_type"], latitude: ["map"], longitude: ["map"], look: ["look_background"], show: ["show_from"], id: [], type: [], translations: [] };
    for (const type of BLOCK_TYPES) {
      if (APP[type]) await open(APP[type]);
      else if (phone.app.appType !== "store") await open({ appType: "store", connector: { kind: "catalog" } as never });
      const id = await add(type);
      const names = (await form(id)).fields.map((f: Json) => f.name);
      for (const key of Object.keys({ ...(await blockOf(id)), ...FULL[type].stored })) for (const name of kept[key] ?? [key]) if (!(type === "spacer" && name === "title")) expect(names, `${type}.${key}`).toContain(name);
    }
  }, 30_000);

  it("adds every block each kind of app has", async () => {
    const own: Partial<Record<AppType, string>> = {};
    for (const [type, engine] of Object.entries(ENGINES)) own[type as AppType] = engine.ownContent.kind;
    for (const type of ["lms", "booking", "news", "events", "real_estate", "donations"] as AppType[]) {
      await open({ appType: type, connector: { kind: own[type] } as never });
      for (const block of blockTypesFor(phone.app)) await add(block);
      const list = await phone.call("GET", `${at}/design-blocks`, { query: { parent: (await home()).slug } });
      expect(list.status).toBe(200);
    }
  }, 30_000);

  it("keeps what only Studio sets for a tap, and drops it with another target", async () => {
    const id = await add("button");
    const record = (await world.store.getAppLayout(phone.app.id))!;
    const draft = structuredClone(record.draft);
    draft.pages[0]!.blocks.find((b) => b.id === id)!.action = { type: "screen", screen: "search", category_id: "7" };
    await world.store.saveAppLayout({ ...record, draft });
    expect((await save(id, { label: "Roses" })).action).toEqual({ type: "screen", screen: "search", category_id: "7" });
    expect((await save(id, { action_screen: "cart" })).action).toEqual({ type: "screen", screen: "cart" });
  });
});
