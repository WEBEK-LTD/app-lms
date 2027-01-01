import { addBoutiqueStaffAction, deleteBoutiqueAction, deleteBoutiqueStaffAction, saveBoutiqueAction, setBoutiqueStaffActiveAction } from "@/app/actions/boutiques";
import { BOUTIQUE_ROLES, boutiqueOrders, boutiqueStatement, getBoutique, listBoutiques, loadBoutiqueStatement, statementMonths } from "../../../catalog/boutiques";
import { priceInput } from "../../../catalog/money";
import { orderNumber } from "../../../catalog/settings";
import type { Restaurant } from "../../../data/types";
import { appPlan } from "../../../entitlements";
import { monthBounds } from "../../../market/panel-pages";
import { boutiquesOn } from "../../../market/plan";
import { clientContextOf } from "../run";
import { count, day, dayTime, fact, field, idOf, joined, options, pictures, saves, section } from "../build";
import type { Collection, Content } from "../types";
import { currencyOf, isShop, money, on, productLine, productsOf, state } from "./shop-common";
import { boutiqueStatementCsv, boutiqueStatementFilename, ownerStatementWords } from "../../../catalog/boutique-statement-csv";
import { csvFile, sheetFact } from "./papers";

/** 315 Boutiques (289): the shops selling in the store, their staff and what each is owed a month. */

const percentOf = (bp: number) => String(Math.round(bp) / 100);
const boutiqueIn = (c: Content, id: string | null) => getBoutique(c.store, c.app.id, idOf(id) ?? 0);
const share = (c: Content, b: Restaurant) => (b.commissionFixed ? c.t("boutiques.shareFixedLine", { percent: percentOf(b.commissionBp), fixed: money(c, b.commissionFixed)! }) : c.t("boutiques.shareLine", { percent: percentOf(b.commissionBp) }));
const stateOf = (c: Content, b: Restaurant) => (!b.active ? state(c.t("boutiques.hidden"), "neutral") : b.paused ? state(c.t("boutiques.paused"), "warn") : state(c.t("boutiques.open"), "good"));

