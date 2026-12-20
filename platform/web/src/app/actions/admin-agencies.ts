"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { APPLICATION_STATUS_LABEL, APPLICATION_STATUSES } from "@/lib/agencies/apply";
import { agencyBalance, agencyBilling, BALANCE_CURRENCY, ledgerEntry, readAdjustment, readTopUp } from "@/lib/agencies/billing";
import { endAgency, setClientAgency } from "@/lib/agencies/service";
import { formatAmount } from "@/lib/billing/prices";
import { loadAgencyTiers, parseOwnDiscount, parseTiersForm } from "@/lib/agencies/tiers";
import { requireAdmin } from "@/lib/auth/session";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { getStore } from "@/lib/data";
import type { AgencyStatus } from "@/lib/data/types";
import { emailLangOf, sendTemplate } from "@/lib/email/send";
import { appUrl } from "@/lib/env";
import { localePath } from "@/i18n/paths";

/**
 * 92 Admin › Agencies: making an account an agency, its name, tier, own
 * discount, status and "don't contact its clients", moving accounts under
 * it or out of it, ending it (its clients become Yallapp's own and are told
 * by email) and the tiers; 92.11 the applications from the resellers page.
 * Each change is in the audit log.
 */

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);
const back = (id: string, query: Record<string, string>) => `/admin/agencies/${id}?${new URLSearchParams(query).toString()}`;

/**
 * An account (found by its owner's email) becomes an agency. 92.11 Made from
 * an application (`application`, from Admin › Agencies › Applications), that
 * application is marked accepted.
 */
export async function makeAgencyAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const email = text(formData, "email", 191).toLowerCase();
  const name = text(formData, "name", 120);
  const from = text(formData, "application", 36);
  const tiers = await loadAgencyTiers(store);
  const tier = tiers.find((t) => t.key === formData.get("tier"))?.key ?? tiers[0]!.key;
  // Back to the form with what was typed (and the application it came from).
  const again = (error: string) => `/admin/agencies?${new URLSearchParams({ error, email, ...(name ? { name } : {}), ...(from ? { from } : {}) }).toString()}#make`;
  if (!name) redirect(again("name"));
  const user = email ? await store.getUserByEmail(email) : null;
  const client = user ? await store.getClientByUserId(user.id) : null;
  if (!client) redirect(again("no-account"));
  if (client.agencyId) redirect(again("is-client"));
  const agency = await store.createAgency({ clientId: client.id, name, status: "active", tier, discountBp: null, noContact: false }, now);
  if (!agency) redirect(again("taken"));
  await recordAudit({ actor: admin, action: "agency.make", target: { type: "agency", id: agency.id }, clientId: client.id, summary: `Made ${email} the agency ${name} (${tier})`, after: { name, tier } }, { store, now });
  const application = from ? await store.getAgencyApplication(from) : null;
  if (application && application.status !== "accepted" && (await store.setAgencyApplicationStatus(application.id, { status: "accepted", by: admin.email }, now))) {
    await recordAudit(
      {
        actor: admin,
        action: "agency.application",
        target: { type: "agency_application", id: application.id },
        clientId: client.id,
        summary: `Accepted ${application.agencyName}'s application: made it the agency ${name}`,
        before: { status: application.status },
        after: { status: "accepted", agencyId: agency.id },
      },
      { store, now },
    );
  }
  revalidatePath("/admin/agencies", "layout");
  redirect(back(agency.id, { done: "made" }));
}

/** 92.11 An application from the resellers page: our team contacted them, accepted it, declined it, or put it back to new. */
export async function setAgencyApplicationStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const application = await store.getAgencyApplication(text(formData, "id", 36));
  const show = text(formData, "show", 16);
  const list = (query: Record<string, string>) => `/admin/agencies/applications?${new URLSearchParams({ ...(show ? { show } : {}), ...query }).toString()}`;
  if (!application) redirect(list({ error: "not_found" }));
  const status = APPLICATION_STATUSES.find((s) => s === formData.get("status"));
  if (!status) redirect(list({ error: "status" }));
  if (status !== application.status) {
    await store.setAgencyApplicationStatus(application.id, { status, by: admin.email }, now);
    await recordAudit(
      {
        actor: admin,
        action: "agency.application",
        target: { type: "agency_application", id: application.id },
        summary: `${application.agencyName}'s application (${application.email}): ${APPLICATION_STATUS_LABEL[status].toLowerCase()}`,
        before: { status: application.status },
        after: { status },
      },
      { store, now },
    );
  }
  revalidatePath("/admin/agencies", "layout");
  redirect(`${list({ done: status })}#application-${application.id}`);
}

