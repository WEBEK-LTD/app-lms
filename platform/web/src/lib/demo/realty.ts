import type { App, HostedUser } from "../data/types";
import { addDays, localToUtc, utcToLocal } from "../bookings/time";
import { monthsAfter, paymentsOf } from "../realty/contracts";
import { startingTerms, writeContract } from "../realty/contract-flow";
import { addLead, chooseUnit, moveLead, removeLead, type Deps } from "../realty/leads";
import { makeRealtySamples, saveRealtyPhoto } from "../realty/samples";
import { startingSettings } from "../realty/settings";
import type { RealtyStore } from "../realty/store";
import type { RealtyContract, RealtyLead, RealtyProject, RealtySettings, RealtyUnit } from "../realty/types";
import { bookViewing } from "../realty/viewings";
import { DEMO_RETENTION_HOURS, DEMO_SIGN_IN, DEMO_USER_NAME } from "./constants";
import type { PictureDeps } from "./picture-assets";

/**
 * 310.7 Nasma, the real estate company's demo: the project its template
 * starts, with the sample projects and properties (lib/realty/samples.ts), so
 * that a project started from the template gets the homes the demo shows. The
 * demo number has its own day there, put back by the daily job: an apartment
 * bought in instalments, a contract to read and sign, a visit tomorrow and
 * two homes kept. The office, its people and its figures are fictional.
 */

export const REALTY_DEMO_CURRENCY = "EGP";
const ZONE = "Africa/Cairo";
const TERMS = "The homes in this contract are part of a demo. Signing it buys nothing.\nThe buyer takes the home on the handover date.\nEach instalment is paid on its day.";

export const REALTY_VISITOR = {
  /** Bought: the apartment it pays for, and how many payments it has made. */
  bought: { unit: "1002", paid: 2 },
  /** Waiting to be signed in the app. */
  toSign: { unit: "V3" },
  visit: { days: 1, time: "17:00", note: "With the family" },
  saved: ["1101", "R-103"],
} as const;

export const NASMA_OFFICE = { name: "Nasma", city: "New Cairo", address: "Garden Street, New Cairo" } as const;

/** The office's settings, projects and properties; the ones it has already are left alone. */
export async function syncRealtyDemo(deps: PictureDeps & { contact: { whatsapp: string; email: string } }, realty: RealtyStore, clientId: string, app: App): Promise<void> {
  const saved = await realty.getSettings(app.id);
  const settings: RealtySettings = {
    ...(saved ?? startingSettings(app, ZONE)),
    ...NASMA_OFFICE,
    currency: REALTY_DEMO_CURRENCY,
    timeZone: ZONE,
    phone: null,
    whatsapp: deps.contact.whatsapp,
    email: deps.contact.email,
    // Visits on every day, and nobody's phone rings for them.
    leads: { assign: "manual", agents: [], lateMinutes: 30 },
    viewings: { on: true, opens: "10:00", closes: "20:00", closedDays: [], minutes: 60, atOnce: 50, daysAhead: 21 },
    contracts: { terms: TERMS, commissionPercent: 2.5 },
  };
  if (JSON.stringify(saved) !== JSON.stringify(settings)) await realty.saveSettings(app.id, settings, deps.now);
  await makeRealtySamples({ realty, app, now: deps.now, lang: "en", sample: false, photo: (name) => saveRealtyPhoto(deps, { clientId }, name, "product_image") });
}

/** Its state again: from which day, how much of it is paid, and whose. */
async function putContract({ store, now }: Deps, contract: RealtyContract, lead: RealtyLead, as: { status: "sent" | "signed"; startsOn: string; paid: number }): Promise<void> {
  const { appId, id } = contract;
  for (const p of await store.listInstalments({ appId, contractId: id })) if (p.paidAt) await store.payInstalment(appId, p.id, null);
  const signedAt = as.status === "signed" ? localToUtc(as.startsOn, "12:00", ZONE) : null;
  await store.moveContract(appId, id, ["draft", "sent", "signed", "cancelled"], { status: as.status, leadId: lead.id, startsOn: as.startsOn, sentAt: signedAt ?? now, signedAt, signed: signedAt ? { by: "app", name: DEMO_USER_NAME } : null }, now, paymentsOf({ ...contract, startsOn: as.startsOn }));
  for (const p of (await store.listInstalments({ appId, contractId: id })).slice(0, as.paid)) await store.payInstalment(appId, p.id, localToUtc(p.dueOn, "12:00", ZONE));
}