const boutiques: Collection = {
  id: "boutiques",
  icon: "storefront",
  group: "content",
  permission: "catalog",
  has: isShop,
  // On a plan with marketplaces, or with some already.
  shown: async (c) => (await listBoutiques(c.store, c.app.id)).length > 0 || boutiquesOn(c.app, await appPlan(c.store, clientContextOf(c.owner, c.app).license, c.now)),
  label: (c) => c.t("boutiques.tab"),
  addLabel: (c) => c.t("boutiques.add"),
  empty: (c) => c.t("boutiques.noneText"),
  filters: (c) => [
    { value: "open", label: c.t("boutiques.open") },
    { value: "paused", label: c.t("boutiques.paused") },
    { value: "hidden", label: c.t("boutiques.hidden") },
  ],
  list: async (c) => {
    const [all, products, staff] = await Promise.all([listBoutiques(c.store, c.app.id), productsOf(c), c.store.listRestaurantStaff(c.app.id)]);
    return all.map((b) => ({
      id: String(b.id),
      title: b.name,
      subtitle: joined(c, [b.area, share(c, b)]),
      image: c.asset(b.logoAssetId),
      status: stateOf(c, b),
      meta: [c.t("boutiques.productCount", { count: products.filter((p) => p.vendorId === b.id).length }), c.t("boutiques.staffCount", { count: staff.filter((s) => s.restaurantId === b.id).length })],
      filters: [!b.active ? "hidden" : b.paused ? "paused" : "open"],
      words: [b.description, b.phone],
    }));
  },
  detail: async (c, id) => {
    const b = await boutiqueIn(c, id);
    if (!b) return null;
    const [products, staff] = await Promise.all([productsOf(c), c.store.listRestaurantStaff(c.app.id, b.id)]);
    const theirs = products.filter((p) => p.vendorId === b.id);
    return {
      title: b.name,
      subtitle: joined(c, [b.area, share(c, b)]),
      images: [c.asset(b.coverAssetId), c.asset(b.logoAssetId)],
      status: stateOf(c, b),
      sections: [
        { title: c.t("boutiques.description"), text: b.description },
        {
          title: null,
          facts: [
            fact(c.t("boutiques.phone"), b.phone, "phone"),
            fact(c.t("boutiques.area"), b.area),
            fact(c.t("boutiques.commission"), percentOf(b.commissionBp)),
            fact(c.t("boutiques.commissionFixed", { currency: currencyOf(c) }), money(c, b.commissionFixed || null)),
            fact(c.t("boutiques.position"), b.position),
            fact(c.t("boutiques.panelLink"), `${c.owner.deps.baseUrl}/partner/${encodeURIComponent(c.app.id)}?lang=${c.lang}`, "link"),
          ],
        },
        { title: c.t("boutiques.productCount", { count: theirs.length }), lines: theirs.map((p) => productLine(c, p, p.id)) },
      ],
      children: [
        { collection: "boutique-staff", label: c.t("boutiques.staffTitle"), count: staff.length },
        { collection: "boutique-statements", label: c.t("boutiques.statementTitle"), count: statementMonths(c.now).length },
      ],
      deleteText: `${c.t("boutiques.deleteConfirm", { name: b.name })} ${c.t("boutiques.deleteNote")}`,
    };
  },
  form: async (c, id) => {
    const b = id === null ? null : await boutiqueIn(c, id);
    if (id !== null && !b) return null;
    const currency = currencyOf(c);
    const one = (asset: string | null | undefined) => pictures(c, asset ? [asset] : []);
    return {
      values: {
        name: b?.name ?? "",
        area: b?.area ?? "",
        phone: b?.phone ?? "",
        description: b?.description ?? "",
        commission: b ? percentOf(b.commissionBp) : "",
        commissionFixed: priceInput(b?.commissionFixed || null, currency),
        active: on(b ? b.active : true),
        paused: on(b?.paused),
        position: b ? String(b.position) : "",
      },
      pictures: { logo: one(b?.logoAssetId), cover: one(b?.coverAssetId) },
      fields: [
        ...section(c.t("boutiques.formAbout"), [
          field.text("name", c.t("boutiques.name"), { required: true, max: 80 }),
          field.text("area", c.t("boutiques.area"), { max: 80, hint: c.t("boutiques.areaHint") }),
          field.phone("phone", c.t("boutiques.phone"), { hint: c.t("boutiques.phoneHint") }),
          field.long("description", c.t("boutiques.description"), { max: 500 }),
        ]),
        ...section(c.t("boutiques.formMoney"), [
          field.decimal("commission", c.t("boutiques.commission"), { unit: "%", hint: `${c.t("boutiques.commissionHint")} ${c.t("boutiques.formMoneyHint")}` }),
          field.money("commissionFixed", c.t("boutiques.commissionFixed", { currency }), { unit: currency, hint: c.t("boutiques.commissionFixedHint") }),
        ]),
        ...section(c.t("boutiques.formShow"), [
          field.switch("active", c.t("boutiques.active"), { hint: c.t("boutiques.activeHint") }),
          field.switch("paused", c.t("boutiques.pausedLabel"), { hint: c.t("boutiques.pausedHint") }),
          field.whole("position", c.t("boutiques.position"), { hint: c.t("boutiques.positionHint") }),
        ]),
        ...section(c.t("boutiques.formPictures"), [field.pictures("logo", c.t("boutiques.logo"), 1, { hint: c.t("boutiques.pictureHint") }), field.pictures("cover", c.t("boutiques.cover"), 1, { hint: c.t("boutiques.pictureHint") })]),
      ],
    };
  },
  save: {
    action: saves(saveBoutiqueAction),
    data: (_c, sent, id, data) => {
      if (id) data.set("boutique", id);
      for (const [name, remove] of [["logo", "removeLogo"], ["cover", "removeCover"]] as const) {
        const p = sent.pictures[name] ?? { kept: [], added: [] };
        if (p.added[0]) data.set(name, p.added[0]);
        else if (!p.kept.length) data.set(remove, "on");
      }
    },
  },
  remove: { action: deleteBoutiqueAction, data: (_c, id, data) => data.set("boutique", id) },
};

const roleOf = (c: Content, role: string | undefined) => c.t(role === "owner" ? "boutiques.role_owner" : role === "orders" ? "boutiques.role_orders" : "boutiques.role_manager");
const staffOf = async (c: Content) => ((await boutiqueIn(c, c.parent)) ? c.store.listRestaurantStaff(c.app.id, idOf(c.parent)!) : []);

