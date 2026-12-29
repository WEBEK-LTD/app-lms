import { bigint, boolean, customType, datetime, index, int, mysqlTable, text, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import type { RealtyEventData, RealtyEventKind, RealtyLeadData, RealtyModelData, RealtyProjectData, RealtyProjectStatus, RealtyPurpose, RealtySettings, RealtySource, RealtyStage, RealtyUnitData, RealtyUnitStatus } from "../realty/types";
import { apps, hostedUsers, users } from "./schema";

/**
 * 309 The real estate company: projects, their buildings, models and units,
 * and its CRM. The columns are what is looked up or changed on a condition;
 * the rest of a row is in `data`. Times are UTC with milliseconds.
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
const appId = () =>
  varchar("app_id", { length: 36 })
    .notNull()
    .references(() => apps.id, { onDelete: "cascade" });

export const realtySettings = mysqlTable("realty_settings", {
  appId: varchar("app_id", { length: 36 })
    .primaryKey()
    .references(() => apps.id, { onDelete: "cascade" }),
  settings: jsonText<RealtySettings>("settings").notNull(),
  updatedAt: time("updated_at").notNull(),
});

export const realtyProjects = mysqlTable(
  "realty_projects",
  {
    id: autoId(),
    appId: appId(),
    name: varchar("name", { length: 120 }).notNull(),
    status: varchar("status", { length: 12 }).notNull().$type<RealtyProjectStatus>(),
    position: int("position").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<RealtyProjectData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("realty_projects_app_idx").on(t.appId, t.position)],
);

export const realtyBuildings = mysqlTable(
  "realty_buildings",
  {
    id: autoId(),
    appId: appId(),
    projectId: ref("project_id")
      .notNull()
      .references(() => realtyProjects.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    floors: int("floors").notNull(),
    position: int("position").notNull(),
  },
  (t) => [index("realty_buildings_project_idx").on(t.appId, t.projectId, t.position)],
);

export const realtyModels = mysqlTable(
  "realty_models",
  {
    id: autoId(),
    appId: appId(),
    projectId: ref("project_id")
      .notNull()
      .references(() => realtyProjects.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    position: int("position").notNull(),
    data: jsonText<RealtyModelData>("data").notNull(),
  },
  (t) => [index("realty_models_project_idx").on(t.appId, t.projectId, t.position)],
);

export const realtyUnits = mysqlTable(
  "realty_units",
  {
    id: autoId(),
    appId: appId(),
    projectId: ref("project_id").references(() => realtyProjects.id, { onDelete: "cascade" }),
    buildingId: ref("building_id").references(() => realtyBuildings.id, { onDelete: "set null" }),
    modelId: ref("model_id").references(() => realtyModels.id, { onDelete: "set null" }),
    code: varchar("code", { length: 40 }).notNull(),
    floor: int("floor"),
    purpose: varchar("purpose", { length: 8 }).notNull().$type<RealtyPurpose>(),
    status: varchar("status", { length: 12 }).notNull().$type<RealtyUnitStatus>(),
    priceCents: bigint("price_cents", { mode: "number", unsigned: true }),
    leadId: ref("lead_id"),
    active: boolean("active").notNull(),
    position: int("position").notNull(),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<RealtyUnitData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [uniqueIndex("realty_units_code_unique").on(t.appId, t.projectId, t.code), index("realty_units_status_idx").on(t.appId, t.status), index("realty_units_lead_idx").on(t.appId, t.leadId)],
);

export const realtyLeads = mysqlTable(
  "realty_leads",
  {
    id: autoId(),
    appId: appId(),
    userId: ref("user_id").references(() => hostedUsers.id, { onDelete: "set null" }),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 32 }),
    source: varchar("source", { length: 12 }).notNull().$type<RealtySource>(),
    stage: varchar("stage", { length: 12 }).notNull().$type<RealtyStage>(),
    agentId: varchar("agent_id", { length: 36 }).references(() => users.id, { onDelete: "set null" }),
    assignedAt: time("assigned_at"),
    unitId: ref("unit_id").references(() => realtyUnits.id, { onDelete: "set null" }),
    nextAt: time("next_at"),
    firstContactAt: time("first_contact_at"),
    lastContactAt: time("last_contact_at"),
    closedAt: time("closed_at"),
    sample: boolean("sample").notNull().default(false),
    data: jsonText<RealtyLeadData>("data").notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [
    index("realty_leads_stage_idx").on(t.appId, t.stage, t.updatedAt),
    index("realty_leads_agent_idx").on(t.appId, t.agentId, t.stage),
    index("realty_leads_phone_idx").on(t.appId, t.phone),
    index("realty_leads_next_idx").on(t.appId, t.nextAt),
  ],
);

export const realtyLeadEvents = mysqlTable(
  "realty_lead_events",
  {
    id: autoId(),
    appId: appId(),
    leadId: ref("lead_id")
      .notNull()
      .references(() => realtyLeads.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 12 }).notNull().$type<RealtyEventKind>(),
    by: varchar("by_user_id", { length: 36 }),
    text: text("text"),
    data: jsonText<RealtyEventData>("data").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [index("realty_lead_events_lead_idx").on(t.appId, t.leadId, t.id)],
);
