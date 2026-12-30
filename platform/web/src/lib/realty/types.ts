import type { CatalogCurrency } from "../data/types";

/**
 * 310 The real estate company (a Studio project type): its projects, their
 * buildings and units, the properties it sells or rents one by one, and its
 * CRM: every person who asked, who follows them up and what was said.
 */

export const REALTY_PROJECT_STATUSES = ["draft", "published", "archived"] as const;
export type RealtyProjectStatus = (typeof REALTY_PROJECT_STATUSES)[number];

/** How a project is shown in the app: its photos, one picture of the building whose storeys are tapped, or a 3D model. */
export const REALTY_VIEWS = ["photos", "picture", "model"] as const;
export type RealtyView = (typeof REALTY_VIEWS)[number];

export const REALTY_PURPOSES = ["sale", "rent"] as const;
export type RealtyPurpose = (typeof REALTY_PURPOSES)[number];

/** Held: put aside for a moment by the office. Reserved and sold: a client's (`leadId`), from the CRM. */
export const REALTY_UNIT_STATUSES = ["available", "held", "reserved", "sold"] as const;
export type RealtyUnitStatus = (typeof REALTY_UNIT_STATUSES)[number];

/** How often an instalment is due, in months. */
export const REALTY_PLAN_MONTHS = [1, 3, 6, 12] as const;
export type RealtyPlanMonths = (typeof REALTY_PLAN_MONTHS)[number];

/** Instalments offered: a down payment, then equal instalments over some years. No interest is added. */
export interface RealtyPlan {
  /** 0–100 */
  downPercent: number;
  /** 1–30; 0 with no instalments. */
  years: number;
  every: RealtyPlanMonths;
}

export interface RealtySettings {
  currency: CatalogCurrency;
  name: string | null;
  address: string | null;
  city: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  timeZone: string;
  areaUnit: "m2" | "ft2";
  leads: {
    /** Who gets a new client: the next in turn, whoever has the fewest open, or nobody until someone chooses. */
    assign: RealtyAssign;
    /** The team members new clients go to (`users.id`). */
    agents: string[];
    /** A new client nobody contacted within this many minutes is late (15–10,080). */
    lateMinutes: number;
  };
  /** Visits asked for in the app. */
  viewings: {
    on: boolean;
    opens: string;
    closes: string;
    /** Weekdays without visits (0 Sunday … 6 Saturday). */
    closedDays: number[];
    /** How long a visit's slot is, how many visits it takes at once, and how far ahead one is asked. */
    minutes: number;
    atOnce: number;
    daysAhead: number;
  };
  contracts: {
    /** What every new contract starts with. */
    terms: string | null;
    /** The office's commission of the price, in percent. */
    commissionPercent: number;
  };
}
export const REALTY_ASSIGN = ["turns", "fewest", "manual"] as const;
export type RealtyAssign = (typeof REALTY_ASSIGN)[number];

