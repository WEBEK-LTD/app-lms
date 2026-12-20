import type { Lang } from "@/i18n/config";
import { appLang } from "../bookings/reschedule";
import type { DataStore } from "../data/store";
import type { App, HostedDevice } from "../data/types";
import { appMayNotify } from "../hosted/auto-notifications";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX, serviceAccountOf } from "../hosted/notify";
import { pushTarget, sendPush } from "../hosted/push";
import { LIVE_LIMITS, liveStatus } from "./lives";

/**
 * 289.17 "Remind me": when a shop's live starts, each customer who asked is
 * told once, in their inbox and on their phones that allow offers and news,
 * in their phone's language when we write it (else the app's). The frequent
 * job (every 5 minutes) runs it; each reminder is taken by one run
 * (`notified_at`), so two runs at once tell no one twice. A live the owner
 * ended before it started tells no one.
 */

export interface LiveReminderDeps {
  store: DataStore;
  key: Buffer;
  now: Date;
  send?: typeof sendPush;
  /** The lives looked at in one run, and the reminders of each. */
  lives?: number;
  perLive?: number;
}

/** The push's words. The shop's name and the live's title are the owner's own. */
export const LIVE_REMINDER_TEXT: Record<Lang, (values: { shop: string; title: string }) => { title: string; body: string }> = {
  en: ({ shop, title }) => ({ title: `Live now: ${title}`, body: `${shop} is live. Tap to watch and shop the products.` }),
  ar: ({ shop, title }) => ({ title: `مباشر الآن: ${title}`, body: `${shop} يبث الآن مباشرةً. اضغط لتشاهد البث وتتسوّق المنتجات.` }),
  tr: ({ shop, title }) => ({ title: `Şimdi canlı: ${title}`, body: `${shop} şu anda canlı yayında. İzlemek ve ürünleri almak için dokunun.` }),
};

function langOf(devices: HostedDevice[], fallback: Lang): Lang {
  const lang = devices.find((d) => d.language === "en" || d.language === "ar" || d.language === "tr")?.language;
  return (lang as Lang | undefined) ?? fallback;
}

/** The frequent job's part: the lives that started (in the last 12 hours, still on), their waiting reminders sent. */
export async function runLiveReminders(deps: LiveReminderDeps): Promise<{ lives: number; told: number; phones: number }> {
  const { store, now } = deps;
  const out = { lives: 0, told: 0, phones: 0 };
  const started = await store.listStoreLivesStarted(new Date(now.getTime() - LIVE_LIMITS.hours * 3_600_000), now, deps.lives ?? 50);
  const apps = new Map<string, { app: App; may: boolean } | null>();
  for (const live of started) {
    if (liveStatus(live, now) !== "live") continue;
    if (!apps.has(live.appId)) {
      const app = await store.getAppById(live.appId);
      apps.set(live.appId, app && !app.deletedAt && !app.demo && app.connector?.kind === "catalog" ? { app, may: await appMayNotify(store, app, now) } : null);
    }
    const entry = apps.get(live.appId);
    if (!entry?.may) continue;
    const waiting = await store.listStoreLiveReminders(live.appId, live.id, { waiting: true, limit: deps.perLive ?? 500 });
    if (waiting.length === 0) continue;
    out.lives++;
    try {
      const sent = await tellLiveStarted(deps, entry.app, live, waiting);
      out.told += sent.told;
      out.phones += sent.phones;
    } catch (e) {
      console.error(`[lives] app ${live.appId}: ${e instanceof Error ? e.message : String(e)}`.slice(0, 400));
    }
  }
  return out;
}

async function tellLiveStarted(
  deps: LiveReminderDeps,
  app: App,
  live: { id: number; title: string },
  reminders: { id: number; userId: number }[],
): Promise<{ told: number; phones: number }> {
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
