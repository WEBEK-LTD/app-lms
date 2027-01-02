import { bigint, boolean, customType, datetime, double, index, int, mysqlTable, primaryKey, text, tinyint, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import type { HsComplaintStatus, HsMoneyKind, HsOfferStatus, HsOrderData, HsOrderStatus, HsPayment, HsPicture, HsProData, HsProStatus, HsServiceData, HsSettings } from "../home-services/types";
import { apps, hostedUsers } from "./schema";

/**
 * 331 Home services: the company's services and professionals, what customers
 * ask for, the prices offered for it, what they wrote to each other,
 * complaints and the money. The columns are what is looked up or changed on a
 * condition; the rest of a row is in `data`. Times are UTC with milliseconds.
 */

const jsonText = <T>(name: string) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "longtext",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => JSON.parse(value) as T,
  })(name);

const time = (name: string) => datetime(name, { mode: "date", fsp: 3 });
const autoId = () => bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey();
const ref = (name: string) => bigint(name, { mode: "number", unsigned: true });
const cents = (name: string) => bigint(name, { mode: "number" });
const appId = () =>
  varchar("app_id", { length: 36 })
    .notNull()
    .references(() => apps.id, { onDelete: "cascade" });

export const hsSettings = mysqlTable("hs_settings", {
  appId: varchar("app_id", { length: 36 })
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<HsSettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const hsServices = mysqlTable(
  "hs_services",
  {
    id: autoId(),
    appId: appId(),
    active: boolean("active").notNull(),
    position: int("position").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<HsServiceData>("data").notNull(),
  },
  (t) => [index("hs_services_app_idx").on(t.appId, t.position)],
);

export const hsPros = mysqlTable(
  "hs_pros",
  {
    id: autoId(),
    appId: appId(),
    userId: ref("user_id").references(() => hostedUsers.id, { onDelete: "set null" }),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    status: varchar("status", { length: 12 }).notNull().$type<HsProStatus>(),
    online: boolean("online").notNull(),
    lat: double("lat").notNull(),
    lng: double("lng").notNull(),
    radiusKm: double("radius_km").notNull(),
    liveLat: double("live_lat"),
    liveLng: double("live_lng"),
    liveAt: time("live_at"),
    starsSum: int("stars_sum").notNull().default(0),
    starsCount: int("stars_count").notNull().default(0),
    jobs: int("jobs").notNull().default(0),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<HsProData>("data").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [uniqueIndex("hs_pros_phone_unique").on(t.appId, t.phone), index("hs_pros_status_idx").on(t.appId, t.status, t.online), index("hs_pros_user_idx").on(t.appId, t.userId)],
);

export const hsProServices = mysqlTable(
  "hs_pro_services",
  {
    proId: ref("pro_id")
      .notNull()
      .references(() => hsPros.id, { onDelete: "cascade" }),
    serviceId: ref("service_id")
      .notNull()
      .references(() => hsServices.id, { onDelete: "cascade" }),
    appId: appId(),
  },
  (t) => [primaryKey({ columns: [t.proId, t.serviceId] }), index("hs_pro_services_app_idx").on(t.appId)],
);

export const hsOrders = mysqlTable(
  "hs_orders",
  {
    id: autoId(),
    appId: appId(),
    userId: ref("user_id").references(() => hostedUsers.id, { onDelete: "set null" }),
    serviceId: ref("service_id")
      .notNull()
      // Only with the whole app: the store keeps a service or a professional an order names.
      .references(() => hsServices.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 12 }).notNull().$type<HsOrderStatus>(),
    proId: ref("pro_id").references(() => hsPros.id, { onDelete: "cascade" }),
    at: time("at"),
    lat: double("lat").notNull(),
    lng: double("lng").notNull(),
    expiresAt: time("expires_at").notNull(),
    cents: cents("cents"),
    payment: varchar("payment", { length: 8 }).notNull().$type<HsPayment>(),
    paidAt: time("paid_at"),
    doneAt: time("done_at"),
    warrantyUntil: time("warranty_until"),
    warrantyOf: ref("warranty_of"),
    stars: tinyint("stars"),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<HsOrderData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("hs_orders_user_idx").on(t.appId, t.userId, t.id),
    index("hs_orders_pro_idx").on(t.appId, t.proId, t.id),
    index("hs_orders_status_idx").on(t.appId, t.status, t.id),
    index("hs_orders_expires_idx").on(t.status, t.expiresAt),
  ],
);

export const hsOffers = mysqlTable(
  "hs_offers",
  {
    id: autoId(),
    appId: appId(),
    orderId: ref("order_id")
      .notNull()
      .references(() => hsOrders.id, { onDelete: "cascade" }),
    proId: ref("pro_id")
      .notNull()
      .references(() => hsPros.id, { onDelete: "cascade" }),
    cents: cents("cents").notNull(),
    minutes: int("minutes").notNull(),
    warrantyDays: int("warranty_days").notNull(),
    note: varchar("note", { length: 500 }),
    status: varchar("status", { length: 12 }).notNull().$type<HsOfferStatus>(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("hs_offers_pro_unique").on(t.orderId, t.proId), index("hs_offers_app_idx").on(t.appId, t.orderId)],
);

export const hsMessages = mysqlTable(
  "hs_messages",
  {
    id: autoId(),
    appId: appId(),
    orderId: ref("order_id")
      .notNull()
      .references(() => hsOrders.id, { onDelete: "cascade" }),
    from: varchar("sender", { length: 8 }).notNull().$type<"customer" | "pro">(),
    text: text("text").notNull(),
    at: time("at").notNull(),
  },
  (t) => [index("hs_messages_order_idx").on(t.appId, t.orderId, t.id)],
);

export const hsComplaints = mysqlTable(
  "hs_complaints",
  {
    id: autoId(),
    appId: appId(),
    orderId: ref("order_id")
      .notNull()
      .references(() => hsOrders.id, { onDelete: "cascade" }),
    userId: ref("user_id").references(() => hostedUsers.id, { onDelete: "set null" }),
    text: text("text").notNull(),
    photos: jsonText<HsPicture[]>("photos").notNull(),
    status: varchar("status", { length: 12 }).notNull().$type<HsComplaintStatus>(),
    reply: text("reply"),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("hs_complaints_status_idx").on(t.appId, t.status, t.id)],
);

export const hsMoney = mysqlTable(
  "hs_money",
  {
    id: autoId(),
    appId: appId(),
    proId: ref("pro_id")
      .notNull()
      .references(() => hsPros.id, { onDelete: "cascade" }),
    orderId: ref("order_id").references(() => hsOrders.id, { onDelete: "set null" }),
    kind: varchar("kind", { length: 8 }).notNull().$type<HsMoneyKind>(),
    cents: cents("cents").notNull(),
    note: varchar("note", { length: 200 }),
    at: time("at").notNull(),
  },
  (t) => [index("hs_money_pro_idx").on(t.appId, t.proId, t.id)],
);
