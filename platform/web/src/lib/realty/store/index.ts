import type {
  RealtyContract,
  RealtyContractInput,
  RealtyContractPatch,
  RealtyContractStatus,
  RealtyInstalment,
  RealtyInstalmentInput,
  RealtyLeadCount,
  RealtyViewing,
  RealtyViewingInput,
  RealtyViewingQuery,
  RealtyViewingStatus,
  RealtyAgentLoad,
  RealtyBuilding,
  RealtyBuildingInput,
  RealtyEvent,
  RealtyEventInput,
  RealtyLead,
  RealtyLeadInput,
  RealtyLeadPatch,
  RealtyLeadQuery,
  RealtyModel,
  RealtyModelInput,
  RealtyProject,
  RealtyProjectInput,
  RealtySettings,
  RealtyStage,
  RealtyUnit,
  RealtyUnitInput,
  RealtyUnitPatch,
  RealtyUnitQuery,
  RealtyUnitStatus,
} from "../types";

/** 310 The real estate company's projects, units and clients. Every call names the app, and never reaches another's rows. */
export interface RealtyStore {
  getSettings(appId: string): Promise<RealtySettings | null>;
  saveSettings(appId: string, settings: RealtySettings, now: Date): Promise<void>;

  /** In the office's order. */
  listProjects(appId: string): Promise<RealtyProject[]>;
  getProject(appId: string, id: number): Promise<RealtyProject | null>;
  createProject(input: RealtyProjectInput, now: Date): Promise<RealtyProject>;
  updateProject(appId: string, id: number, patch: Partial<Omit<RealtyProjectInput, "appId">>, now: Date): Promise<void>;
  /** With its buildings, models and units. */
  deleteProject(appId: string, id: number): Promise<void>;

  listBuildings(appId: string, projectId: number): Promise<RealtyBuilding[]>;
  /** A project's, or (left out) every project's. */
  listModels(appId: string, projectId?: number): Promise<RealtyModel[]>;
  createModel(input: RealtyModelInput): Promise<RealtyModel>;
  updateModel(appId: string, id: number, patch: Partial<Omit<RealtyModelInput, "appId" | "projectId">>): Promise<void>;
  /** Units of it keep what they are, without a model. */
  deleteModel(appId: string, id: number): Promise<void>;

  /**
   * The wizard's buildings and units, in place of the ones the project has.
   * All or nothing: refused, changing nothing, while any unit is reserved or sold.
   * A unit names its building by its place in `buildings`.
   */
  replaceUnits(appId: string, projectId: number, buildings: Omit<RealtyBuildingInput, "appId" | "projectId">[], units: (Omit<RealtyUnitInput, "appId" | "projectId" | "buildingId"> & { building: number | null })[], now: Date): Promise<{ ok: true; count: number } | { ok: false; reason: "taken" }>;
  /**
   * A list of units from a file, on top of what the project has: a number it
   * has already is updated, a new one is added, and none goes. A unit a client
   * has reserved or bought keeps its status and its client. All or nothing.
   */
  mergeUnits(appId: string, projectId: number, buildings: Omit<RealtyBuildingInput, "appId" | "projectId">[], units: (Omit<RealtyUnitInput, "appId" | "projectId"> & { building: number | null })[], now: Date): Promise<{ created: number; updated: number }>;
  /** By building, storey from the top and number. */
  listUnits(query: RealtyUnitQuery): Promise<RealtyUnit[]>;
  getUnit(appId: string, id: number): Promise<RealtyUnit | null>;
  /** Null when its project already has the number. */
  createUnit(input: RealtyUnitInput, now: Date): Promise<RealtyUnit | null>;
  /** False when another unit of the project has the number, or it is gone. */
  updateUnit(appId: string, id: number, patch: RealtyUnitPatch, now: Date): Promise<boolean>;
  /**
   * Changes a unit's status only from one of `from`, for the client it is
   * with (null: nobody's), as one step: of two people taking a unit at once, one gets it.
   */
  moveUnit(appId: string, id: number, from: { statuses: readonly RealtyUnitStatus[]; leadId?: number | null }, to: { status: RealtyUnitStatus; leadId: number | null }, now: Date): Promise<boolean>;
  /** Refused while it is reserved or sold. */
  deleteUnit(appId: string, id: number): Promise<boolean>;
  countUnits(appId: string): Promise<{ projectId: number | null; status: RealtyUnitStatus; count: number }[]>;

