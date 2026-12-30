import type { DashKey, DashT } from "@/i18n/dashboard";
import type { Lang } from "@/i18n/config";
import type { DataStore } from "../../data/store";
import type { App } from "../../data/types";
import type { FormState } from "../../forms";
import type { TeamPermission } from "../../team/permissions";
import type { OwnerContext } from "../http";

/**
 * 315 What an app holds, for Yallapp Business: every kind of entry an app
 * type has (cars, hotels, homes, courses, dishes…) and what its people send
 * (rentals, inquiries…), described once here and drawn by the phone without
 * knowing the type. A new kind needs no new version of the app.
 *
 * A collection reads through the store as the dashboard's page does, and
 * writes only through the dashboard's own server actions (run.ts), so its
 * rules, limits and messages are the dashboard's.
 */

export type Tone = "good" | "warn" | "bad" | "info" | "neutral";

export interface Status {
  label: string;
  tone: Tone;
}

/** One line of a list. */
export interface Row {
  id: string;
  title: string;
  subtitle?: string | null;
  image?: string | null;
  status?: Status | null;
  /** Short facts under it: a price, a date, how many. */
  meta?: (string | null | undefined | false)[];
  /** Waits for the business (a dot, and first in the list). */
  waiting?: boolean;
  /** Which of the collection's filters it is in. */
  filters?: string[];
  /** More words the search finds it by, never shown. */
  words?: (string | null | undefined)[];
}

/** One fact of an entry. `kind`: what a touch does with it. */
export interface Fact {
  label: string;
  value: string;
  kind?: "text" | "phone" | "email" | "link" | "map" | "code";
}

/** A line inside an entry: a room of a hotel, a passenger, an answer. */
export interface Line {
  title: string;
  detail?: string | null;
  amount?: string | null;
  image?: string | null;
}

export interface Section {
  title: string | null;
  facts?: (Fact | null | undefined | false)[];
  text?: string | null;
  lines?: Line[];
}

export interface Action {
  id: string;
  label: string;
  tone?: "primary" | "plain" | "danger";
  /** Asked before it's done. */
  confirm?: string;
  /** Asked for with it (a reason, an answer, an offer). */
  fields?: Field[];
  /** What they start with (an answer sent before). */
  values?: Record<string, string>;
}

export interface Detail {
  title: string;
  subtitle?: string | null;
  images?: (string | null)[];
  status?: Status | null;
  /** Its page on the web, to open, copy or share. */
  link?: string | null;
  sections: Section[];
  actions?: Action[];
  /** The collections of its own (a hotel's rooms). */
  children?: { collection: string; label: string; count: number }[];
  /** Whether it can be changed or deleted, when that depends on it. */
  canEdit?: boolean;
  canDelete?: boolean;
  /** Said before deleting. */
  deleteText?: string;
}

/** `text` and its kin are strings as the dashboard's form sends them; `switch` is "on" or "". */
export type FieldType = "text" | "long" | "whole" | "decimal" | "money" | "url" | "phone" | "email" | "date" | "time" | "datetime" | "colour" | "select" | "switch" | "checks" | "place" | "pictures" | "rows";

export interface Option {
  value: string;
  label: string;
}

export interface Field {
  name: string;
  type: FieldType;
  label: string;
  hint?: string;
  required?: boolean;
  /** The section it starts. */
  section?: string;
  options?: Option[];
  /** The longest text, or the most pictures or rows. */
  max?: number;
  /** After the box: a currency, "km". */
  unit?: string;
  /** Shown only while another field has one of these values. */
  when?: { field: string; is: string[] };
  /** `rows`: the fields of each one. */
  fields?: Field[];
  /** `pictures`: whether their order can change (the dashboard's form keeps it). */
  ordered?: boolean;
}

export interface Picture {
  id: string;
  url: string | null;
}

export interface FormValues {
  /** `checks` keep each option under its own name. */
  values: Record<string, string>;
  rows?: Record<string, Record<string, string>[]>;
  pictures?: Record<string, Picture[]>;
}

export interface Form extends FormValues {
  fields: Field[];
}

/** What the phone sends back: the same names, and for pictures the ones kept (in order) and the new uploads. */
export interface Sent {
  values: Record<string, string>;
  rows: Record<string, Record<string, string>[]>;
  pictures: Record<string, { kept: string[]; added: File[] }>;
}

export interface Content {
  owner: OwnerContext;
  app: App;
  store: DataStore;
  now: Date;
  lang: Lang;
  t: DashT;
  /** A text of the dashboard whose key is put together from a value. */
  tk: (key: string) => string;
  /** An English text of shared code in the person's language. */
  k: (english: string) => string;
  /** The entry it belongs to (a room's hotel). */
  parent: string | null;
  asset: (id: string | null | undefined) => string | null;
}

export interface PageQuery {
  filter: string | null;
  search: string | null;
  page: number;
  perPage: number;
}

/** One of the dashboard's server actions, given the form it reads (and, for one that says how it went in another way, who asks). */
export type Runs = (data: FormData, owner: OwnerContext) => Promise<FormState | void>;

/** The entry to act on; the dashboard's form names it `id`. */
export interface Collection {
  id: string;
  /** Material Symbols name the phone knows (`content_icons.dart`), else a plain one. */
  icon: string;
  group: "content" | "requests" | "settings";
  /** Where its waiting ones show, and what its page in the dashboard needs. */
  permission: TeamPermission;
  /** Belongs to an entry of another collection, not listed on its own. */
  parent?: string;
  /** Not in the menu: the rest of an entry whose own page the phone has (an order). */
  listed?: false;
  has: (app: App) => boolean;
  label: (c: Content) => string;
  /** One of them: "Add a car". */
  addLabel?: (c: Content) => string;
  /** Said when there are none. */
  empty?: (c: Content) => string;
  filters?: (c: Content) => Option[] | Promise<Option[]>;
  /** Whether the menu has it, when that is in the data (the plan, a first request) and not in the app itself. */
  shown?: (c: Content) => Promise<boolean>;
  /** A page of settings: one form, no list. */
  single?: boolean;
  /** Every one of them, in the dashboard's order: searched and paged here. */
  list?: (c: Content) => Promise<Row[]>;
  /** Or a page of them, for what grows without end (rentals, inquiries): the store searches and pages. Without `searches` the phone shows no search. */
  pages?: (c: Content, query: PageQuery) => Promise<{ rows: Row[]; total: number }>;
  searches?: boolean;
  detail?: (c: Content, id: string) => Promise<Detail | null>;
  form?: (c: Content, id: string | null) => Promise<Form | null>;
  save?: { action: Runs; data?: (c: Content, sent: Sent, id: string | null, form: FormData) => void | Promise<void> };
  remove?: { action: Runs; data?: (c: Content, id: string, form: FormData) => void };
  /** The buttons of `detail` by their ID. Without one, `act` isn't answered. */
  acts?: Record<string, { action: Runs; permission?: TeamPermission; data?: (c: Content, id: string, values: Record<string, string>, form: FormData) => void }>;
  /** Moves an entry in its list. */
  move?: { action: Runs; data?: (c: Content, id: string, step: "up" | "down", form: FormData) => void };
}

export type { DashKey };