const staff: Collection = {
  id: "boutique-staff",
  icon: "person",
  group: "content",
  permission: "catalog",
  parent: "boutiques",
  has: isShop,
  label: (c) => c.t("boutiques.staffTitle"),
  addLabel: (c) => c.t("phoneShop.addPerson"),
  empty: (c) => c.t("boutiques.noStaff"),
  list: async (c) => (await staffOf(c)).map((s) => ({ id: String(s.id), title: s.name, subtitle: s.email ?? s.phone, status: s.active ? state(c.t("common.on"), "good") : state(c.t("boutiques.staffOff"), "neutral"), meta: [roleOf(c, s.role)] })),
  detail: async (c, id) => {
    const s = (await staffOf(c)).find((x) => x.id === idOf(id));
    if (!s) return null;
    return {
      title: s.name,
      subtitle: roleOf(c, s.role),
      status: s.active ? state(c.t("common.on"), "good") : state(c.t("boutiques.staffOff"), "neutral"),
      sections: [{ title: null, facts: [fact(c.t("boutiques.staffEmail"), s.email, "email"), fact(c.t("common.phone"), s.phone, "phone"), fact(c.t("boutiques.staffRole"), roleOf(c, s.role)), fact(c.t("phoneShop.added"), day(c, s.createdAt))], text: c.t("boutiques.staffHint") }],
      actions: [s.active ? { id: "off", label: c.t("boutiques.turnOff") } : { id: "on", label: c.t("boutiques.turnOn"), tone: "primary" }],
      canEdit: false,
      deleteText: c.t("boutiques.removeStaffConfirm", { name: s.name }),
    };
  },
  // The dashboard adds and removes a person; it has no form to change one.
  form: async (c, id) =>
    id === null && (await boutiqueIn(c, c.parent))
      ? {
          values: { name: "", email: "", role: "owner" },
          fields: [field.text("name", c.t("boutiques.staffName"), { required: true, max: 80 }), field.email("email", c.t("boutiques.staffEmail"), { required: true, hint: c.t("boutiques.staffHint") }), field.select("role", c.t("boutiques.staffRole"), options(c, "boutiques.role_", BOUTIQUE_ROLES))],
        }
      : null,
  save: { action: saves(addBoutiqueStaffAction), data: (c, _sent, _id, data) => data.set("boutique", c.parent ?? "") },
  remove: { action: deleteBoutiqueStaffAction },
  acts: {
    on: { action: setBoutiqueStaffActiveAction, data: (_c, _id, _v, data) => data.set("active", "true") },
    off: { action: setBoutiqueStaffActiveAction, data: (_c, _id, _v, data) => data.set("active", "false") },
  },
};

const statements: Collection = {
  id: "boutique-statements",
  icon: "receipt_long",
  group: "content",
  permission: "catalog",
  parent: "boutiques",
  has: isShop,
  label: (c) => c.t("boutiques.statementTitle"),
  empty: (c) => c.t("boutiques.noOrders"),
  list: async (c) => {
    const b = await boutiqueIn(c, c.parent);
    if (!b) return [];
    const months = statementMonths(c.now);
    const orders = await boutiqueOrders(c.store, c.app.id, { vendorId: b.id, since: new Date(monthBounds(months.at(-1)!, c.now).from.getTime() - 90 * 86_400_000) });
    return months.map((month) => {
        const { from, to } = monthBounds(month, c.now);
        const s = boutiqueStatement(orders, b.id, from, to);
        return { id: month, title: month, subtitle: `${c.t("boutiques.net")}: ${money(c, s.netCents)}`, meta: [`${c.t("boutiques.orders")}: ${count(c, s.orders)}`, `${c.t("boutiques.sales")}: ${money(c, s.salesCents)}`] };
    });
  },
  detail: async (c, id) => {
    const b = await boutiqueIn(c, c.parent);
    if (!b || !statementMonths(c.now).includes(id)) return null;
    const { from, to } = monthBounds(id, c.now);
    const s = await loadBoutiqueStatement(c.store, c.app.id, b.id, from, to);
    return {
      title: `${b.name} · ${id}`,
      sections: [
        { title: null, text: c.t("boutiques.statementHint"), facts: [fact(c.t("boutiques.orders"), count(c, s.orders)), fact(c.t("boutiques.sales"), money(c, s.salesCents)), fact(c.t("boutiques.yourCommission"), money(c, s.commissionCents)), fact(c.t("boutiques.net"), money(c, s.netCents)), sheetFact(c, boutiqueStatementFilename(b, id))] },
        {
          title: c.t("boutiques.orders"),
          text: s.rows.length ? null : c.t("boutiques.noOrders"),
          lines: s.rows.map((r) => ({ title: c.t("boutiques.orderNumber", { number: orderNumber({ id: r.orderId }) }), detail: joined(c, [dayTime(c, r.paidAt), `${money(c, r.salesCents)} − ${money(c, r.commissionCents)}`]), amount: money(c, r.netCents) })),
        },
      ],
    };
  },
  files: {
    csv: async (c, id) => {
      const b = await boutiqueIn(c, c.parent);
      if (!b || !statementMonths(c.now).includes(id)) return null;
      const { from, to } = monthBounds(id, c.now);
      const statement = await loadBoutiqueStatement(c.store, c.app.id, b.id, from, to);
      return csvFile(boutiqueStatementFilename(b, id), boutiqueStatementCsv(statement, { store: c.app.appName ?? "", boutique: b.name, month: id, currency: currencyOf(c) }, ownerStatementWords(c.t)));
    },
  },
};

export const BOUTIQUES: Collection[] = [boutiques, staff, statements];