/** The storeys on a project's picture: from the top one's head to the ground one's foot, in percent of the picture. */
export interface RealtyBands {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface RealtyProjectData {
  city: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  /** "2028-06", or null for ready now. */
  handover: string | null;
  description: string | null;
  features: string[];
  /** Assets; the first is the cover. */
  photos: string[];
  video: string | null;
  plan: RealtyPlan | null;
  view: RealtyView;
  /** The building's picture and its storeys, with `view` "picture". */
  picture: string | null;
  bands: RealtyBands | null;
  /** The wizard's own numbers, kept so a draft opens where it was left. */
  price: { perMetreCents: number; floorPercent: number } | null;
}

export interface RealtyProject extends RealtyProjectData {
  id: number;
  appId: string;
  name: string;
  status: RealtyProjectStatus;
  position: number;
  sample: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type RealtyProjectInput = Omit<RealtyProject, "id" | "createdAt" | "updatedAt">;

export interface RealtyBuilding {
  id: number;
  appId: string;
  projectId: number;
  name: string;
  floors: number;
  position: number;
}
export type RealtyBuildingInput = Omit<RealtyBuilding, "id">;

/** A room seen all around: its name and its 360° photo (twice as wide as it is high). */
export interface RealtyRoom {
  name: string;
  picture: string;
}

/** A kind of home in a project ("Type A"), described once and used by every unit like it. */
export interface RealtyModelData {
  area: number;
  bedrooms: number | null;
  bathrooms: number | null;
  description: string | null;
  photos: string[];
  floorPlan: string | null;
  rooms: RealtyRoom[];
}
export interface RealtyModel extends RealtyModelData {
  id: number;
  appId: string;
  projectId: number;
  name: string;
  position: number;
}
export type RealtyModelInput = Omit<RealtyModel, "id">;

export interface RealtyUnitData {
  /** The unit's own, or null for its model's. */
  area: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  /** Only a property outside a project has these; a unit takes its project's. */
  title: string | null;
  type: string | null;
  city: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  description: string | null;
  features: string[];
  photos: string[];
  rooms: RealtyRoom[];
  video: string | null;
  /** The office's own note, never in the app. */
  note: string | null;
}

/** A unit of a project, or a property sold or rented by itself (`projectId` null). */
export interface RealtyUnit extends RealtyUnitData {
  id: number;
  appId: string;
  projectId: number | null;
  buildingId: number | null;
  modelId: number | null;
  /** Its number, one of a kind in its project ("A-702"), or the property's reference. */
  code: string;
  floor: number | null;
  purpose: RealtyPurpose;
  status: RealtyUnitStatus;
  priceCents: number | null;
  /** The client it is reserved for or sold to. */
  leadId: number | null;
  active: boolean;
  position: number;
  sample: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type RealtyUnitInput = Omit<RealtyUnit, "id" | "createdAt" | "updatedAt">;
export type RealtyUnitPatch = Partial<Omit<RealtyUnitInput, "appId" | "projectId" | "status" | "leadId">>;

export interface RealtyUnitQuery {
  appId: string;
  /** A project's units; null: the properties outside projects. Left out: all. */
  projectId?: number | null;
  buildingId?: number;
  status?: RealtyUnitStatus;
  purpose?: RealtyPurpose;
  /** Only what the app shows. */
  active?: boolean;
  search?: string;
}

// The CRM

export const REALTY_STAGES = ["new", "contacted", "viewing", "negotiation", "won", "lost"] as const;
export type RealtyStage = (typeof REALTY_STAGES)[number];
/** Still to be worked. */
export const REALTY_OPEN_STAGES = ["new", "contacted", "viewing", "negotiation"] as const satisfies readonly RealtyStage[];

export const REALTY_SOURCES = ["app", "whatsapp", "phone", "walk_in", "website", "ad", "referral", "import", "other"] as const;
export type RealtySource = (typeof REALTY_SOURCES)[number];

export const REALTY_CALL_RESULTS = ["interested", "thinking", "no_answer", "not_interested"] as const;
export type RealtyCallResult = (typeof REALTY_CALL_RESULTS)[number];

/** What the client is looking for: what suggests units to the office. */
export interface RealtyWish {
  purpose: RealtyPurpose | null;
  budgetMinCents: number | null;
  budgetMaxCents: number | null;
  bedrooms: number | null;
  areaMin: number | null;
  city: string | null;
  projectIds: number[];
  note: string | null;
}

export interface RealtyLeadData {
  email: string | null;
  wish: RealtyWish;
  /** Why it was lost, in the office's words. */
  lostReason: string | null;
}

export interface RealtyLead extends RealtyLeadData {
  id: number;
  appId: string;
  /** Their account in the app, when they have one. */
  userId: number | null;
  name: string;
  /** E.164, or null. */
  phone: string | null;
  source: RealtySource;
  stage: RealtyStage;
  /** The team member who follows them up (`users.id`). */
  agentId: string | null;
  assignedAt: Date | null;
  /** The unit they are taking: reserved in negotiation, sold when won. */
  unitId: number | null;
  /** When to follow up next. */
  nextAt: Date | null;
  /** The office's first and last word with them. */
  firstContactAt: Date | null;
  lastContactAt: Date | null;
  closedAt: Date | null;
  sample: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type RealtyLeadInput = Omit<RealtyLead, "id" | "createdAt" | "updatedAt">;
export type RealtyLeadPatch = Partial<Omit<RealtyLeadInput, "appId" | "sample">>;

export const REALTY_EVENT_KINDS = ["created", "asked", "note", "call", "whatsapp", "stage", "assigned", "followup", "unit", "viewing", "contract"] as const;
export type RealtyEventKind = (typeof REALTY_EVENT_KINDS)[number];

/** One line of a client's history. */
export interface RealtyEvent {
  id: number;
  appId: string;
  leadId: number;
  kind: RealtyEventKind;
  /** The team member who did it (`users.id`), or null for the app itself. */
  by: string | null;
  text: string | null;
  data: RealtyEventData;
  createdAt: Date;
}
export interface RealtyEventData {
  from?: RealtyStage | null;
  to?: RealtyStage;
  agentId?: string | null;
  result?: RealtyCallResult;
  unitId?: number | null;
  /** The unit's number then, should it be deleted later. */
  unit?: string;
  source?: RealtySource;
  /** A visit: when, and what became of it. */
  viewing?: { at: string; status: RealtyViewingStatus };
  contract?: { number: string; status: RealtyContractStatus };
  /** ISO time of the next follow-up. */
  nextAt?: string | null;
}
export type RealtyEventInput = Omit<RealtyEvent, "id">;

export interface RealtyLeadQuery {
  appId: string;
  stages?: readonly RealtyStage[];
  /** A team member's; null: nobody's yet. Left out: everyone's. */
  agentId?: string | null;
  source?: RealtySource;
  search?: string;
  /** Follow-ups due by then. */
  dueBy?: Date;
  userId?: number;
  page?: number;
  perPage?: number;
}

/** Asked for in the app, or written by the office. */
export const REALTY_VIEWING_STATUSES = ["requested", "confirmed", "done", "missed", "cancelled"] as const;
export type RealtyViewingStatus = (typeof REALTY_VIEWING_STATUSES)[number];
export const REALTY_OPEN_VIEWINGS = ["requested", "confirmed"] as const satisfies readonly RealtyViewingStatus[];

/** A visit to a unit, a property or a project. */
export interface RealtyViewing {
  id: number;
  appId: string;
  leadId: number;
  /** Their account in the app, when they asked there. */
  userId: number | null;
  unitId: number | null;
  projectId: number | null;
  at: Date;
  status: RealtyViewingStatus;
  /** What is visited, as it was called then. */
  what: string;
  note: string | null;
  lang: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export type RealtyViewingInput = Omit<RealtyViewing, "id" | "createdAt" | "updatedAt">;
export interface RealtyViewingQuery {
  appId: string;
  leadId?: number;
  userId?: number;
  /** Of the clients this team member follows. */
  agentId?: string;
  statuses?: readonly RealtyViewingStatus[];
  from?: Date;
  to?: Date;
  limit?: number;
}

// Contracts

export const REALTY_CONTRACT_STATUSES = ["draft", "sent", "signed", "cancelled"] as const;
export type RealtyContractStatus = (typeof REALTY_CONTRACT_STATUSES)[number];

export interface RealtyContractData {
  /** Who and what, as they were when it was written: a contract never changes with them. */
  clientName: string;
  clientPhone: string | null;
  unit: string;
  project: string | null;
  place: string | null;
  area: number | null;
  terms: string | null;
  years: number;
  every: RealtyPlanMonths;
  commissionPercent: number;
  /** How it was agreed to: in the app, by the name they wrote, or on paper. */
  signed: { by: "app" | "paper"; name: string | null } | null;
}

export interface RealtyContract extends RealtyContractData {
  id: number;
  appId: string;
  /** "C-0007", one of a kind in the app. */
  number: string;
  leadId: number | null;
  unitId: number | null;
  /** Who gets the commission (`users.id`). */
  agentId: string | null;
  status: RealtyContractStatus;
  priceCents: number;
  downCents: number;
  /** The day the down payment is due, and instalments are counted from ("2027-01-15"). */
  startsOn: string;
  commissionCents: number;
  commissionPaidAt: Date | null;
  sentAt: Date | null;
  signedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
export type RealtyContractInput = Omit<RealtyContract, "id" | "number" | "createdAt" | "updatedAt">;
export type RealtyContractPatch = Partial<Omit<RealtyContractInput, "appId">>;

export interface RealtyInstalment {
  id: number;
  appId: string;
  contractId: number;
  /** 0 is the down payment. */
  seq: number;
  dueOn: string;
  amountCents: number;
  paidAt: Date | null;
}
export type RealtyInstalmentInput = Pick<RealtyInstalment, "seq" | "dueOn" | "amountCents">;

/** How many clients of each kind came in a time, for the reports. */
export interface RealtyLeadCount {
  source: RealtySource;
  stage: RealtyStage;
  agentId: string | null;
  count: number;
}

/** What decides who gets the next client. */
export interface RealtyAgentLoad {
  agentId: string;
  open: number;
  lastAssignedAt: Date | null;
}

export const REALTY_LIMITS = {
  projects: 200,
  buildings: 60,
  floors: 120,
  perFloor: 40,
  models: 40,
  /** Units in one project. */
  units: 3000,
  properties: 3000,
  photos: 24,
  features: 30,
  importLeads: 1000,
  rooms: 20,
  savedPerPerson: 200,
  openViewingsPerPerson: 5,
} as const;
