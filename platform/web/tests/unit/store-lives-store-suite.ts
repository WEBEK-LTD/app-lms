import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { App, HostedUser, StoreLive } from "@/lib/data/types";

/**
 * 289.17 A shop's lives in the data stores, the same on the memory store and
 * on MySQL or MariaDB (migration 0208): a live saved, changed (put live,
 * pinned, ended, cancelled) and deleted with its reminders; the lives put
 * live and those cancelled in a window, across shops; each
 * customer's "Remind me" once per live, taken back, counted, and taken by
 * one run of the job; and the reminders gone with the customer's account.
 */

export const NOW = new Date("2026-12-18T17:00:00.000Z");
const HOUR = 3_600_000;

export async function livesApp(s: DataStore): Promise<App> {
  const suffix = randomUUID().slice(0, 8);
  const { client } = await registerClient(s, { name: "Maarad Boutique", email: `maarad-${suffix}@lives.test`, whatsapp: "+905446731948", siteUrl: "", password: null }, NOW);
  const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", appName: "Maarad", connector: { kind: "catalog" } };
  await s.createApp(app);
  return app;
}

export async function livesCustomer(s: DataStore, appId: string, n: number): Promise<HostedUser> {
  return (await s.createHostedUser({ appId, phone: `+90532124${String(4000 + n)}`, name: `Customer ${n}`, email: null, city: null, now: NOW }))!;
}

export function liveOf(appId: string, patch: Partial<Omit<StoreLive, "id">> = {}): Omit<StoreLive, "id"> {
  return {
    appId,
    title: "Winter abayas, live",
    platform: "youtube",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    videoId: "dQw4w9WgXcQ",
    startsAt: new Date(NOW.getTime() + 2 * HOUR),
    startedAt: null,
    endedAt: null,
    cancelledAt: null,
    productIds: [3, 1, 2],
    pinnedProductId: null,
    coverMediaId: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...patch,
  };
}

