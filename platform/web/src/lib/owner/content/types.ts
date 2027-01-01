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

/** 326 Another page of the app: a collection (`item`: one of its entries), with its choices. */
export interface To {
  collection: string;
  item?: string;
  parent?: string;
  picks?: Record<string, string>;
  /** One of its filters. */
  filter?: string;
}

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
  /** 326 Its own icon where it has no picture, instead of the collection's. */
  icon?: string | null;
  status?: Status | null;
  /** Short facts under it: a price, a date, how many. */
  meta?: (string | null | undefined | false)[];
  /** Waits for the business (a dot, and first in the list). */
  waiting?: boolean;
  /** Which of the collection's filters it is in. */
  filters?: string[];
  /** More words the search finds it by, never shown. */
  words?: (string | null | undefined)[];
  /** 326 What a touch opens, when it isn't its own page. */
  to?: To;
}

/** One fact of an entry. `kind`: what a touch does with it. */
export interface Fact {
  label: string;
  value: string;
  kind?: "text" | "phone" | "email" | "link" | "map" | "code";
  /** 326 The page of the app it opens. */
  to?: To;
  /** 326 What a link says instead of its address ("Android app, 42 MB"). */
  shown?: string;
  /** 326 A file to open (`files` of the collection); `value` is its name. */
  file?: string;
  tone?: Tone;
}

/** A line inside an entry: a room of a hotel, a passenger, an answer. */
export interface Line {
  title: string;
  detail?: string | null;
  amount?: string | null;
  image?: string | null;
  /** 326 */
  status?: Status | null;
  to?: To;
}

/** 326 A number that matters, with what it was before. */
export interface Tile {
  label: string;
  value: string;
  detail?: string | null;
  /** "+12%": how it moved, in its tone. */
  change?: string | null;
  tone?: Tone;
  to?: To;
}

/**
 * 326 Numbers as a picture. `line` and `columns` run over time, `bars` name
 * each line beside its bar, `share` splits a whole. `texts`: each value as it
 * is written (money, percent), else the number is.
 */
export interface Chart {
  kind: "line" | "columns" | "bars" | "share";
  labels: string[];
  series: { name: string; values: number[]; texts?: string[] }[];
}

/** 326 A table: the first column names the line, a touch opens `to`. */
export interface Table {
  columns: { label: string; number?: boolean }[];
  rows: { cells: (string | null)[]; tone?: Tone; to?: To }[];
}

export interface Section {
  title: string | null;
  facts?: (Fact | null | undefined | false)[];
  text?: string | null;
  lines?: Line[];
  /** 326 */
  tone?: Tone;
  tiles?: Tile[];
  chart?: Chart | null;
  table?: Table | null;
  /** A longer text in the site's small Markdown (lib/content/markdown.ts): headings, lists, links. */
  markdown?: string | null;
  /** An email as it arrives: drawn on its own paper, with no scripts. */
  html?: string | null;
  images?: (string | null)[];
  /** Its own buttons, under it. */
  actions?: (Action | null | undefined | false)[];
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
  /** 326 The rows its `rows` fields start with. */
  rows?: Record<string, Record<string, string>[]>;
  pictures?: Record<string, Picture[]>;
  /** 326 On a form: what is typed in it goes with the button (a count, a preview, a test), and nothing is saved. */
  withForm?: boolean;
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
  children?: { collection: string; label: string; count?: number | null; detail?: string | null; to?: To }[];
  /** Whether it can be changed or deleted, when that depends on it. */
  canEdit?: boolean;
  canDelete?: boolean;
  /** Said before deleting. */
  deleteText?: string;
}

/** `text` and its kin are strings as the dashboard's form sends them; `switch` is "on" or "". */
export type FieldType = "text" | "long" | "whole" | "decimal" | "money" | "url" | "phone" | "email" | "date" | "time" | "datetime" | "colour" | "select" | "switch" | "checks" | "place" | "pictures" | "rows" | "secret" | "file" | "find" | "many" | "info";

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
  /**
   * 326 `find` and `many`: an entry of another collection, searched for; the
   * value is its ID (`many`: a JSON list of IDs). `options` name the chosen
   * ones. `many` without `from` chooses among its `options`.
   */
  from?: To;
  /** 326 `file`: what it may be (".csv", ".pdf"), and the largest in MB (up to 30). */
  accept?: string[];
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
  /** 326 The files of `file` fields. */
  files: Record<string, File>;
  /** 326 The chosen of `many` fields. */
  many: Record<string, string[]>;
  /** 326 The collection's `mark` when the form was opened; null from a phone that sent none. */
  mark: string | null;
}

/** What every collection is given, the owner's (`Content`) and the team's (`AdminContent`, lib/staff/content). */
export interface Base {
  store: DataStore;
  now: Date;
  lang: Lang;
  /** An English text of shared code in the person's language. */
  k: (english: string) => string;
  /** The entry it belongs to (a room's hotel). */
  parent: string | null;
  asset: (id: string | null | undefined) => string | null;
  /** 326 The website's address of a path. */
  link: (path: string) => string;
  /** 326 What is chosen on the page (`picks`), always one of its choices. */
  picked: Record<string, string>;
}