/** The agency's name, tier, own discount, status (active or paused) and "don't contact its clients". */
export async function saveAgencyAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const agency = await store.getAgency(text(formData, "id", 36));
  if (!agency || agency.status === "ended") redirect("/admin/agencies");
  const tiers = await loadAgencyTiers(store);
  const name = text(formData, "name", 120);
  if (!name) redirect(back(agency.id, { error: "name" }));
  const discount = parseOwnDiscount(formData.get("discount"));
  if (!discount.ok) redirect(back(agency.id, { error: "discount" }));
  const status: AgencyStatus = formData.get("status") === "suspended" ? "suspended" : "active";
  const patch = {
    name,
    tier: tiers.find((t) => t.key === formData.get("tier"))?.key ?? agency.tier,
    discountBp: discount.discountBp,
    status,
    noContact: formData.get("noContact") === "on",
    // 92.8 White label on a tier where it is paid for (included tiers have it anyway).
    whiteLabelOn: formData.get("whiteLabelOn") === "on",
    // 92.9 Its domain is set up on our proxy (host.webek.org, with its certificate): served from now on.
    domainLive: Boolean(agency.domain) && formData.get("domainLive") === "on",
  };
  await store.updateAgency(agency.id, patch, now);
  await recordAudit(
    {
      actor: admin,
      action: "agency.edit",
      target: { type: "agency", id: agency.id },
      clientId: agency.clientId,
      summary: `Changed the agency ${name}`,
      before: { name: agency.name, tier: agency.tier, discountBp: agency.discountBp, status: agency.status, noContact: agency.noContact, whiteLabelOn: agency.whiteLabelOn === true, domainLive: agency.domainLive === true },
      after: patch,
    },
    { store, now },
  );
  revalidatePath("/admin/agencies", "layout");
  redirect(back(agency.id, { done: "saved" }));
}

/** An account (by its owner's email) moves under the agency. */
export async function moveClientToAgencyAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const agency = await store.getAgency(text(formData, "id", 36));
  if (!agency) redirect("/admin/agencies");
  const email = text(formData, "email", 191).toLowerCase();
  const user = email ? await store.getUserByEmail(email) : null;
  const client = user ? await store.getClientByUserId(user.id) : null;
  if (!client) redirect(back(agency.id, { error: "no-account", email }));
  if (await store.getAgencyByClient(client.id)) redirect(back(agency.id, { error: "is-agency", email }));
  const result = await setClientAgency(store, client.id, agency.id, now);
  if (result !== "ok") redirect(back(agency.id, { error: result, email }));
  await recordAudit({ actor: admin, action: "agency.client_move", target: { type: "client", id: client.id }, clientId: client.id, summary: `Moved ${email} under ${agency.name}`, before: { agencyId: client.agencyId ?? null }, after: { agencyId: agency.id } }, { store, now });
  revalidatePath("/admin/agencies", "layout");
  redirect(back(agency.id, { done: "moved", email }));
}

/** An account leaves the agency: it is Yallapp's own client again. */
export async function removeClientFromAgencyAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const agency = await store.getAgency(text(formData, "id", 36));
  if (!agency) redirect("/admin/agencies");
  const client = await store.getClientById(text(formData, "clientId", 36));
  if (!client || client.agencyId !== agency.id) redirect(back(agency.id, { error: "not_found" }));
  await setClientAgency(store, client.id, null, now);
  const user = await store.getUserById(client.userId);
  await recordAudit({ actor: admin, action: "agency.client_remove", target: { type: "client", id: client.id }, clientId: client.id, summary: `Took ${user?.email ?? client.id} out of ${agency.name}`, before: { agencyId: agency.id }, after: { agencyId: null } }, { store, now });
  revalidatePath("/admin/agencies", "layout");
  redirect(back(agency.id, { done: "removed" }));
}

/**
 * Ends the agency (the team types its name to confirm): its clients become
 * Yallapp's own and pay us from their next renewal (the owner's decision of
 * 19 December 2026); each one is told by email.
 */
export async function endAgencyAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const agency = await store.getAgency(text(formData, "id", 36));
  if (!agency || agency.status === "ended") redirect("/admin/agencies");
  if (text(formData, "confirm", 120) !== agency.name) redirect(back(agency.id, { error: "confirm" }));
  const clients = await endAgency(store, agency, now);
  await recordAudit({ actor: admin, action: "agency.end", target: { type: "agency", id: agency.id }, clientId: agency.clientId, summary: `Ended the agency ${agency.name}: ${clients.length} clients moved to Yallapp`, before: { status: agency.status }, after: { status: "ended" } }, { store, now });
  for (const client of clients) {
    const user = await store.getUserById(client.userId);
    if (!user) continue;
    const lang = emailLangOf(user);
    await sendTemplate("agency_ended", user.email, { name: user.name, agency: agency.name, dashboard_url: `${appUrl()}${localePath(lang, "/dashboard")}` }, { lang }).catch((error: unknown) =>
      console.error("[mail] the agency-ended email failed", error instanceof Error ? error.message : String(error)),
    );
  }
  revalidatePath("/admin/agencies", "layout");
  redirect(back(agency.id, { done: "ended", count: String(clients.length) }));
}

