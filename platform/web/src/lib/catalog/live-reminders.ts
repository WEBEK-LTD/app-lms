import type { Lang } from "@/i18n/config";
import { appLang } from "../bookings/reschedule";
import type { DataStore } from "../data/store";
import type { App, HostedDevice, StoreLive, StoreLiveReminder } from "../data/types";
import { appMayNotify } from "../hosted/auto-notifications";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX, serviceAccountOf } from "../hosted/notify";
import { pushTarget, sendPush } from "../hosted/push";
import { LIVE_LIMITS, liveStatus } from "./lives";

/**
 * 289.17 "Remind me": when the owner presses Go live, each customer who
 * asked is told once, in their inbox and on their phones that allow offers
 * and news, in their phone's language when we write it (else the app's).
 * When the owner cancels a live before it went live, they are told in their
 * inbox only (no push), and never reminded. Go live and Cancel start this
 * for their live at once; the frequent job (every 5 minutes) finishes what
 * is left. Each reminder is taken by one run (`notified_at`), so two runs at
 * once tell no one twice. A live that was never put live tells no one.
 */

export interface LiveReminderDeps {
  store: DataStore;
  key: Buffer;
  now: Date;
  send?: typeof sendPush;
  /** The lives looked at in one run (of each kind), and the reminders of each. */
  lives?: number;
  perLive?: number;
}

export interface LiveReminderResult {
  /** The lives whose customers were told. */
  lives: number;
  /** The customers told it is on (inbox), and the phones that got the push. */
  told: number;
  phones: number;
  /** The customers told it was cancelled (inbox only). */
  cancelled: number;
}

/** The reminder's words. The shop's name and the live's title are the owner's own. */
export const LIVE_REMINDER_TEXT: Record<Lang, (values: { shop: string; title: string }) => { title: string; body: string }> = {
  en: ({ shop, title }) => ({ title: `Live now: ${title}`, body: `${shop} is live. Tap to watch and shop the products.` }),
  ar: ({ shop, title }) => ({ title: `مباشر الآن: ${title}`, body: `${shop} يبث الآن مباشرةً. اضغط لتشاهد البث وتتسوّق المنتجات.` }),
  tr: ({ shop, title }) => ({ title: `Şimdi canlı: ${title}`, body: `${shop} şu anda canlı yayında. İzlemek ve ürünleri almak için dokunun.` }),
};

/** The inbox notice of a cancelled live. */
export const LIVE_CANCELLED_TEXT: Record<Lang, (values: { shop: string; title: string }) => { title: string; body: string }> = {
  en: ({ shop, title }) => ({ title: `Live cancelled: ${title}`, body: `${shop} cancelled this live. You can still shop its products.` }),
  ar: ({ shop, title }) => ({ title: `أُلغي البث: ${title}`, body: `ألغى ${shop} هذا البث. ما زال بإمكانك تسوّق منتجاته.` }),
  tr: ({ shop, title }) => ({ title: `Canlı yayın iptal edildi: ${title}`, body: `${shop} bu canlı yayını iptal etti. Ürünlerini yine de alabilirsiniz.` }),
};

function langOf(devices: HostedDevice[], fallback: Lang): Lang {
  const lang = devices.find((d) => d.language === "en" || d.language === "ar" || d.language === "tr")?.language;
  return (lang as Lang | undefined) ?? fallback;
}

const none = (): LiveReminderResult => ({ lives: 0, told: 0, phones: 0, cancelled: 0 });

function add(out: LiveReminderResult, more: LiveReminderResult): void {
  out.lives += more.lives;
  out.told += more.told;
  out.phones += more.phones;
  out.cancelled += more.cancelled;
}

/** The frequent job's part: the lives put live in the last 12 hours (still on) and those cancelled then, their waiting reminders sent. */
export async function runLiveReminders(deps: LiveReminderDeps): Promise<LiveReminderResult> {
  const { store, now } = deps;
  const out = none();
  const from = new Date(now.getTime() - LIVE_LIMITS.hours * 3_600_000);
  const lives = [...(await store.listStoreLivesStarted(from, now, deps.lives ?? 50)), ...(await store.listStoreLivesCancelled(from, now, deps.lives ?? 50))];
  const apps = new Map<string, App | null>();
  for (const live of lives) {
    add(out, await tellLive(deps, live, apps));
  }
  return out;
}

