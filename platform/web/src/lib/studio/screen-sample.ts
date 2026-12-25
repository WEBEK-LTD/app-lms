import type { IconName } from "@/components/icon-names";

/**
 * 295.13 A sample of one of the app's screens that hold only the person's
 * own (their homework, their wallet, their boarding pass), for the pages
 * drawn around one in the market's phones: what the app's screen shows, top
 * to bottom, in a few plain blocks. Written in lib/studio-market/screen-samples/
 * in the app's own words; drawn by components/studio/screen-sample.tsx in
 * the template's colours.
 */
export type ScreenSample = SampleBlock[];

/** What a label says of what it is on: well, to do, wrong, in the app's colour, or only that it is over. */
export type SampleTone = "good" | "warn" | "bad" | "brand" | "quiet";
export type SampleLabel = [text: string, tone: SampleTone];
export type SampleFact = [icon: IconName, text: string];

export interface SampleRow {
  title: string;
  sub?: string;
  /** What stands before it: an icon, a person's initials, a day ("14", "Sun"), an hour ("08:00", "08:45"), a book's cover or a place on a list. */
  icon?: IconName;
  person?: true;
  day?: [string, string];
  hour?: [string, string];
  cover?: number;
  place?: number;
  /** At its end: a mark, a price, an hour; with `tone`, as a label. */
  end?: string;
  /** What it says there in a phone by night ("Dark"). */
  night?: string;
  tone?: SampleTone;
  /** One of the answers to choose from: the one chosen, or not. */
  choice?: boolean;
  /** How many of it are taken, between − and +. */
  count?: number;
  /** A line under it, that full: 0 to 1. */
  bar?: number;
  /** Messages not read yet. */
  unread?: number;
  /** The reader's own line on a list. */
  mine?: true;
}

export type SampleBlock =
  /** What the page is about (a flight), as the phone's content has it. */
  | { kind: "about" }
  /** The one number of the page. */
  | { kind: "figure"; label: string; value: string; sub?: string; bar?: number; button?: string }
  | { kind: "stats"; items: { value: string; label: string; tone?: SampleTone }[] }
  /** Its parts, the first chosen; `chips`: apart, as many as there are. */
  | { kind: "tabs"; items: string[]; look?: "chips" }
  | { kind: "search"; text: string }
  | { kind: "heading"; text: string; sub?: string }
  | { kind: "title"; text: string; end?: string }
  | { kind: "text"; text: string; icon?: IconName }
  | { kind: "bar"; value: number }
  | { kind: "rows"; rows: SampleRow[] }
  /** A slip to answer, a fare, a question with its answer; `quiet`: its buttons aren't what the page is for; `chosen`: the one taken; `person`: whoever `title` names wrote it. */
  | { kind: "card"; title: string; end?: string; sub?: string; label?: SampleLabel; text?: string; facts?: SampleFact[]; buttons?: string[]; quiet?: true; chosen?: true; person?: true }
  | { kind: "book"; title: string; sub: string; facts: string[]; cover: number }
  | { kind: "field"; label: string; value: string; icon?: IconName; tall?: true; hint?: true }
  /** A month: its days, the weekday its first falls on (0: the first column), today, the days with something on them, and a price under each. */
  | { kind: "month"; name: string; weekdays: string[]; first: number; days: number; on: number; marks?: number[]; prices?: string[]; best?: number }
  /** An aircraft's seats: a letter each (f free, t taken, y yours), a space for the aisle; `extra`: rows with more room. */
  | { kind: "seats"; letters: string; rows: [number: number, seats: string][]; extra: number[]; legend: [free: string, extra: string, taken: string] }
  | { kind: "pass"; from: [code: string, city: string, time: string]; to: [code: string, city: string, time: string]; facts: [label: string, value: string][]; code: string }
  /** A code to tell someone, or to type. */
  | { kind: "code"; label: string; value: string; sub?: string }
  /** A code to be read from the phone: at a door, at a gate. */
  | { kind: "scan"; text: string; code: string }
  /** The way between two places, with what is on it. */
  | { kind: "map"; icon: IconName }
  | { kind: "steps"; steps: { title: string; sub?: string; state?: "done" | "now" }[] }
  | { kind: "chat"; lines: { text: string; who: string; mine?: true }[]; write: string }
  | { kind: "badges"; items: { icon: IconName; title: string; sub?: string }[] }
  | { kind: "certificate"; name: string; title: string; of: string; sub: string }
  /** A video before or while it runs. */
  | { kind: "stage"; label?: SampleLabel }
  | { kind: "buttons"; items: { text: string; icon?: IconName; quiet?: true; bad?: true }[] };
