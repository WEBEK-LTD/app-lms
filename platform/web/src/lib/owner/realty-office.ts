import type { DashKey } from "@/i18n/dashboard";
import { utcToLocal } from "../bookings/time";
import { AHEAD_DAYS, paymentsState, readContracts } from "../realty/contracts";
import { realtyMoney } from "../realty/pricing";
import { readReport, REALTY_PERIODS } from "../realty/report";
import { REALTY_CONTRACT_STATUSES, REALTY_UNIT_STATUSES, type RealtyContract, type RealtyUnit, type RealtyUnitStatus } from "../realty/types";
import { unitDetails, unitName } from "../realty/words";
import { teamCan } from "../team/permissions";
import { intParam, invalid, notAllowed, notFound, pageJson, paging, type OwnerContext, type OwnerResult } from "./http";
import { workOf, type Work } from "./realty";
import { mine } from "./realty-desk";

/**
 * 310.5 The rest of a real estate company on a phone, to read: its projects
 * and what is free in them, its contracts with their payments, and (for
 * whoever has the office's settings) its reports. The numbers are the
 * dashboard's own (lib/realty/contracts.ts, report.ts).
 */

const count = (units: RealtyUnit[]) => Object.fromEntries(REALTY_UNIT_STATUSES.map((s) => [s, units.filter((u) => u.status === s).length])) as Record<RealtyUnitStatus, number>;
const picture = (ctx: OwnerContext, id: string | null | undefined) => (id ? `${ctx.deps.baseUrl}/api/v1/assets/${id}` : null);
const money = (w: Work, cents: number, short = false) => realtyMoney(cents, w.settings.currency, w.text.lang, short);
/** A day of the calendar ("2027-01-15"), written out. */
const dayText = (w: Work, day: string) => w.text.date(new Date(`${day}T12:00:00Z`), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Whoever keeps the projects sees them all; an agent, what the app shows. */
const keeps = (ctx: OwnerContext, w: Work) => teamCan(ctx.access, "catalog", w.app.id);

async function shownOf(ctx: OwnerContext, w: Work) {
  const [projects, units] = await Promise.all([w.realty.listProjects(w.app.id), w.realty.listUnits({ appId: w.app.id })]);
  if (keeps(ctx, w)) return { projects, units };
  const shown = projects.filter((p) => p.status === "published");
  const ids = new Set(shown.map((p) => p.id));
  return { projects: shown, units: units.filter((u) => u.active && (u.projectId === null || ids.has(u.projectId))) };
}

export async function listProjects(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const { projects, units } = await shownOf(ctx, w);
  return {
    status: 200,
    body: {
      items: projects.map((p) => ({
        id: p.id,
        name: p.name,
        city: p.city,
        status: p.status,
        status_label: w.text.t(`realty.project_${p.status}` as DashKey),
        photo_url: picture(ctx, p.photos[0] ?? p.picture),
        units: count(units.filter((u) => u.projectId === p.id)),
      })),
      // For the form of a new unit.
      currency: w.settings.currency,
      area_unit: w.settings.areaUnit,
      // What is sold or rented one by one, outside the projects.
      properties: count(units.filter((u) => u.projectId === null)),
    },
  };
}

/** `project`: its ID, or `none` for the properties outside projects. */
export async function listUnits(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const { t } = w.text;
  const page = paging(ctx.req.query);
  const { query } = ctx.req;
  const { projects, units } = await shownOf(ctx, w);
  const asked = query.get("project");
  const projectId = asked === "none" ? null : asked ? intParam(asked) : undefined;
  if (projectId && !projects.some((p) => p.id === projectId)) throw notFound();
  const status = query.get("status") || "all";
  if (status !== "all" && !(REALTY_UNIT_STATUSES as readonly string[]).includes(status)) throw invalid({ status: "The request isn't valid." });
  const q = query.get("q")?.trim().toLowerCase();
  const all = units.filter((u) => (projectId === undefined || u.projectId === projectId) && (!q || [u.code, u.title, u.city].some((x) => x?.toLowerCase().includes(q))));
  const found = status === "all" ? all : all.filter((u) => u.status === status);
  const shown = found.slice(page.offset, page.offset + page.perPage);
  const models = await w.realty.listModels(w.app.id);
  const about = { projectOf: new Map(projects.map((p) => [p.id, p.name])), models, areaUnit: w.settings.areaUnit };
  const leads = new Map((await Promise.all([...new Set(shown.flatMap((u) => (u.leadId === null ? [] : [u.leadId])))].map((id) => w.realty.getLead(w.app.id, id)))).flatMap((l) => (l && mine(w, l) ? [[l.id, l] as const] : [])));
  return {
    status: 200,
    body: {
      ...pageJson(page, found.length),
      counts: count(all),
      items: shown.map((u) => {
        const lead = u.leadId === null ? null : leads.get(u.leadId);
        const photo = u.photos[0] ?? models.find((m) => m.id === u.modelId)?.photos[0];
        return {
          id: u.id,
          code: u.code,
          title: unitName(w.text, u),
          line: unitDetails(w.text, u, about),
          price: u.priceCents === null ? null : money(w, u.priceCents),
          status: u.status,
          status_label: t(`realty.unit_${u.status}` as DashKey),
          purpose_label: t(`realty.purpose_${u.purpose}`),
          photo_url: picture(ctx, photo),
          // Who has it, only when they are this person's to see.
          client: lead ? { id: lead.id, name: lead.name } : null,
        };
      }),
    },
  };
}

const placeOf = (c: Pick<RealtyContract, "unit" | "project">) => [c.unit, c.project].filter(Boolean).join(" · ");

export async function listContracts(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const { t } = w.text;
  const page = paging(ctx.req.query);
  const asked = ctx.req.query.get("status") || "all";
  const status = REALTY_CONTRACT_STATUSES.find((s) => s === asked);
  if (!status && asked !== "all") throw invalid({ status: "The request isn't valid." });
  const today = utcToLocal(w.now, w.settings.timeZone).date;
  const { all, of, payments, lateCents, soonCents } = await readContracts(w.realty, w.app.id, w.agentId, today);
  // As the dashboard: a cancelled one is under its own filter only.
  const found = all.filter((c) => (status ? c.status === status : c.status !== "cancelled"));
  return {
    status: 200,
    body: {
      ...pageJson(page, found.length),
      counts: Object.fromEntries(REALTY_CONTRACT_STATUSES.map((s) => [s, all.filter((c) => c.status === s).length])),
      due_soon: money(w, soonCents, true),
      due_days: AHEAD_DAYS,
      late: lateCents > 0 ? money(w, lateCents, true) : null,
      payments: payments.slice(0, 100).map((p) => {
        const c = of.get(p.contractId)!;
        return { id: p.id, contract_id: c.id, client: c.clientName, unit: placeOf(c), amount: money(w, p.amountCents), day: dayText(w, p.dueOn), late: p.dueOn < today };
      }),
      items: found.slice(page.offset, page.offset + page.perPage).map((c) => ({
        id: c.id,
        number: c.number,
        client: c.clientName,
        unit: placeOf(c),
        price: money(w, c.priceCents),
        status: c.status,
        status_label: t(`realty.contract_${c.status}` as DashKey),
        agent: w.all && c.agentId ? (w.nameOf.get(c.agentId) ?? t("realty.someone")) : null,
      })),
    },
  };
}

export async function getContract(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  return { status: 200, body: await contractDetail(w, intParam(params.contract_id)) };
}

export async function contractDetail(w: Work, id: number) {
  const { t, date } = w.text;
  const c = await w.realty.getContract(w.app.id, id);
  if (!c || !mine(w, c)) throw notFound();
  const [payments, lead] = await Promise.all([w.realty.listInstalments({ appId: w.app.id, contractId: c.id }), c.leadId === null ? null : w.realty.getLead(w.app.id, c.leadId)]);
  const today = utcToLocal(w.now, w.settings.timeZone).date;
  const state = paymentsState(payments, today);
  const signed = c.status === "signed";
  const open = c.status === "draft" || c.status === "sent";
  return {
    id: c.id,
    number: c.number,
    status: c.status,
    status_label: t(`realty.contract_${c.status}` as DashKey),
    client: c.clientName,
    phone: c.clientPhone,
    lead_id: lead && mine(w, lead) ? lead.id : null,
    unit: placeOf(c),
    place: c.place,
    area: c.area === null ? null : t(`realty.area_${w.settings.areaUnit}`, { area: c.area }),
    price: money(w, c.priceCents),
    signed: signed && c.signedAt ? t(c.signed?.by === "app" ? "realty.signedInApp" : "realty.signedOnPaper", { name: c.signed?.name ?? c.clientName, day: date(c.signedAt, { day: "numeric", month: "long", year: "numeric", timeZone: w.settings.timeZone }) }) : null,
    // What was received, once it is signed.
    paid: signed ? money(w, state.paidCents) : null,
    left: signed ? money(w, state.leftCents) : null,
    late: signed && state.late ? money(w, state.lateCents) : null,
    paid_percent: signed && c.priceCents > 0 ? Math.round((state.paidCents / c.priceCents) * 100) : 0,
    payments: payments.map((p) => ({
      id: p.id,
      label: p.seq === 0 ? t("realty.downPayment") : t("realty.instalmentN", { n: p.seq }),
      day: dayText(w, p.dueOn),
      amount: money(w, p.amountCents),
      paid: p.paidAt !== null,
      late: signed && p.paidAt === null && p.dueOn < today,
    })),
    commission:
      c.commissionCents > 0 && c.status !== "cancelled"
        ? { amount: money(w, c.commissionCents), agent: c.agentId ? (w.nameOf.get(c.agentId) ?? t("realty.someone")) : null, paid: c.commissionPaidAt !== null, says: t(c.commissionPaidAt ? "realty.commissionPaid" : signed ? "realty.commissionDue" : "realty.commissionAfter") }
        : null,
    terms: c.terms,
    // What this person can do with it now.
    can: [
      ...(open ? ["edit", "sign", "cancel"] : []),
      ...(c.status === "draft" && lead && mine(w, lead) && lead.userId !== null ? ["send"] : []),
      ...(signed && w.all ? ["cancel", "pay"] : []),
      ...(signed && w.all && c.commissionCents > 0 ? [c.commissionPaidAt ? "commission_unpaid" : "commission_paid"] : []),
    ],
  };
}

/** The office's own: whoever sees only their clients has none (403). */
export async function report(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  if (!w.all) throw notAllowed();
  const { t } = w.text;
  const asked = ctx.req.query.get("period") || "month";
  const period = REALTY_PERIODS.find((p) => p === asked);
  if (!period) throw invalid({ period: "The request isn't valid." });
  const { report: r, owed } = await readReport(w.realty, w.app.id, period, w.now, w.settings.timeZone);
  const who = (id: string | null) => (id === null ? t("realty.nobody") : (w.nameOf.get(id) ?? t("realty.someone")));
  return {
    status: 200,
    body: {
      period,
      clients: r.clients,
      visits: r.visits,
      contracts: r.contracts,
      sold: money(w, r.soldCents, true),
      agents: r.agents.map((a) => ({ name: who(a.agentId), clients: a.clients, visits: a.visits, contracts: a.contracts, sold: money(w, a.soldCents, true), commission: money(w, a.commissionCents) })),
      sources: r.sources.map((s) => ({ source: s.source, label: t(`realty.source_${s.source}` as DashKey), clients: s.clients, won: s.won })),
      commissions: owed.slice(0, 100).map((c) => ({ contract_id: c.id, agent: who(c.agentId), about: [placeOf(c), c.clientName].filter(Boolean).join(" · "), amount: money(w, c.commissionCents) })),
    },
  };
}
