import type { Lang } from "@/i18n/config";
import { adminRoleOf } from "../admin/team";
import type { AdminRole } from "../admin/permissions";
import { appLabel } from "../app/label";
import { failureReason } from "../builds/view";
import { formatCents } from "../catalog/money";
import type { DataStore } from "../data/store";
import type { User } from "../data/types";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX } from "../hosted/notify";
import { pushTarget, sendPush } from "../hosted/push";
import { ownerLang } from "../owner/lang";
import type { OwnerPushDeps, OwnerPushMessage } from "../owner/push";
import { mayRead } from "./mail/boxes";
import type { NewMail } from "./mail/sync";
import type { StaffStore } from "./store";
import type { StaffDevice, StaffPushKind } from "./types";
import { staffWord } from "./words";

/**
 * 301 Pushes to the team's phones, through Yallapp Business's own Firebase
 * project as the owners' are. A phone gets the kinds it left on, for the
 * mailboxes it didn't mute, outside its quiet hours; the person must still be
 * on the team when it goes.
 */

export type StaffPushDeps = Pick<OwnerPushDeps, "store" | "now" | "account" | "send" | "capture"> & { staff: StaffStore };

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Whether it's quiet on a phone now, in its own time zone (the team's until it said one); the hours may run past midnight. */
export function isQuiet(device: Pick<StaffDevice, "push">, now: Date): boolean {
  const quiet = device.push?.quiet;
  if (!quiet) return false;
  let clock: string;
  try {
    clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: device.push?.timeZone ?? "Europe/Istanbul" }).format(now);
  } catch {
    return false;
  }
  return quiet.from <= quiet.to ? clock >= quiet.from && clock < quiet.to : clock >= quiet.from || clock < quiet.to;
}

interface Member {
  user: User;
  role: AdminRole;
  devices: StaffDevice[];
}

/** The team's people with a phone that takes pushes. */
export async function pushMembers(deps: Pick<StaffPushDeps, "staff" | "now"> & { store: DataStore }): Promise<Member[]> {
  const byUser = new Map<string, StaffDevice[]>();
  for (const d of await deps.staff.listPushDevices(deps.now)) byUser.set(d.userId, [...(byUser.get(d.userId) ?? []), d]);
  const members: Member[] = [];
  for (const [id, devices] of byUser) {
    const user = await deps.store.getUserById(id);
    const role = user ? await adminRoleOf(deps.store, user) : null;
    if (user && role) members.push({ user, role, devices: devices.filter((d) => d.sessionVersion === user.sessionVersion) });
  }
  return members;
}

interface StaffPush {
  kind: StaffPushKind;
  /** Who may get it, besides being on the team. */
  only?: (member: Member) => boolean;
  mailboxId?: string;
  word: (lang: Lang) => { title: string; body: string };
  data: Record<string, string>;
}

export async function pushToStaff(deps: StaffPushDeps, members: Member[], push: StaffPush): Promise<number> {
  const groups = new Map<Lang, StaffDevice[]>();
  for (const member of members) {
    if (push.only && !push.only(member)) continue;
    for (const d of member.devices) {
      if (d.push?.kinds[push.kind] === false || (push.mailboxId && d.push?.muted.includes(push.mailboxId)) || isQuiet(d, deps.now)) continue;
      const lang = ownerLang(member.user.language, d.language);
      groups.set(lang, [...(groups.get(lang) ?? []), d]);
    }
  }
  let sent = 0;
  for (const [lang, devices] of groups) {
    const text = push.word(lang);
    const message: OwnerPushMessage = { title: clip(text.title, NOTIFICATION_TITLE_MAX), body: clip(text.body, NOTIFICATION_BODY_MAX), data: { ...push.data, type: "staff", kind: push.kind } };
    await deps.capture?.({ to: devices.map((d) => d.id), message });
    if (!deps.account) continue;
    try {
      const result = await (deps.send ?? sendPush)(deps.account, devices.map(pushTarget), message, { now: deps.now });
      for (const token of result.invalidTokens) await deps.staff.clearPushToken(token, null);
      sent += result.sent;
    } catch (error) {
      console.error("[staff-push]", push.kind, error instanceof Error ? error.message : String(error));
    }
  }
  return sent;
}