/** One live's waiting reminders, now: Go live's and Cancel's own (the frequent job finishes any left). */
export async function runLiveRemindersOf(deps: LiveReminderDeps, appId: string, liveId: number): Promise<LiveReminderResult> {
  const live = await deps.store.getStoreLive(appId, liveId);
  return live ? tellLive(deps, live, new Map()) : none();
}

async function tellLive(deps: LiveReminderDeps, live: StoreLive, apps: Map<string, App | null>): Promise<LiveReminderResult> {
  const { store, now } = deps;
  const out = none();
  const status = liveStatus(live, now);
  if (status !== "live" && status !== "cancelled") return out;
  if (!apps.has(live.appId)) {
    const app = await store.getAppById(live.appId);
    apps.set(live.appId, app && !app.deletedAt && !app.demo && app.connector?.kind === "catalog" && (await appMayNotify(store, app, now)) ? app : null);
  }
  const app = apps.get(live.appId);
  if (!app) return out;
  const waiting = await store.listStoreLiveReminders(live.appId, live.id, { waiting: true, limit: deps.perLive ?? 500 });
  if (waiting.length === 0) return out;
  out.lives++;
  try {
    if (status === "live") {
      const sent = await tellLiveStarted(deps, app, live, waiting);
      out.told += sent.told;
      out.phones += sent.phones;
    } else {
      out.cancelled += await tellLiveCancelled(deps, app, live, waiting);
    }
  } catch (e) {
    console.error(`[lives] app ${live.appId}: ${e instanceof Error ? e.message : String(e)}`.slice(0, 400));
  }
  return out;
}

async function tellLiveStarted(deps: LiveReminderDeps, app: App, live: { id: number; title: string }, reminders: StoreLiveReminder[]): Promise<{ told: number; phones: number }> {
  const { store, now } = deps;
  const out = { told: 0, phones: 0 };
  const account = serviceAccountOf(app, deps.key);
  const fallback = await appLang(store, app.id);
  const shop = app.appName?.trim() || "—";
  const data = { type: "live_started", live_id: String(live.id) };
  for (const reminder of reminders) {
    if (!(await store.claimStoreLiveReminder(app.id, reminder.id, now))) continue;
    const devices = await store.listHostedPushDevices(app.id, [reminder.userId]);
    const text = LIVE_REMINDER_TEXT[langOf(devices, fallback)]({ shop, title: live.title });
    const title = text.title.slice(0, NOTIFICATION_TITLE_MAX);
    const body = text.body.slice(0, NOTIFICATION_BODY_MAX);
    await store.createHostedNotification({ appId: app.id, userId: reminder.userId, title, body, data, createdAt: now });
    out.told++;
    // Asked for by the customer: unless the phone turned offers and news off.
    const targets = devices.filter((d) => (d.pushPreferences ?? {}).announcements !== false).map(pushTarget);
    if (!account || targets.length === 0) continue;
    try {
      const result = await (deps.send ?? sendPush)(account, targets, { title, body, data }, { now });
      for (const token of result.invalidTokens) await store.clearHostedPushToken(app.id, token);
      out.phones += result.sent;
    } catch {
      // The inbox has it either way.
    }
  }
  return out;
}

/** A cancelled live: each customer who asked is told in their inbox (no push), and their reminder is used up. */
async function tellLiveCancelled(deps: LiveReminderDeps, app: App, live: { id: number; title: string }, reminders: StoreLiveReminder[]): Promise<number> {
  const { store, now } = deps;
  let told = 0;
  const fallback = await appLang(store, app.id);
  const shop = app.appName?.trim() || "—";
  const data = { type: "live_cancelled", live_id: String(live.id) };
  for (const reminder of reminders) {
    if (!(await store.claimStoreLiveReminder(app.id, reminder.id, now))) continue;
    const devices = await store.listHostedPushDevices(app.id, [reminder.userId]);
    const text = LIVE_CANCELLED_TEXT[langOf(devices, fallback)]({ shop, title: live.title });
    await store.createHostedNotification({ appId: app.id, userId: reminder.userId, title: text.title.slice(0, NOTIFICATION_TITLE_MAX), body: text.body.slice(0, NOTIFICATION_BODY_MAX), data, createdAt: now });
    told++;
  }
  return told;
}
