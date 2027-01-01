import { firstsByClient, FUNNEL, FUNNEL_LABEL, median, sourceLabel, type FunnelStep } from "../admin/product";
import type { DataStore } from "../data/store";
import type { ClientMilestone, MilestoneKind } from "../data/types";
import { inDays } from "./period";
import type { DayRange, VisitFilter } from "./types";

/**
 * 300 The way from a visit to a payment. The website's part is counted in
 * visitors (each person once a day); from the account on it is the clients
 * who signed up in the period, and how far each has come by now.
 */

const DAY_MS = 86_400_000;

export interface JourneyStep {
  key: string;
  label: string;
  text: string;
  count: number;
  /** Median days from the account; null before it, or when nobody got there. */
  days: number | null;
}

const TEXT: Record<FunnelStep, string> = {
  setup_done: "Every step of the setup finished",
  first_build: "Asked for the app's first build",
  build_ready: "Had a build that worked",
  store_live: "The app is in Google Play or the App Store",
  paid: "Paid for a plan",
  renewed: "Paid for a second period",
};

/** The website's part, in visitors. */
export async function visitSteps(store: Pick<DataStore, "siteTotals">, days: DayRange, filter: VisitFilter): Promise<JourneyStep[]> {
  const site = { ...filter, path: undefined };
  const all = await store.siteTotals(days, site);
  const pricing = await store.siteTotals(days, { ...site, path: "/pricing" });
  const signUp = await store.siteTotals(days, { ...site, path: "/sign-up" });
  const step = (key: string, label: string, text: string, n: number): JourneyStep => ({ key, label, text, count: n, days: null });
  return [step("visit", "Visited the site", "Each person once a day", all.visitors), step("pricing", "Saw the prices", "Opened the pricing page", pricing.visitors), step("form", "Opened the sign-up form", "With or without seeing the prices first", signUp.visitors), step("account", "Made an account", "In the same visit", all.signUps)];
}

export interface SignUp {
  clientId: string;
  at: Date;
  source: string;
  campaign: string | null;
  firsts: Partial<Record<MilestoneKind, Date>>;
}

/** The accounts made in these days, the demo's left out. */
export function signUpsIn(milestones: ClientMilestone[], days: DayRange, demoId: string | null): SignUp[] {
  return [...firstsByClient(milestones)]
    .filter(([clientId, c]) => clientId !== demoId && inDays(c.firsts.signed_up, days))
    .map(([clientId, c]) => ({ clientId, at: c.firsts.signed_up!, source: sourceLabel(c.source), campaign: c.source?.utmCampaign ?? null, firsts: c.firsts }));
}

export function accountSteps(signUps: SignUp[]): JourneyStep[] {
  return [
    { key: "signed_up", label: "Made an account", text: "Signed up in this period", count: signUps.length, days: null },
    ...FUNNEL.map((step) => {
      const spans = signUps.flatMap((s) => (s.firsts[step] ? [Math.max(0, s.firsts[step]!.getTime() - s.at.getTime()) / DAY_MS] : []));
      const middle = median(spans);
      return { key: step, label: FUNNEL_LABEL[step], text: TEXT[step], count: spans.length, days: middle === null ? null : Math.round(middle * 10) / 10 };
    }),
  ];
}

export interface SourceJourney {
  source: string;
  signUps: number;
  setUp: number;
  live: number;
  paid: number;
}

export function journeysBySource(signUps: SignUp[], by: (s: SignUp) => string | null = (s) => s.source): SourceJourney[] {
  const rows = new Map<string, SourceJourney>();
  for (const s of signUps) {
    const source = by(s);
    if (source === null) continue;
    const row = rows.get(source) ?? { source, signUps: 0, setUp: 0, live: 0, paid: 0 };
    row.signUps += 1;
    if (s.firsts.setup_done) row.setUp += 1;
    if (s.firsts.store_live) row.live += 1;
    if (s.firsts.paid) row.paid += 1;
    rows.set(source, row);
  }
  return [...rows.values()].sort((a, b) => b.signUps - a.signUps || a.source.localeCompare(b.source));
}

/** The steps of the setup, where people stop most. */
export const SETUP_STEPS = [
  { key: "step_app_type", label: "Chose what the app is" },
  { key: "step_website", label: "Connected the website" },
  { key: "step_branding", label: "Name, icon and colours" },
  { key: "step_listing", label: "The store's words" },
  { key: "step_publishing", label: "How it is published" },
] as const satisfies readonly { key: MilestoneKind; label: string }[];