/** The tiers: each one's name, discount and white label. */
export async function saveAgencyTiersAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const before = await loadAgencyTiers(store);
  const parsed = parseTiersForm(Object.fromEntries(formData));
  if (!parsed.ok) redirect(`/admin/agencies/tiers?${new URLSearchParams({ error: parsed.error }).toString()}`);
  await store.setPlatformSetting("agencyTiers", { tiers: parsed.tiers }, admin.email, now);
  clearPlatformSettingsCache();
  await recordAudit({ actor: admin, action: "agency.tiers", target: { type: "setting", id: "agencyTiers" }, summary: `Agency tiers: ${parsed.tiers.map((t) => `${t.name} ${t.discountBp / 100}%`).join(", ")}`, before, after: parsed.tiers }, { store, now });
  revalidatePath("/admin/agencies", "layout");
  redirect("/admin/agencies/tiers?done=saved");
}

/**
 * 92.5 How agencies may pay for their clients' plans: each app by card,
 * and from a balance (the owner's decision: both built, the team chooses).
 */
export async function saveAgencyBillingAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const before = await agencyBilling(store);
  const after = { perApp: formData.get("perApp") === "on", balance: formData.get("balance") === "on" };
  await store.setPlatformSetting("agencyBilling", after, admin.email, now);
  clearPlatformSettingsCache();
  await recordAudit({ actor: admin, action: "agency.billing", target: { type: "setting", id: "agencyBilling" }, summary: `Agencies pay: ${after.perApp ? "each app by card" : "not by card"}, ${after.balance ? "from a balance" : "no balance"}`, before, after }, { store, now });
  revalidatePath("/admin/agencies", "layout");
  redirect("/admin/agencies/tiers?done=billing");
}

/** 92.5 A bank transfer the agency made into Yallapp's account: its balance goes up. */
export async function recordAgencyTopUpAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const agency = await store.getAgency(text(formData, "id", 36));
  if (!agency || agency.status === "ended") redirect("/admin/agencies");
  const amount = readTopUp(text(formData, "amount", 20));
  const reference = text(formData, "reference", 120);
  if (amount === null) redirect(back(agency.id, { error: "topup" }));
  if (!reference) redirect(back(agency.id, { error: "reference" }));
  const entry = ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: amount, note: `Bank transfer ${reference}`, createdBy: admin.email, createdAt: now });
  await store.addAgencyLedgerEntry(entry);
  await recordAudit({ actor: admin, action: "agency.topup", target: { type: "agency", id: agency.id }, clientId: agency.clientId, summary: `Recorded a bank top-up of ${formatAmount(amount, BALANCE_CURRENCY)} for ${agency.name} (${reference})`, after: { amountCents: amount, reference } }, { store, now });
  revalidatePath(`/admin/agencies/${agency.id}`);
  redirect(back(agency.id, { done: "topup" }));
}

/** 92.5 The team corrects an agency's balance (up or down), with the reason the agency reads. Never below zero. */
export async function adjustAgencyBalanceAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("agencies.manage");
  const store = await getStore();
  const now = new Date();
  const agency = await store.getAgency(text(formData, "id", 36));
  if (!agency || agency.status === "ended") redirect("/admin/agencies");
  const amount = readAdjustment(text(formData, "amount", 20));
  const reason = text(formData, "reason", 200);
  if (amount === null) redirect(back(agency.id, { error: "adjust" }));
  if (!reason) redirect(back(agency.id, { error: "reason" }));
  const balance = await agencyBalance(store, agency.id);
  if (balance + amount < 0) redirect(back(agency.id, { error: "below" }));
  await store.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "adjust", amountCents: amount, note: reason, createdBy: admin.email, createdAt: now }));
  await recordAudit({ actor: admin, action: "agency.adjust", target: { type: "agency", id: agency.id }, clientId: agency.clientId, summary: `Changed ${agency.name}'s balance by ${formatAmount(amount, BALANCE_CURRENCY)}: ${reason}`, before: { balanceCents: balance }, after: { balanceCents: balance + amount } }, { store, now });
  revalidatePath(`/admin/agencies/${agency.id}`);
  redirect(back(agency.id, { done: "adjust" }));
}
