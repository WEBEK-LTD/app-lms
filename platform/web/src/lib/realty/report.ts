import { utcToLocal, localToUtc } from "../bookings/time";
import type { RealtyStore } from "./store";
import type { RealtyContract, RealtyLeadCount, RealtySource, RealtyViewing } from "./types";

/** 310 The office's reports: a time, where its clients came from, and what each of the team did in it. */

export const REALTY_PERIODS = ["month", "last", "quarter", "year"] as const;
export type RealtyPeriod = (typeof REALTY_PERIODS)[number];

/** From its first day to now (or its last), on the office's own clock. The quarter is this month and the two before it. */
export function periodOf(period: RealtyPeriod, now: Date, timeZone: string): { from: Date; to: Date } {
  const [year, month] = utcToLocal(now, timeZone).date.split("-").map(Number) as [number, number];
  const first = (months: number) => localToUtc(new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 10), "00:00", timeZone);
  if (period === "last") return { from: first(-1), to: first(0) };
  return { from: first(period === "month" ? 0 : period === "quarter" ? -2 : 1 - month), to: first(1) };
}

export interface AgentLine {
  agentId: string | null;
  clients: number;
  won: number;
  visits: number;
  contracts: number;
  soldCents: number;
  commissionCents: number;
}

export interface Report {
  clients: number;
  won: number;
  visits: number;
  contracts: number;
  soldCents: number;
  commissionCents: number;
  sources: { source: RealtySource; clients: number; won: number }[];
  agents: AgentLine[];
}

/** `visits`: those that took place; `contracts`: those signed. */
export function reportOf(counts: RealtyLeadCount[], contracts: Pick<RealtyContract, "agentId" | "priceCents" | "commissionCents">[], visits: { viewing: Pick<RealtyViewing, "status">; agentId: string | null }[]): Report {
  const done = visits.filter((v) => v.viewing.status === "done");
  const sources = new Map<RealtySource, { source: RealtySource; clients: number; won: number }>();
  const agents = new Map<string | null, AgentLine>();
  const of = (agentId: string | null) => {
    let line = agents.get(agentId);
    if (!line) agents.set(agentId, (line = { agentId, clients: 0, won: 0, visits: 0, contracts: 0, soldCents: 0, commissionCents: 0 }));
    return line;
  };
  for (const c of counts) {
    const source = sources.get(c.source) ?? { source: c.source, clients: 0, won: 0 };
    for (const line of [source, of(c.agentId)]) {
      line.clients += c.count;
      if (c.stage === "won") line.won += c.count;
    }
    sources.set(c.source, source);
  }
  for (const v of done) of(v.agentId).visits += 1;
  for (const c of contracts) {
    const line = of(c.agentId);
    line.contracts += 1;
    line.soldCents += c.priceCents;
    line.commissionCents += c.commissionCents;
  }
  const lines = [...agents.values()].sort((a, b) => b.soldCents - a.soldCents || b.won - a.won || b.clients - a.clients);
  const sum = (key: Exclude<keyof AgentLine, "agentId">) => lines.reduce((n, l) => n + l[key], 0);
  return { clients: sum("clients"), won: sum("won"), visits: done.length, contracts: contracts.length, soldCents: sum("soldCents"), commissionCents: sum("commissionCents"), sources: [...sources.values()].sort((a, b) => b.clients - a.clients), agents: lines };
}

/** The office's report of a time, and the signed contracts whose commission is still to pay. The dashboard and the phone read the same. */
export async function readReport(store: RealtyStore, appId: string, period: RealtyPeriod, now: Date, timeZone: string): Promise<{ report: Report; owed: RealtyContract[] }> {
  const { from, to } = periodOf(period, now, timeZone);
  const [counts, contracts, signed, visits] = await Promise.all([
    store.leadCounts(appId, from, to),
    store.listContracts({ appId, status: "signed", signedFrom: from, signedTo: to }),
    store.listContracts({ appId, status: "signed" }),
    store.listViewings({ appId, statuses: ["done"], from, to, limit: 5000 }),
  ]);
  const agents = new Map((await Promise.all([...new Set(visits.map((v) => v.leadId))].map((id) => store.getLead(appId, id)))).flatMap((l) => (l ? [[l.id, l.agentId] as const] : [])));
  const report = reportOf(counts, contracts, visits.map((viewing) => ({ viewing, agentId: agents.get(viewing.leadId) ?? null })));
  return { report, owed: signed.filter((c) => c.commissionCents > 0 && c.commissionPaidAt === null) };
}
