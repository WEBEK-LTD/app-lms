import { addCategoryAction, deleteCategoryAction, renameCategoryAction, reorderCategoriesAction } from "@/app/actions/catalog";
import { duplicateCategory } from "../../../catalog/category-names";
import { getStore } from "../../../data";
import { offeredMoreLangs } from "../../../i18n/offered";
import { MORE_LANGS } from "../../../i18n/more/languages";
import { fact, field, idOf, section } from "../build";
import type { Collection } from "../types";
import { actingApp, byId, isCatalog, isRestaurant, kindOf, languageName, pictureOf, productLine, productsOf } from "./shop-common";

/** 315 The shop's categories (a menu's sections, 26): in the app's order, each with its names and what is in it. */

const FIRST = ["ar", "tr", "fr"];

export const CATEGORIES: Collection[] = [
  {
    id: "categories",
    icon: "category",
    group: "content",
    permission: "catalog",
    has: isCatalog,
    label: (c) => c.t("shop.categories"),
    addLabel: (c) => c.t("shop.newCategory"),
    empty: (c) => c.t("shop.categoriesHint", kindOf(c)),
    list: async (c) => {
      const [all, products] = await Promise.all([c.store.listCatalogCategories(c.app.id), productsOf(c)]);
      const names = new Map(all.map((x) => [x.id, x.name]));
      return all.map((x) => {
        const inIt = products.filter((p) => p.categoryIds.includes(x.id));
        return {
          id: String(x.id),
          title: x.name,
          subtitle: x.parentId ? c.t("shopTypes.parentOf", { name: names.get(x.parentId) ?? "" }) : null,
          image: pictureOf(c, inIt.find((p) => p.imageAssetIds.length)),
          meta: [c.t("shop.count", { ...kindOf(c), count: inIt.length }), x.sample && c.t("samples.badge")],
          words: Object.values(x.names ?? {}),
        };
      });
    },
    detail: async (c, id) => {
      const all = await c.store.listCatalogCategories(c.app.id);
      const x = all.find((y) => y.id === idOf(id));
      if (!x) return null;
      const inIt = (await productsOf(c)).filter((p) => p.categoryIds.includes(x.id));
      return {
        title: x.name,
        subtitle: c.t("shop.count", { ...kindOf(c), count: inIt.length }),
        images: [pictureOf(c, inIt.find((p) => p.imageAssetIds.length))],
        sections: [
          {
            title: null,
            facts: [
              !isRestaurant(c.app) && fact(c.t("shopTypes.parent"), all.find((y) => y.id === x.parentId)?.name ?? c.t("shopTypes.parentNone")),
              ...Object.entries(x.names ?? {}).map(([lang, name]) => fact(languageName(c, lang), name)),
              duplicateCategory(all, x.name, x.id) && fact(c.t("common.name"), c.t("shop.categoryDuplicate")),
            ],
          },
          { title: c.t("phoneShop.subCategories"), lines: all.filter((y) => y.parentId === x.id).map((y) => ({ title: y.name })) },
          { title: c.t("shop.statItems", kindOf(c)), lines: inIt.map((p) => productLine(c, p, p.id)) },
        ],
        deleteText: c.t("manage.deleteCategoryConfirm", { name: x.name }),
      };
    },
    form: async (c, id) => {
      const [all, offered] = await Promise.all([c.store.listCatalogCategories(c.app.id), offeredMoreLangs(c.store, c.app.id)]);
      const x = id === null ? null : all.find((y) => y.id === idOf(id));
      if (x === undefined) return null;
      const langs = [...FIRST, ...MORE_LANGS.filter((l) => offered.includes(l) || x?.names?.[l])];
      // One level deep: one that has its own never goes inside another.
      const mains = isRestaurant(c.app) || (x && all.some((y) => y.parentId === x.id)) ? [] : all.filter((y) => !y.parentId && y.id !== x?.id);
      return {
        values: { name: x?.name ?? "", ...Object.fromEntries(langs.map((l) => [`name_${l}`, x?.names?.[l] ?? ""])), parentCategory: x?.parentId ? String(x.parentId) : "" },
        fields: [
          field.text("name", c.t("shop.categoryName"), { required: true, max: 80 }),
          ...(mains.length ? [field.select("parentCategory", c.t("shopTypes.parent"), [{ value: "", label: c.t("shopTypes.parentNone") }, ...byId(mains)], { hint: c.t("shopTypes.parentHint") })] : []),
          ...section(c.t("shopFeatures.langs"), langs.map((l) => field.text(`name_${l}`, `${c.t("common.name")} (${languageName(c, l)})`, { max: 80 }))),
        ],
      };
    },
    save: {
      action: async (data) => {
        if (!data.get("id")) return addCategoryAction({}, data);
        // The dashboard's list keeps the old name and warns beside it; here it is said.
        const all = await (await getStore()).listCatalogCategories(actingApp().id);
        const name = String(data.get("name") ?? "").trim();
        if (!name) return { errors: { name: "Enter a name." } };
        if (duplicateCategory(all, name, Number(data.get("id")))) return { errors: { name: "You already have a category with this name. Choose another, or use that one." } };
        await renameCategoryAction(data);
      },
      data: async (c, sent, id, data) => {
        const x = id ? (await c.store.listCatalogCategories(c.app.id)).find((y) => y.id === idOf(id)) : null;
        data.delete("parentCategory");
        data.set("parent", sent.values.parentCategory ?? (x?.parentId ? String(x.parentId) : ""));
        for (const [lang, name] of Object.entries(x?.names ?? {})) if (!data.has(`name_${lang}`)) data.set(`name_${lang}`, name);
      },
    },
    remove: { action: deleteCategoryAction },
    move: {
      action: async (data) => {
        const ids = (await (await getStore()).listCatalogCategories(actingApp().id)).map((x) => x.id);
        const at = ids.indexOf(Number(data.get("id")));
        const to = at + (data.get("step") === "up" ? -1 : 1);
        if (at < 0 || to < 0 || to >= ids.length) return;
        [ids[at], ids[to]] = [ids[to]!, ids[at]!];
        await reorderCategoriesAction(ids);
      },
    },
  },
];