/** New emails, one push each; more than three in a mailbox at once are one push with their number. */
export async function pushNewMail(deps: StaffPushDeps, fresh: NewMail[]): Promise<void> {
  if (!fresh.length) return;
  const members = await pushMembers(deps);
  if (!members.length) return;
  const people = await deps.staff.listMailboxPeople();
  const { mailbox } = fresh[0]!;
  const only = (m: Member) => mayRead({ id: m.user.id, role: m.role }, mailbox, people);
  if (fresh.length > 3) {
    await pushToStaff(deps, members, { kind: "mail", only, mailboxId: mailbox.id, word: (lang) => ({ title: mailbox.name, body: staffWord(lang, "mails", { count: fresh.length }) }), data: { mailbox_id: mailbox.id } });
    return;
  }
  for (const f of fresh) {
    await pushToStaff(deps, members, {
      kind: "mail",
      only,
      mailboxId: mailbox.id,
      word: (lang) => ({ title: `${f.message.from.name || f.message.from.address} · ${mailbox.name}`, body: [f.message.subject || staffWord(lang, "noSubject"), f.message.snippet].filter(Boolean).join("\n") }),
      data: { mailbox_id: mailbox.id, thread_id: f.thread.id },
    });
  }
}

/** Rows may show a moment after the time they carry: the last seconds wait for the next run. */
const SETTLE_MS = 5_000;
/** News older than this isn't pushed any more (the job was down, or it's the first run). */
const OLD_MS = 2 * 3_600_000;

/**
 * What happened since the last run, pushed once: new clients, payments,
 * builds that didn't finish, apps to publish, alerts and calls. It reads the
 * data instead of hooking into each place, so nothing that sells or builds
 * waits for a push. Nobody's phone: nothing is read.
 */
export async function runStaffNews(deps: StaffPushDeps): Promise<{ sent: number }> {
  const { store, staff } = deps;
  const from = await staff.getCursor("news");
  const to = new Date(deps.now.getTime() - SETTLE_MS);
  if (from && from >= to) return { sent: 0 };
  if (!(await staff.moveCursor("news", from, to)) || !from) return { sent: 0 };
  const members = await pushMembers(deps);
  if (!members.length) return { sent: 0 };
  const since = new Date(Math.max(from.getTime(), to.getTime() - OLD_MS));
  const isNew = (at: Date | null | undefined) => Boolean(at && at > since && at <= to);
  let sent = 0;
  const push = async (p: StaffPush) => (sent += await pushToStaff(deps, members, p));
  const nameOf = async (clientId: string) => {
    const client = await store.getClientById(clientId);
    return (client ? await store.getUserById(client.userId) : null)?.name ?? "";
  };

  const clients = (await store.listNewClients(since)).filter((c) => isNew(c.client.createdAt));
  if (clients.length > 3) await push({ kind: "new_client", word: (lang) => ({ title: staffWord(lang, "clients", { count: clients.length }), body: clients.map((c) => c.user.name).join(", ") }), data: { open: "clients" } });
  else for (const c of clients) await push({ kind: "new_client", word: (lang) => ({ title: staffWord(lang, "client", { name: c.user.name }), body: staffWord(lang, "clientBody") }), data: { client_id: c.client.id } });

  for (const p of (await store.listPaidPlanPaymentsSince(since)).filter((x) => isNew(x.paidAt)).slice(0, 10)) {
    const name = await nameOf(p.clientId);
    await push({ kind: "payment", word: (lang) => ({ title: staffWord(lang, "payment", { amount: formatCents(p.amountCents, p.currency, lang) }), body: name }), data: { client_id: p.clientId } });
  }
  for (const b of (await store.listBuildsSince(new Date(since.getTime() - 86_400_000))).filter((x) => x.status === "failed" && isNew(x.finishedAt)).slice(0, 10)) {
    const app = appLabel(await store.getAppById(b.appId));
    await push({ kind: "build_failed", word: (lang) => ({ title: staffWord(lang, "build"), body: `${app} ${b.versionName}: ${failureReason(b)}` }), data: { build_id: b.id } });
  }
  for (const r of (await store.listManagedPublishingRequests()).filter((x) => isNew(x.readyAt) || isNew(x.requestedAt)).slice(0, 10)) {
    const app = appLabel(await store.getAppById(r.appId));
    const name = await nameOf(r.clientId);
    await push({ kind: "publishing", word: (lang) => ({ title: staffWord(lang, isNew(r.readyAt) ? "publishing" : "publishingAsked", { app }), body: name }), data: { app_id: r.appId } });
  }
  for (const a of (await store.listTeamAlerts({ open: true, limit: 50 })).filter((x) => isNew(x.createdAt)).slice(0, 10)) {
    await push({ kind: "alert", word: () => ({ title: a.title, body: a.detail }), data: { alert_id: a.id } });
  }
  for (const c of (await store.listAccountManagerCalls({ statuses: ["requested"], fromDate: to.toISOString().slice(0, 10), limit: 50 })).filter((x) => isNew(x.createdAt)).slice(0, 10)) {
    await push({ kind: "call", word: (lang) => ({ title: staffWord(lang, "call", { name: c.requesterName }), body: staffWord(lang, "callBody", { date: c.date, time: c.time }) }), data: { call_id: String(c.id) } });
  }
  return { sent };
}
