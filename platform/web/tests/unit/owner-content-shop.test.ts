import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { COLLECTIONS } from "@/lib/owner/content/collections";

/** 315 A shop's products, categories and what is done to many, and a restaurant's menu, in Yallapp Business. */

const KEY = /^[a-z][A-Za-z]*\.[a-zA-Z_]+$/;
let phone: Phone;
let at: string;
const shop = async (language: "en" | "ar" | "tr" = "en", app: object = {}) => {
  phone = await phoneWith({ appType: "store", connector: { kind: "catalog" }, ...app }, language);
  at = `apps/${phone.app.id}/content`;
};
const restaurant = (language: "en" | "ar" | "tr" = "en") => shop(language, { vertical: "restaurant" });
beforeEach(() => shop());

const add = async (values: Record<string, unknown>, options = {}) => {
  const made = await phone.save("products", values, options);
  expect(made.body).toMatchObject({ id: expect.any(String) });
  return made.body.id as string;
};
const product = async (id: string) => (await world.store.getCatalogProduct(phone.app.id, Number(id)))!;
const item = async (collection: string, id: string, query = {}) => (await phone.call("GET", `${at}/${collection}/items/${id}`, { query })).body;
/** A page of settings, saved with these changed. */
const settle = async (collection: string, values: Record<string, unknown>) => {
  const form = (await phone.call("GET", `${at}/${collection}/form`)).body;
  return phone.call("PUT", `${at}/${collection}`, { body: { values: { ...form.values, ...values }, rows: form.rows } });
};
const act = (collection: string, id: string, action: string, values = {}, parent?: string) => phone.call("POST", `${at}/${collection}/items/${id}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) }, query: parent ? { parent } : {} });
const rows = async (collection: string, query = {}) => (await phone.call("GET", `${at}/${collection}`, { query })).body.items as { id: string; title: string; subtitle: string; meta: string[]; status: { label: string } | null }[];

describe("315 the shop's menu on the phone", () => {
  it("lists what a shop has, and what a restaurant has in its own words", async () => {
    const menu = (await phone.call("GET", at)).body.items as { id: string; label: string }[];
    const ids = menu.map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["products", "categories", "coupons", "offers", "flash-sales", "group-deals", "spin-wheel", "lives", "card-messages", "custom-orders", "product-reviews", "stock-waiting", "wishlist", "shop-settings", "customer-currencies", "checkout", "delivery-times", "delivery-areas", "gifts", "app-titles", "bouquet", "size-chart", "electronics", "card-gateway", "ways-to-pay"]));
    for (const id of ["restaurant-hours", "gift-addons", "app-deliveries", "trade-ins"]) expect(ids).not.toContain(id);
    expect(menu.find((i) => i.id === "products")!.label).toBe("Products");
    await restaurant();
    const dishes = (await phone.call("GET", at)).body.items as { id: string; label: string }[];
    expect(dishes.find((i) => i.id === "products")!.label).toBe("Menu");
    expect(dishes.map((i) => i.id)).toContain("restaurant-hours");
    for (const id of ["offers", "group-deals", "custom-orders", "boutiques"]) expect(dishes.map((i) => i.id)).not.toContain(id);
    expect((await phone.call("GET", `${at}/products/form`)).body.title).toBe("Add dish");
  });

  it("says every list and every form in Arabic and Turkish, with no key and no English left", async () => {
    for (const language of ["ar", "tr"] as const) {
      for (const open of [shop, restaurant]) {
        await open(language);
        await world.store.createCatalogCategory({ appId: phone.app.id, name: "ورد", now: new Date(), names: null, parentId: null });
        const menu = (await phone.call("GET", at)).body.items as { id: string; label: string; single: boolean; can_add: boolean }[];
        for (const i of menu) {
          expect(i.label, i.id).not.toMatch(KEY);
          if (language === "ar") expect(i.label, i.id).toMatch(/[\u0600-\u06ff]/);
          const list = i.single ? null : await phone.call("GET", `${at}/${i.id}`);
          if (list) {
            expect(list.status, i.id).toBe(200);
            expect(textsOf(list.body).filter((x) => KEY.test(x)), i.id).toEqual([]);
          }
          const first = list?.body.items[0]?.id;
          const detail = first ? await phone.call("GET", `${at}/${i.id}/items/${first}`) : null;
          if (detail) {
            expect(detail.status, i.id).toBe(200);
            expect(textsOf(detail.body).filter((x) => KEY.test(x)), i.id).toEqual([]);
          }
          if (!i.single && !i.can_add) continue;
          const form = await phone.call("GET", `${at}/${i.id}/form`);
          expect(form.status, i.id).toBe(200);
          expect(textsOf(form.body).filter((x) => KEY.test(x)), i.id).toEqual([]);
          if (language === "ar") for (const f of form.body.fields as { name: string; label: string; section: string | null; hint: string | null }[]) for (const text of [f.label, f.section, f.hint]) if (text) expect(text, `${i.id}.${f.name}`).toMatch(/[\u0600-\u06ff]/);
        }
      }
    }
  });
});

describe("315 products from the phone", () => {
  it("adds one with all it can have, shows it in full, changes and deletes it", async () => {
    const category = await world.store.createCatalogCategory({ appId: phone.app.id, name: "Bouquets", now: new Date(), names: null, parentId: null });
    const other = await add({ name: "Vase", price: "90" });
    const [a, b] = [await phone.picture(), await phone.picture()];
    const id = await add(
      { name: "Red roses", description: "Twelve stems", price: "450", salePrice: "400", stock: "12", sku: "RR-1", brand: "Rosé", weight: "1.5", width: "30", height: "60", makeMin: "2", makeMax: "4", specs: "Stems: 12", featured: true, [`categoryIds_${category.id}`]: true, detailFacts: "Colour: Red", detailInfo_care: "Cut the stems", detailBadge_handmade: true, detailExpiry: "2027-06", detailAgeMin: "36", detailSwatches: "Red: #AA0000", name_ar: "ورد أحمر", description_tr: "On iki dal", addon: true, addonFor: "products", [`addonProductIds_${other}`]: true, variantsMissing: true },
      { pictures: { images: { added: [a, b] } }, rows: { variants: [{ name: "Size", values: "S, M" }, { name: "Colour", values: "Red" }] } },
    );
    expect(await product(id)).toMatchObject({
      name: "Red roses", priceCents: 45_000, salePriceCents: 40_000, stock: 12, sku: "RR-1", brand: "Rosé", weightGrams: 1500, dimensions: { width: 30, depth: null, height: 60 }, makeDays: { min: 2, max: 4 }, specs: [{ label: "Stems", value: "12" }], featured: true, active: true, digital: false,
      categoryIds: [category.id], addon: true, addonFor: { offerWith: "products", productIds: [Number(other)] }, translations: { ar: { name: "ورد أحمر" }, tr: { description: "On iki dal" } },
      details: { facts: [{ name: "Colour", value: "Red" }], info: [{ kind: "care", text: "Cut the stems" }], badges: ["handmade"], expiry: "2027-06", ageMonths: { min: 36, max: null }, swatches: { Red: "#AA0000" } },
    });
    const saved = await product(id);
    expect(saved.variants!.items.map((v) => v.values)).toEqual([["S", "Red"], ["M", "Red"]]);
    expect(saved.imageAssetIds).toHaveLength(2);

    const page = await item("products", id);
    expect(page).toMatchObject({ title: "Red roses", link: `https://yallapp.test/shop/${phone.app.id}/${id}`, status: { label: "Shown" }, can_edit: true, can_delete: true });
    expect(page.image_urls).toHaveLength(2);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["Bouquets", "Rosé", "RR-1", "Twelve stems", "Stems", "S, Red", "Cut the stems", "Handmade", "2027-06", "#AA0000", "ورد أحمر", "On iki dal", "Vase", "1.5"]));

    // The photos' order, one of them gone, and what isn't touched stays.
    const [first, second] = saved.imageAssetIds;
    expect((await phone.save("products", { stock: "" }, { item: id, pictures: { images: { kept: [second!, first!] } } })).status).toBe(200);
    expect((await product(id)).imageAssetIds).toEqual([second, first]);
    expect((await phone.save("products", { name: "Roses", active: "" }, { item: id, pictures: { images: { kept: [first!] } } })).status).toBe(200);
    const { createdAt: _c, updatedAt: _u, ...rest } = await product(id);
    const { createdAt: _c2, updatedAt: _u2, ...was } = saved;
    void [_c, _u, _c2, _u2];
    expect(rest).toEqual({ ...was, name: "Roses", active: false, stock: null, imageAssetIds: [first] });
    expect((await item("products", id)).link).toBeNull();

    expect((await phone.call("DELETE", `${at}/products/items/${id}`)).status).toBe(204);
    expect((await phone.call("GET", `${at}/products/items/${id}`)).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/products/items/${id}`)).status).toBe(404);
  });

  it("says the dashboard's own message by the field that is wrong", async () => {
    const refused = await phone.save("products", { name: "", price: "a lot", salePrice: "9", stock: "x", addon: true, addonFor: "products" });
    expect(refused.status).toBe(400);
    expect(refused.body.errors).toMatchObject({ name: "Enter the product name.", stock: "Enter a whole number, or leave it empty.", addonFor: "Choose the products it goes with, or offer it with every product." });
    expect(await world.store.listCatalogProducts(phone.app.id)).toEqual([]);
  });

  it("gives each combination its price and stock, adds and removes them", async () => {
    const id = await add({ name: "Shirt", price: "100", name_ar: "قميص" }, { rows: { variants: [{ name: "Size", values: "S, M" }] } });
    const query = { parent: id };
    const [s, m] = await rows("product-variants", query);
    expect([s!.title, m!.title]).toEqual(["S", "M"]);
    expect((await phone.save("product-variants", { price: "120", sale: "110.50", stock: "3", sku: "S-1" }, { item: s!.id, parent: id })).status).toBe(200);
    expect((await product(id)).variants!.items[0]).toEqual({ id: Number(s!.id), values: ["S"], priceCents: 12_000, salePriceCents: 11_050, stock: 3, sku: "S-1", active: true });
    expect((await item("product-variants", s!.id, query)).sections[0].facts).toEqual(expect.arrayContaining([expect.objectContaining({ label: "SKU", value: "S-1" })]));
    expect((await phone.save("product-variants", { price: "lots" }, { item: s!.id, parent: id })).body.errors.variants).toMatch(/^Enter each combination's price/);
    // Every combination is there: none to add until the product has another size.
    expect((await phone.save("product-variants", {}, { parent: id })).body.errors.variants).toMatch(/^Every combination is here already/);
    expect((await phone.save("products", { variantsMissing: "" }, { item: id, rows: { variants: [{ name: "Size", values: "S, M, L" }] } })).status).toBe(200);
    expect((await product(id)).variants!.items).toHaveLength(2);
    const large = await phone.save("product-variants", { stock: "9" }, { parent: id });
    expect(large.status).toBe(201);
    expect((await product(id)).variants!.items.at(-1)).toMatchObject({ id: Number(large.body.id), values: ["L"], stock: 9 });
    for (const v of await rows("product-variants", query)) expect((await phone.call("DELETE", `${at}/product-variants/items/${v.id}`, { query })).status).toBe(204);
    expect(await product(id)).toMatchObject({ variants: null, name: "Shirt", translations: { ar: { name: "قميص" } } });
  });

  it("keeps a dish's options as entries of their own, and all the dish has", async () => {
    await restaurant();
    const id = await add({ name: "Burger", price: "200", brand: "House" });
    await world.store.updateCatalogProduct(phone.app.id, Number(id), { specs: [{ key: null, label: "Spice", value: "Mild" }] as never, digital: true, dimensions: { width: 5, depth: null, height: null } }, new Date());
    const made = await phone.save("product-options", { name: "Size", min: "1", max: "1" }, { parent: id, rows: { optionGroups: [{ name: "Regular", price: "", weight: "" }, { name: "Large", price: "35", weight: "0.2" }] } });
    expect(made.status).toBe(201);
    const [group] = (await product(id)).optionGroups!;
    expect(group).toMatchObject({ id: made.body.id, name: "Size", min: 1, max: 1, options: [{ name: "Regular", priceDeltaCents: 0 }, { name: "Large", priceDeltaCents: 3_500, weightGrams: 200 }] });
    const page = await item("products", id);
    expect(page.children).toEqual([{ collection: "product-options", label: "Options", count: 1, icon: expect.any(String) }]);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["Large", "Mild"]));

    // The options' own IDs stay, so carts still match.
    const form = (await phone.call("GET", `${at}/product-options/form`, { query: { parent: id, item: group!.id } })).body;
    await phone.save("product-options", { name: "How big" }, { item: group!.id, parent: id, rows: { optionGroups: [...form.rows.optionGroups, { name: "Giant", price: "60" }] } });
    const after = (await product(id)).optionGroups![0]!;
    expect(after.name).toBe("How big");
    expect(after.options.slice(0, 2)).toEqual(group!.options);
    expect(after.options).toHaveLength(3);
    expect((await phone.save("product-options", { max: "9" }, { item: group!.id, parent: id })).body.message).toBe('How big: "at most" can be 1 to 3.');
    // Changing the dish leaves its options and what its form hasn't.
    expect((await phone.save("products", { price: "210" }, { item: id })).status).toBe(200);
    expect(await product(id)).toMatchObject({ priceCents: 21_000, digital: true, dimensions: { width: 5 }, brand: "House", optionGroups: [{ name: "How big" }], specs: [{ label: "Spice" }] });
    expect((await phone.call("DELETE", `${at}/product-options/items/${group!.id}`, { query: { parent: id } })).status).toBe(204);
    expect((await product(id)).optionGroups).toBeNull();
  });

  it("finds and filters them, and has every button of the list", async () => {
    const sale = await add({ name: "Tulips", price: "100", salePrice: "80" });
    await add({ name: "Vase", price: "50", stock: "0", active: "" });
    expect((await rows("products", { q: "tul" })).map((r) => r.title)).toEqual(["Tulips"]);
    expect((await rows("products", { filter: "sale" })).map((r) => r.title)).toEqual(["Tulips"]);
    expect((await rows("products", { filter: "hidden" })).map((r) => r.title)).toEqual(["Vase"]);
    expect((await rows("products", { filter: "out" })).map((r) => r.title)).toEqual(["Vase"]);
    expect((await act("products", sale, "hide")).body).toMatchObject({ message: "Hidden from the app: 1.", item: { status: { label: "Hidden" } } });
    expect((await act("products", sale, "show")).body.item.status.label).toBe("Shown");
    expect((await act("products", sale, "feature")).body.item.actions.map((x: { id: string }) => x.id)).toContain("unfeature");
    await act("products", sale, "price", { value: "10" });
    expect(await product(sale)).toMatchObject({ featured: true, active: true, priceCents: 11_000, salePriceCents: 8_800 });
    expect((await act("products", sale, "price", { value: "x" })).body.errors.value).toBe("Enter a percent from -90 to 500, like 10 or -15.");
  });

  it("changes many at once", async () => {
    const category = await world.store.createCatalogCategory({ appId: phone.app.id, name: "Gifts", now: new Date(), names: null, parentId: null });
    const [a, b, c] = [await add({ name: "A", price: "10" }), await add({ name: "B", price: "10" }), await add({ name: "C", price: "10" })];
    const many = (values: object) => settle("products-many", { [`ids_${a}`]: true, [`ids_${b}`]: true, ...values });
    expect((await many({ op: "category", category: String(category.id) })).body.message).toBe("Category set: 2.");
    expect([(await product(a)).categoryIds, (await product(c)).categoryIds]).toEqual([[category.id], []]);
    await many({ op: "price", value: "50" });
    expect((await product(b)).priceCents).toBe(1500);
    await many({ op: "delete" });
    expect((await world.store.listCatalogProducts(phone.app.id)).map((p) => p.name)).toEqual(["C"]);
    expect((await settle("products-many", { op: "hide" })).body.message).toBe("Choose at least one product.");
  });

  it("imports a table pasted on the phone, after checking it", async () => {
    const table = "name,price,category\nLily,75,Flowers\nBad,,Flowers";
    const check = async (values: Record<string, string>) => phone.call("POST", `${at}/products-import/actions/check`, { body: { values } });
    const checked = (await check({ link: "", table })).body.shows;
    expect(checked[0].text).toBe("Rows that can be imported: 1 of 2.");
    expect(checked.find((x: { title: string }) => x.title === "Columns found").table.rows.map((r: { cells: string[] }) => r.cells[1])).toEqual(["name", "price", "category"]);
    expect(checked.find((x: { title: string }) => x.title === "The first rows").table.rows[0].cells).toEqual(["Lily", "75", "Flowers", "No"]);
    expect(checked.find((x: { title: string }) => x.title === "Rows that will be left out").lines[0].title).toBe("Row 3 · Bad");
    expect(await world.store.listCatalogProducts(phone.app.id)).toEqual([]);
    expect((await settle("products-import", { table })).body.message).toMatch(/^Imported: 1 added, 0 updated\./);
    expect(await world.store.listCatalogProducts(phone.app.id)).toMatchObject([{ name: "Lily", priceCents: 7_500 }]);
    expect((await settle("products-import", {})).body.message).toBe("Choose a file, or enter a link.");
    // The same from a file of the phone.
    const file = (await phone.call("POST", `apps/${phone.app.id}/content-files`, { body: { name: "flowers.csv", content: Buffer.from("name,price\nRose,20").toString("base64") } })).body.id;
    expect((await settle("products-import", { file })).body.message).toMatch(/^Imported: 1 added/);
  });
});

describe("315 categories from the phone", () => {
  it("adds, names in other languages, nests, orders and deletes them", async () => {
    const main = (await phone.save("categories", { name: "Women", name_ar: "نساء" })).body.id;
    const sub = (await phone.save("categories", { name: "Dresses", parentCategory: main })).body.id;
    const list = () => world.store.listCatalogCategories(phone.app.id);
    expect(await list()).toMatchObject([{ name: "Women", names: { ar: "نساء" } }, { name: "Dresses", parentId: Number(main) }]);
    await add({ name: "Red dress", price: "10", [`categoryIds_${sub}`]: true });
    const page = await item("categories", main);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["نساء", "Dresses"]));
    expect(textsOf(await item("categories", sub))).toEqual(expect.arrayContaining(["Red dress", "Women", "1 product"]));
    expect((await phone.save("categories", { name: "dresses" }, { item: main })).body.errors.name).toMatch(/^You already have a category/);
    expect((await phone.save("categories", { name: "" })).body.errors.name).toBe("Enter a name.");
    // One with categories inside stays a main one: its form has no "Inside".
    expect((await phone.save("categories", { name: "Ladies", name_tr: "Kadın" }, { item: main })).status).toBe(200);
    await phone.save("categories", { name: "Gowns" }, { item: sub });
    expect(await list()).toMatchObject([{ name: "Ladies", names: { ar: "نساء", tr: "Kadın" }, parentId: null }, { name: "Gowns", parentId: Number(main) }]);
    expect((await phone.call("POST", `${at}/categories/items/${sub}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await list()).map((c) => c.name)).toEqual(["Gowns", "Ladies"]);
    expect((await phone.call("DELETE", `${at}/categories/items/${sub}`)).status).toBe(204);
    expect((await list()).map((c) => c.name)).toEqual(["Ladies"]);
  });
});

describe("315 the shop's entries are its own", () => {
  it("answers no other app's, and gives each collection a name of its own", async () => {
    const other = "00000000-0000-4000-8000-000000000009";
    const p = await world.store.createCatalogProduct({ appId: other, name: "Theirs", description: "", priceCents: 100, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, digital: false, featured: false, active: true, sku: null }, new Date());
    expect((await phone.call("GET", `${at}/products/items/${p.id}`)).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/products/items/${p.id}`)).status).toBe(404);
    expect((await phone.save("products", {}, { item: String(p.id) })).status).toBe(404);
    expect((await phone.call("GET", `${at}/product-variants/form`, { query: { parent: String(p.id) } })).status).toBe(404);
    expect(await world.store.getCatalogProduct(other, p.id)).not.toBeNull();
    const ids = COLLECTIONS.filter((c) => (c.has?.(phone.app) ?? true)).map((c) => c.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
});