  /**
   * A new client. With a phone an open client already has, that one is
   * answered instead (`existed`), as one step.
   */
  createLead(input: RealtyLeadInput, now: Date): Promise<{ lead: RealtyLead; existed: boolean }>;
  getLead(appId: string, id: number): Promise<RealtyLead | null>;
  /** Latest first; follow-ups (`dueBy`) by the soonest. */
  listLeads(query: RealtyLeadQuery): Promise<{ items: RealtyLead[]; total: number }>;
  updateLead(appId: string, id: number, patch: RealtyLeadPatch, now: Date): Promise<RealtyLead | null>;
  /** With its history. */
  deleteLead(appId: string, id: number): Promise<void>;
  countLeads(appId: string, agentId?: string | null): Promise<Record<RealtyStage, number>>;
  /** New clients nobody has contacted, created before then. */
  countLate(appId: string, before: Date, agentId?: string | null): Promise<number>;
  agentLoads(appId: string, agentIds: string[]): Promise<RealtyAgentLoad[]>;

  addEvent(event: RealtyEventInput): Promise<RealtyEvent>;
  /** Latest first. */
  listEvents(appId: string, leadId: number): Promise<RealtyEvent[]>;

  /** Gives the person's account to their clients' rows: the ones with their phone, which the app checked with a code. */
  claimLeads(appId: string, userId: number, phone: string): Promise<void>;
  /** Clients who came in a time, by where from, stage and team member. */
  leadCounts(appId: string, from: Date, to: Date): Promise<RealtyLeadCount[]>;

  /** Null when the slot (visits from `at`, `minutes` long) already has `atOnce`, or the person has as many waiting as they may. As one step. */
  createViewing(input: RealtyViewingInput, limits: { minutes: number; atOnce: number; perPerson: number }, now: Date): Promise<RealtyViewing | "full" | "many">;
  getViewing(appId: string, id: number): Promise<RealtyViewing | null>;
  /** Soonest first. */
  listViewings(query: RealtyViewingQuery): Promise<RealtyViewing[]>;
  /** Only from one of `from`; false when it isn't there any more. */
  moveViewing(appId: string, id: number, from: readonly RealtyViewingStatus[], patch: Partial<Pick<RealtyViewing, "status" | "at" | "note">>, now: Date): Promise<boolean>;

  /** The units a person keeps, latest first. */
  listSaved(appId: string, userId: number): Promise<number[]>;
  setSaved(appId: string, userId: number, unitId: number, saved: boolean, now: Date): Promise<void>;

  /** With its number and its payments. Null while its unit has another that isn't cancelled. */
  createContract(input: RealtyContractInput, payments: RealtyInstalmentInput[], now: Date): Promise<RealtyContract | null>;
  getContract(appId: string, id: number): Promise<RealtyContract | null>;
  /** Latest first. */
  listContracts(query: { appId: string; status?: RealtyContractStatus; leadId?: number; agentId?: string; signedFrom?: Date; signedTo?: Date }): Promise<RealtyContract[]>;
  /** Only from one of `from`, with its payments again when they are given (never over one that is paid). */
  moveContract(appId: string, id: number, from: readonly RealtyContractStatus[], patch: RealtyContractPatch, now: Date, payments?: RealtyInstalmentInput[]): Promise<boolean>;
  /** Only a draft. */
  deleteContract(appId: string, id: number): Promise<boolean>;
  /** By the day they are due. `open`: only the unpaid of signed contracts. */
  listInstalments(query: { appId: string; contractId?: number; open?: boolean; dueBy?: string; limit?: number }): Promise<RealtyInstalment[]>;
  /** Every office's unpaid instalments of signed contracts due that day, with whose they are (the daily reminder). */
  instalmentsDueOn(day: string): Promise<{ appId: string; contractId: number; amountCents: number; unit: string; project: string | null; userId: number | null }[]>;
  /** False when it is already so. */
  payInstalment(appId: string, id: number, paidAt: Date | null): Promise<boolean>;
}