export interface Content extends Base {
  owner: OwnerContext;
  app: App;
  t: DashT;
  /** A text of the dashboard whose key is put together from a value. */
  tk: (key: string) => string;
  /** 326 The phone has 1.0.10 or older: no `file` of an entry or a form, and no buttons of a page of settings. */
  old?: boolean;
}

/** 326 A choice above a list or a page (a period, a kind, a day); `value`: where it starts. */
export interface Pick {
  name: string;
  label: string;
  type?: "select" | "date";
  options?: Option[];
  value: string;
}

/** 326 A file given to the phone: an export, a paper. */
export interface FileOut {
  name: string;
  type: string;
  content: Buffer;
}

export interface PageQuery {
  filter: string | null;
  search: string | null;
  page: number;
  perPage: number;
}

/** One of the dashboard's server actions, given the form it reads (and, for one that says how it went in another way, who asks). */
export type Runs<W = OwnerContext> = (data: FormData, who: W) => Promise<FormState | void>;

/** 326 One button's work. `data` gives the action what its form in the dashboard has beside the fields. */
export interface Act<C extends Base = Content, P = TeamPermission, W = OwnerContext> {
  action: Runs<W>;
  permission?: P;
  data?: (c: C, id: string, values: Record<string, string>, form: FormData, more: { sent: Sent; items: string[] }) => void | Promise<void>;
  /** What it answers beside its message (a new key, recovery codes, a count), from what the action returned. */
  shows?: (c: C, state: FormState | void, id: string) => Section[] | Promise<Section[]>;
}

/** The entry to act on; the dashboard's form names it `id`. */
export interface Collection<C extends Base = Content, P = TeamPermission, W = OwnerContext> {
  id: string;
  /** Material Symbols name the phone knows (`content_icons.dart`), else a plain one. */
  icon: string;
  group: string;
  /** Where its waiting ones show, and what its page in the dashboard needs. */
  permission: P;
  /** 326 What changing anything in it takes, when reading it takes less: others read it. */
  change?: P;
  /** Belongs to an entry of another collection, not listed on its own. */
  parent?: string;
  /** Not in the menu: the rest of an entry whose own page the phone has (an order). */
  listed?: false;
  has?: (app: App) => boolean;
  label: (c: C) => string;
  /** One of them: "Add a car". */
  addLabel?: (c: C) => string;
  /** Said when there are none. */
  empty?: (c: C) => string;
  filters?: (c: C) => Option[] | Promise<Option[]>;
  /** Whether the menu has it, when that is in the data (the plan, a first request) and not in the app itself. */
  shown?: (c: C) => Promise<boolean>;
  /** A page of settings: one form, no list. Its `tools` are buttons under the form. */
  single?: boolean;
  /** 326 One page and no list: `detail` is asked for "page". */
  page?: boolean;
  /** 326 Uses what an app from before it can't draw (a `file`, `find`, `many` or `secret` field, charts): it isn't in that one's menu. */
  modern?: boolean;
  /**
   * 326 Where what it changes stood (the draft's last save). A form, and a
   * button that asks for something, carry it and send it back (`sent.mark`),
   * so one left open while somebody else saved is refused.
   */
  mark?: (c: C) => Promise<string | null>;
  /** 326 Choices above it, and `c.picked` has them. */
  picks?: (c: C) => Pick[] | Promise<Pick[]>;
  /** 326 The choices are the list's alone: an entry's own page doesn't show them. */
  picksOn?: "list";
  /** 326 Above the list: its numbers, a note. */
  head?: (c: C) => Promise<Section[]>;
  /** 326 Buttons of the list (or the form) as a whole, run by `acts` with no ID. */
  tools?: (c: C) => (Action | null | undefined | false)[] | Promise<(Action | null | undefined | false)[]>;
  /** 326 Buttons for the lines chosen in the list, run by `acts` with `more.items`. */
  bulk?: (c: C) => Action[];
  /** 326 What waits in it, beside its name in the menu. */
  waits?: (c: C) => Promise<number>;
  /** 326 Files it gives: a fact with `file` opens one. */
  files?: Record<string, (c: C, id: string) => Promise<FileOut | null>>;
  /** Every one of them, in the dashboard's order: searched and paged here. */
  list?: (c: C) => Promise<Row[]>;
  /** Or a page of them, for what grows without end (rentals, inquiries): the store searches and pages. Without `searches` the phone shows no search. */
  pages?: (c: C, query: PageQuery) => Promise<{ rows: Row[]; total: number }>;
  searches?: boolean;
  detail?: (c: C, id: string) => Promise<Detail | null>;
  form?: (c: C, id: string | null) => Promise<Form | null>;
  save?: { action: Runs<W>; data?: (c: C, sent: Sent, id: string | null, form: FormData) => void | Promise<void> };
  remove?: { action: Runs<W>; data?: (c: C, id: string, form: FormData) => void };
  /** The buttons of `detail` by their ID. Without one, `act` isn't answered. */
  acts?: Record<string, Act<C, P, W>>;
  /** Moves an entry in its list. */
  move?: { action: Runs<W>; data?: (c: C, id: string, step: "up" | "down", form: FormData) => void };
}

export type { DashKey };
