export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { realtyMoney } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import { REALTY_OPEN_STAGES, REALTY_STAGES, type RealtyLead, type RealtyStage } from "@/lib/realty/types";
import { ImportSheet } from "../import-sheet";
import { Empty, NotRealty, RealtyPage } from "../parts";
import { AddClient } from "./add";
import { Board, type BoardLead } from "./board";
import { leadWhen, wishLine } from "@/lib/realty/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.clients") };
}

const PER_PAGE = 50;
/** A column's cards on the board; the rest are in its list. */
const PER_COLUMN = 40;

/** 310 The office's clients: its numbers now, the board of stages, and a list to search. */
export default async function RealtyClientsPage({ searchParams }: { searchParams: Promise<{ view?: string; stage?: string; agent?: string; q?: string; page?: string }> }) {
  const desk = await realtyPage("messages");
  const text = await dashboardText();
  const { t, lang } = text;
  if (!desk) return <NotRealty title={t("realty.clients")} t={t} />;
  const query = await searchParams;
  const store = await getRealtyStore();
  const app = desk.app.id;
  const [saved, settings] = await Promise.all([store.getSettings(app), settingsOf(desk.app)]);
  const now = new Date();
  const people = await realtyPeople(desk.context);
  const nameOf = new Map(people.map((p) => [p.id, p.name]));
  // Someone who sees only their own never asks for another's.
  const agentId = !desk.all ? (desk.me ?? "") : query.agent === "none" ? null : nameOf.has(query.agent ?? "") ? query.agent! : undefined;
  const search = query.q?.trim().slice(0, 80) ?? "";
  const stage = REALTY_STAGES.find((s) => s === query.stage);
  const asList = query.view === "list" || query.view === "due" || !!search || stage === "lost";
  const due = query.view === "due";
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const dayEnd = new Date(now.getTime() + 24 * 3_600_000);

  const [totals, late, dueNow] = await Promise.all([
    store.countLeads(app, agentId),
    store.countLate(app, new Date(now.getTime() - settings.leads.lateMinutes * 60_000), agentId),
    store.listLeads({ appId: app, agentId, stages: REALTY_OPEN_STAGES, dueBy: dayEnd, perPage: 1 }),
  ]);
  const lists = asList
    ? [await store.listLeads({ appId: app, agentId, search: search || undefined, stages: due ? REALTY_OPEN_STAGES : stage ? [stage] : undefined, dueBy: due ? dayEnd : undefined, page, perPage: PER_PAGE })]
    : await Promise.all(REALTY_STAGES.filter((s) => s !== "lost").map((s) => store.listLeads({ appId: app, agentId, stages: [s], perPage: PER_COLUMN })));
  const items = lists.flatMap((l) => l.items);
  const unitIds = [...new Set(items.flatMap((l) => (l.unitId === null ? [] : [l.unitId])))];
  const units = new Map((await Promise.all(unitIds.map((id) => store.getUnit(app, id)))).flatMap((u) => (u ? [[u.id, u] as const] : [])));

  const card = (l: RealtyLead): BoardLead => {
    const unit = l.unitId === null ? null : units.get(l.unitId);
    const cents = unit?.priceCents ?? l.wish.budgetMaxCents;
    return {
      id: l.id,
      name: l.name,
      stage: l.stage,
      line: unit ? t("realty.unitN", { code: unit.code }) : wishLine(text, l),
      money: cents === null || cents === undefined ? null : realtyMoney(cents, settings.currency, lang, true),
      source: t(`realty.source_${l.source}` as DashKey),
      ...leadWhen(text, l, settings, now),
      agent: desk.all ? (l.agentId ? (nameOf.get(l.agentId) ?? null) : t("realty.nobody")) : null,
    };
  };
  const everyone = Object.values(totals).reduce((a, b) => a + b, 0);
  const link = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(Object.entries({ view: query.view, stage: query.stage, agent: query.agent, q: search }).filter((e): e is [string, string] => !!e[1]));
    for (const [k, v] of Object.entries(patch)) if (v) next.set(k, v);
      else next.delete(k);
    return `/dashboard/realty/clients${next.size ? `?${next}` : ""}`;
  };
  const agentQuery: Record<string, string> = query.agent ? { agent: query.agent } : {};
  const to = (q: Record<string, string>) => `/dashboard/realty/clients?${new URLSearchParams({ ...agentQuery, ...q })}`;
  return (
    <RealtyPage
      title={t("realty.clients")}
      actions={
        <>
          {desk.all ? <ImportSheet what="leads" /> : null}
          <AddClient />
        </>
      }
    >
      {desk.all && !saved ? (
        <p className="rl-card m-0 flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[15px]">
          {t("realty.setUpFirst")}
          <Link href="/dashboard/realty/settings" className="rl-quiet">
            {t("realty.settings")}
          </Link>
        </p>
      ) : null}
      {everyone === 0 && !search ? (
        <Empty title={t("realty.noClients")}>{t("realty.noClientsText")}</Empty>
      ) : (
        <>
          <ul className="rl-stats">
            {(
              [
                ["new", totals.new, to({ view: "list", stage: "new" })],
                ["late", late, to({ view: "list", stage: "new" })],
                ["due", dueNow.total, to({ view: "due" })],
                ["won", totals.won, to({ view: "list", stage: "won" })],
              ] as const
            ).map(([key, value, href]) => (
              <li key={key}>
                <Link href={href} className="rl-card rl-stat" data-late={key === "late" && value > 0 ? "" : undefined}>
                  <b>{value}</b>
                  <span>{t(`realty.stat_${key}` as DashKey)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <form action="/dashboard/realty/clients" role="search" className="min-w-0 flex-[1_1_240px] sm:max-w-[320px]">
              {query.agent ? <input type="hidden" name="agent" value={query.agent} /> : null}
              <input type="search" name="q" defaultValue={search} aria-label={t("realty.searchClients")} placeholder={t("realty.searchClients")} className="input !h-11 !rounded-full" />
            </form>
            <Link href={link({ view: null, stage: null, q: null })} className="rl-chip" aria-current={asList ? undefined : "page"}>
              {t("realty.board")}
            </Link>
            <Link href={link({ view: "list", stage: null })} className="rl-chip" aria-current={asList && !due && !stage ? "page" : undefined}>
              {t("realty.list")}
            </Link>
            <Link href={link({ view: "list", stage: "lost", q: null })} className="rl-chip" aria-current={stage === "lost" ? "page" : undefined}>
              {t("realty.stage_lost")} {totals.lost}
            </Link>
            {desk.all && people.length > 1 ? (
              <details className="relative">
                <summary className="rl-chip list-none">{agentId === undefined ? t("realty.everyone") : agentId === null ? t("realty.nobody") : nameOf.get(agentId)}</summary>
                <div className="rl-card absolute z-10 mt-2 flex max-h-[320px] min-w-[220px] flex-col gap-1 overflow-y-auto p-2 shadow-lg">
                  {[{ id: "", name: t("realty.everyone") }, { id: "none", name: t("realty.nobody") }, ...people].map((p) => (
                    <Link key={p.id} href={link({ agent: p.id || null })} className="rounded-xl px-3 py-2.5 text-[15px] text-(--sp-ink) no-underline hover:bg-(--sp-soft)">
                      <bdi>{p.name}</bdi>
                    </Link>
                  ))}
                </div>
              </details>
            ) : null}
          </div>
          {asList ? (
            <ClientList
              leads={items.map(card)}
              stageName={(s) => t(`realty.stage_${s}` as DashKey)}
              empty={t("realty.noMatch")}
              pages={
                lists[0]!.total > PER_PAGE ? (
                  <nav className="flex gap-2" aria-label={t("realty.pages")}>
                    {page > 1 ? (
                      <Link className="rl-quiet" href={link({ page: String(page - 1) })}>
                        {t("realty.newer")}
                      </Link>
                    ) : null}
                    {page * PER_PAGE < lists[0]!.total ? (
                      <Link className="rl-quiet" href={link({ page: String(page + 1) })}>
                        {t("realty.older")}
                      </Link>
                    ) : null}
                  </nav>
                ) : null
              }
            />
          ) : (
            <Board leads={items.map(card)} totals={totals} />
          )}
        </>
      )}
    </RealtyPage>
  );
}

function ClientList({ leads, stageName, empty, pages }: { leads: BoardLead[]; stageName: (stage: RealtyStage) => string; empty: string; pages: React.ReactNode }) {
  if (leads.length === 0) return <p className="rl-card m-0 px-6 py-10 text-center text-[15px] text-(--sp-muted)">{empty}</p>;
  return (
    <>
      <ul className="rl-card m-0 flex list-none flex-col divide-y divide-(--sp-line) p-0">
        {leads.map((l) => (
          <li key={l.id}>
            <Link href={`/dashboard/realty/clients/${l.id}`} className="grid gap-x-4 gap-y-0.5 px-5 py-3.5 text-(--sp-ink) no-underline hover:bg-(--sp-soft) sm:grid-cols-[1.4fr_1.4fr_1fr_1fr] sm:items-center">
              <b className="text-[16px] break-words">
                <bdi>{l.name}</bdi>
              </b>
              <span className="text-[14px] text-(--sp-muted)">{[l.line, l.money].filter(Boolean).join(" · ")}</span>
              <span className="text-[14px]">
                {stageName(l.stage)}
                {l.agent ? <span className="text-(--sp-muted)"> · {l.agent}</span> : null}
              </span>
              <span className={`text-[14px] sm:text-end ${l.late ? "rl-late" : "text-(--sp-muted)"}`}>{l.when}</span>
            </Link>
          </li>
        ))}
      </ul>
      {pages}
    </>
  );
}