export function storeLivesStoreSuite(make: () => DataStore) {
  it("289.17 saves a live, the newest start first, changes and deletes it per shop", async () => {
    const s = make();
    const app = await livesApp(s);
    const other = await livesApp(s);
    expect(await s.listStoreLives(app.id)).toEqual([]);
    const first = await s.createStoreLive(liveOf(app.id));
    expect(first).toEqual({ ...liveOf(app.id), id: first.id });
    const facebook = liveOf(app.id, {
      title: "Eid gifts",
      platform: "facebook",
      videoUrl: "https://www.facebook.com/maarad/videos/1234567890123/",
      videoId: "1234567890123",
      startsAt: new Date(NOW.getTime() + 26 * HOUR),
      productIds: [],
      coverMediaId: "0b6b1c1e-8a7f-4c4e-9d0e-2f8e6c1d3a55",
    });
    const second = await s.createStoreLive(facebook);
    await s.createStoreLive(liveOf(other.id));
    expect((await s.listStoreLives(app.id)).map((l) => l.id)).toEqual([second.id, first.id]);
    expect(await s.getStoreLive(app.id, second.id)).toEqual({ ...facebook, id: second.id });
    expect(await s.getStoreLive(other.id, second.id)).toBeNull();
    const later = new Date(NOW.getTime() + 3 * HOUR);
    const wentLive = new Date(NOW.getTime() + 2 * HOUR - 60_000);
    expect(await s.updateStoreLive(app.id, first.id, { startedAt: wentLive })).toBe(true);
    expect(await s.updateStoreLive(app.id, first.id, { pinnedProductId: 2, updatedAt: later })).toBe(true);
    expect(await s.getStoreLive(app.id, first.id)).toMatchObject({ startedAt: wentLive, pinnedProductId: 2, updatedAt: later, productIds: [3, 1, 2] });
    expect(await s.updateStoreLive(app.id, second.id, { cancelledAt: later })).toBe(true);
    expect(await s.getStoreLive(app.id, second.id)).toMatchObject({ cancelledAt: later, startedAt: null, endedAt: null });
    expect(await s.updateStoreLive(app.id, first.id, { endedAt: later, pinnedProductId: null, title: "Winter abayas", productIds: [1] })).toBe(true);
    expect(await s.getStoreLive(app.id, first.id)).toMatchObject({ endedAt: later, pinnedProductId: null, title: "Winter abayas", productIds: [1] });
    expect(await s.updateStoreLive(other.id, first.id, { title: "Not theirs" })).toBe(false);
    expect(await s.deleteStoreLive(other.id, first.id)).toBe(false);
    expect(await s.deleteStoreLive(app.id, first.id)).toBe(true);
    expect(await s.getStoreLive(app.id, first.id)).toBeNull();
    expect(await s.deleteStoreLive(app.id, first.id)).toBe(false);
  });

  it("289.17 finds the lives put live in a window, across shops, earliest first: not the ended ones, nor those only planned then", async () => {
    const s = make();
    const app = await livesApp(s);
    const other = await livesApp(s);
    const at = (hours: number) => new Date(NOW.getTime() + hours * HOUR);
    const old = await s.createStoreLive(liveOf(app.id, { startsAt: at(-13), startedAt: at(-13) }));
    // Planned two hours ago, put live an hour and a half ago.
    const started = await s.createStoreLive(liveOf(app.id, { startsAt: at(-2), startedAt: at(-1.5) }));
    const elsewhere = await s.createStoreLive(liveOf(other.id, { startsAt: at(-1), startedAt: at(-1) }));
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-1), startedAt: at(-1), endedAt: at(-0.5) }));
    const now = await s.createStoreLive(liveOf(app.id, { startsAt: at(0.25), startedAt: NOW }));
    // Planned in the window, never put live; and one to come.
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-3) }));
    await s.createStoreLive(liveOf(app.id, { startsAt: at(1) }));
    expect((await s.listStoreLivesStarted(at(-12), NOW, 10)).map((l) => l.id)).toEqual([started.id, elsewhere.id, now.id]);
    expect((await s.listStoreLivesStarted(at(-12), NOW, 2)).map((l) => l.id)).toEqual([started.id, elsewhere.id]);
    expect((await s.listStoreLivesStarted(at(-24), at(-12), 10)).map((l) => l.id)).toEqual([old.id]);
  });

  it("289.17 finds the lives cancelled in a window, across shops, earliest first", async () => {
    const s = make();
    const app = await livesApp(s);
    const other = await livesApp(s);
    const at = (hours: number) => new Date(NOW.getTime() + hours * HOUR);
    const old = await s.createStoreLive(liveOf(app.id, { cancelledAt: at(-13) }));
    const first = await s.createStoreLive(liveOf(app.id, { cancelledAt: at(-2) }));
    const elsewhere = await s.createStoreLive(liveOf(other.id, { startsAt: at(5), cancelledAt: at(-1) }));
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-1), startedAt: at(-1), endedAt: at(-0.5) }));
    await s.createStoreLive(liveOf(app.id));
    expect((await s.listStoreLivesCancelled(at(-12), NOW, 10)).map((l) => l.id)).toEqual([first.id, elsewhere.id]);
    expect((await s.listStoreLivesCancelled(at(-12), NOW, 1)).map((l) => l.id)).toEqual([first.id]);
    expect((await s.listStoreLivesCancelled(at(-24), at(-12), 10)).map((l) => l.id)).toEqual([old.id]);
  });

  it("289.17 finds the lives never put live, cancelled or ended, planned in a window, across shops, earliest first", async () => {
    const s = make();
    const app = await livesApp(s);
    const other = await livesApp(s);
    const at = (hours: number) => new Date(NOW.getTime() + hours * HOUR);
    const older = await s.createStoreLive(liveOf(app.id, { startsAt: at(-40) }));
    const second = await s.createStoreLive(liveOf(app.id, { startsAt: at(-13) }));
    const first = await s.createStoreLive(liveOf(other.id, { startsAt: at(-30) }));
    const edge = await s.createStoreLive(liveOf(app.id, { startsAt: at(-12) }));
    // Put live, cancelled by the owner, ended, or planned later: never.
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-20), startedAt: at(-19) }));
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-20), cancelledAt: at(-25) }));
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-20), startedAt: at(-20), endedAt: at(-19) }));
    await s.createStoreLive(liveOf(app.id, { startsAt: at(-11) }));
    expect((await s.listStoreLivesNeverStarted(at(-36), at(-12), 10)).map((l) => l.id)).toEqual([first.id, second.id, edge.id]);
    expect((await s.listStoreLivesNeverStarted(at(-36), at(-12), 1)).map((l) => l.id)).toEqual([first.id]);
    // The window's start is left out.
    expect((await s.listStoreLivesNeverStarted(at(-40), at(-30), 10)).map((l) => l.id)).toEqual([first.id]);
    expect((await s.listStoreLivesNeverStarted(at(-48), at(-36), 10)).map((l) => l.id)).toEqual([older.id]);
  });

  it("289.17 keeps each customer's reminder once per live, takes it back, counts it, and lets one run take it", async () => {
    const s = make();
    const app = await livesApp(s);
    const live = await s.createStoreLive(liveOf(app.id));
    const next = await s.createStoreLive(liveOf(app.id, { startsAt: new Date(NOW.getTime() + 30 * HOUR) }));
    const sara = await livesCustomer(s, app.id, 1);
    const omar = await livesCustomer(s, app.id, 2);
    await s.addStoreLiveReminder({ appId: app.id, liveId: live.id, userId: sara.id, createdAt: NOW });
    // Asking twice keeps one.
    await s.addStoreLiveReminder({ appId: app.id, liveId: live.id, userId: sara.id, createdAt: new Date(NOW.getTime() + 1000) });
    await s.addStoreLiveReminder({ appId: app.id, liveId: live.id, userId: omar.id, createdAt: new Date(NOW.getTime() + 2000) });
    await s.addStoreLiveReminder({ appId: app.id, liveId: next.id, userId: sara.id, createdAt: NOW });
    const waiting = await s.listStoreLiveReminders(app.id, live.id, { waiting: true, limit: 10 });
    expect(waiting.map((r) => [r.userId, r.createdAt.getTime(), r.notifiedAt])).toEqual([
      [sara.id, NOW.getTime(), null],
      [omar.id, NOW.getTime() + 2000, null],
    ]);
    expect(await s.listStoreLiveRemindedIds(app.id, sara.id, [live.id, next.id, 999999])).toEqual(expect.arrayContaining([live.id, next.id]));
    expect(await s.listStoreLiveRemindedIds(app.id, omar.id, [live.id, next.id])).toEqual([live.id]);
    expect(await s.listStoreLiveRemindedIds(app.id, omar.id, [])).toEqual([]);
    expect(await s.countStoreLiveReminders(app.id, [live.id, next.id])).toEqual({ [live.id]: 2, [next.id]: 1 });
    expect(await s.countStoreLiveReminders(app.id, [])).toEqual({});
    // One run takes Sara's: a second can't.
    const sent = new Date(NOW.getTime() + 2 * HOUR);
    expect(await s.claimStoreLiveReminder(app.id, waiting[0]!.id, sent)).toBe(true);
    expect(await s.claimStoreLiveReminder(app.id, waiting[0]!.id, sent)).toBe(false);
    expect((await s.listStoreLiveReminders(app.id, live.id, { waiting: true, limit: 10 })).map((r) => r.userId)).toEqual([omar.id]);
    expect((await s.listStoreLiveReminders(app.id, live.id, { limit: 10 })).map((r) => [r.userId, r.notifiedAt?.getTime() ?? null])).toEqual([
      [sara.id, sent.getTime()],
      [omar.id, null],
    ]);
    // Omar takes his back.
    await s.removeStoreLiveReminder(app.id, live.id, omar.id);
    await s.removeStoreLiveReminder(app.id, live.id, omar.id);
    expect(await s.countStoreLiveReminders(app.id, [live.id])).toEqual({ [live.id]: 1 });
    // A deleted live's reminders go with it.
    await s.deleteStoreLive(app.id, next.id);
    expect(await s.listStoreLiveRemindedIds(app.id, sara.id, [next.id])).toEqual([]);
  });

  it("289.17 removes a customer's reminders with their account", async () => {
    const s = make();
    const app = await livesApp(s);
    const live = await s.createStoreLive(liveOf(app.id));
    const sara = await livesCustomer(s, app.id, 3);
    const omar = await livesCustomer(s, app.id, 4);
    await s.addStoreLiveReminder({ appId: app.id, liveId: live.id, userId: sara.id, createdAt: NOW });
    await s.addStoreLiveReminder({ appId: app.id, liveId: live.id, userId: omar.id, createdAt: NOW });
    await s.deleteHostedUser(app.id, sara.id);
    expect((await s.listStoreLiveReminders(app.id, live.id, { limit: 10 })).map((r) => r.userId)).toEqual([omar.id]);
  });
}