/**
 * What visitors asked goes after a day, and the demo number's own homes,
 * visit and contracts are as they were, dated from today. Returns how many
 * clients were deleted.
 */
export async function seedRealtyVisitor(realty: RealtyStore, app: App, user: HostedUser, now: Date): Promise<number> {
  const settings = (await realty.getSettings(app.id)) ?? startingSettings(app, ZONE);
  const deps: Deps = { store: realty, now, by: null };
  const today = utcToLocal(now, ZONE).date;
  const before = now.getTime() - DEMO_RETENTION_HOURS * 3_600_000;
  let deleted = 0;
  // The demo number's own rows start over each time; anyone else's after a day. A page at a time, as each is gone once read.
  for (let page = 1; ; ) {
    const { items } = await realty.listLeads({ appId: app.id, page, perPage: 100 });
    const old = items.filter((l) => l.userId === user.id || l.createdAt.getTime() < before);
    for (const l of old) await removeLead(deps, app.id, l.id);
    deleted += old.filter((l) => !l.sample).length;
    if (items.length < 100) break;
    if (old.length === 0) page += 1;
  }

  const [projects, units, contracts] = await Promise.all([realty.listProjects(app.id), realty.listUnits({ appId: app.id }), realty.listContracts({ appId: app.id })]);
  const unitOf = (code: string) => units.find((u) => u.code === code) ?? null;
  const lead = async (unit: RealtyUnit) => {
    const { lead: made } = await addLead(deps, { appId: app.id, name: DEMO_USER_NAME, phone: DEMO_SIGN_IN.e164, source: "app", userId: user.id, agentId: null, wish: { purpose: "sale", bedrooms: 3 }, sample: true }, settings, new Set());
    // Free again first, whoever had it: a home bought stays sold when its client goes.
    const has = (await realty.getUnit(app.id, unit.id))!;
    if (has.leadId === null && has.status !== "available") await realty.moveUnit(app.id, unit.id, { statuses: ["held", "reserved", "sold"], leadId: null }, { status: "available", leadId: null }, now);
    await chooseUnit(deps, app.id, made.id, unit.id);
    return (await realty.getLead(app.id, made.id))!;
  };
  const contractFor = async (code: string, as: Parameters<typeof putContract>[3]): Promise<RealtyLead | null> => {
    const unit = unitOf(code);
    if (!unit) return null;
    const who = await lead(unit);
    const project: RealtyProject | null = projects.find((p) => p.id === unit.projectId) ?? null;
    await moveLead(deps, app.id, who.id, as.status === "signed" ? "won" : "negotiation");
    const models = unit.projectId === null ? [] : await realty.listModels(app.id, unit.projectId);
    const contract = contracts.find((c) => c.unitId === unit.id && c.status !== "cancelled") ?? (await writeContract(deps, (await realty.getLead(app.id, who.id))!, (await realty.getUnit(app.id, unit.id))!, { project, area: unit.area ?? models.find((m) => m.id === unit.modelId)?.area ?? null }, { ...startingTerms(unit, project, settings, as.startsOn), terms: settings.contracts.terms }));
    if (contract) await putContract(deps, contract, who, as);
    return who;
  };
  const { bought, toSign, visit, saved } = REALTY_VISITOR;
  // Four months in: the first payment and an instalment made, the next in two months.
  await contractFor(bought.unit, { status: "signed", startsOn: monthsAfter(addDays(today, 3), -4), paid: bought.paid });
  const open = await contractFor(toSign.unit, { status: "sent", startsOn: addDays(today, 14), paid: 0 });
  const tower = projects.find((p) => p.view === "picture") ?? projects[0];
  if (open && tower) await bookViewing({ ...deps, by: "demo" }, open, { unitId: null, projectId: tower.id, what: tower.name, at: localToUtc(addDays(today, visit.days), visit.time, ZONE), note: visit.note, userId: user.id, lang: "en", status: "confirmed" }, settings);
  const keep = saved.flatMap((code) => unitOf(code)?.id ?? []);
  for (const id of await realty.listSaved(app.id, user.id)) if (!keep.includes(id)) await realty.setSaved(app.id, user.id, id, false, now);
  for (const id of keep) await realty.setSaved(app.id, user.id, id, true, now);
  return deleted;
}
