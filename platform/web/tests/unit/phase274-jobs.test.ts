import { randomUUID } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { registerClient } from "@/lib/auth/accounts";
import { newApp } from "@/lib/app/setup";
import { runAppReleaseBuilds } from "@/lib/builds/app-release";
import { runBuildRetention } from "@/lib/builds/retention";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Build } from "@/lib/data/types";
import { isScheduledCall, jobBudget, partTimes, rotated } from "@/lib/jobs/budget";
import { DAILY_LEASE_MS, finished, runDailySteps, type DailyStep } from "@/lib/jobs/daily-steps";
import { runFrequentJobs } from "@/lib/jobs/frequent";
import { recordAllMilestones, recordMilestonesFrom } from "@/lib/milestones/record";
import { runDailyNotices } from "@/lib/notices";
import { runWatch } from "@/lib/watch/watch";
import { KEY, NOW, days } from "./helpers";

/**
 * 274 The scheduled jobs within their time: the frequent job's last parts
 * share what is left of its 10 seconds (the rest waits for the next run, in
 * the log), the daily job works in steps across calls, and the reads that
 * were one per app or per account every run are one read each.
 */

/** A MemoryStore that counts the calls of each method. */
function counted(store: MemoryStore): { store: MemoryStore; calls: Map<string, number> } {
  const calls = new Map<string, number>();
  const proxy = new Proxy(store, {
    get(target, prop, receiver) {
      const value: unknown = Reflect.get(target, prop, receiver);
      if (typeof value !== "function" || typeof prop !== "string") return value;
      return (...args: unknown[]) => {
        calls.set(prop, (calls.get(prop) ?? 0) + 1);
        return (value as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
  });
  return { store: proxy, calls };
}

/** A clock the test moves on: each read is `step` ms after the last. */
function ticking(step: number, start = 0): () => number {
  let t = start;
  return () => (t += step);
}

async function seedAccounts(store: MemoryStore, accounts: number, appsEach: number): Promise<App[]> {
  const apps: App[] = [];
  for (let i = 0; i < accounts; i++) {
    const { client } = await registerClient(store, { name: `Owner ${i}`, email: `owner${i}@x.test`, whatsapp: "+905440000000", siteUrl: "", password: null }, NOW);
    for (let j = 0; j < appsEach; j++) {
      const app: App = { ...newApp(client.id, null, NOW, "lms"), appName: `App ${i}.${j}` };
      await store.createApp(app);
      await activateClient(store, { clientId: client.id, appId: app.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
      apps.push(app);
    }
  }
  return apps;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("274 the time budget", () => {
  it("gives a part what is left (at most its own limit), leaves it for the next run when too little is left, and says so", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    let now = 0;
    const budget = jobBudget("frequent", 10_000, () => now);
    expect(await budget.part("rekey", async (ms) => ms, { budgetMs: 5000 })).toBe(5000);
    now = 7_000;
    expect(await budget.part("integrations", async (ms) => ms, { budgetMs: 5000 })).toBe(3000);
    now = 9_500;
    const run = vi.fn(async () => 1);
    expect(await budget.part("contracts", run)).toBeNull();
    expect(run).not.toHaveBeenCalled();
    expect(budget.later).toEqual(["contracts"]);
    budget.report();
    expect(log).toHaveBeenCalledWith("[frequent] time budget used; left for the next run: contracts");
  });

  it("logs a part's failure and goes on", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const budget = jobBudget("frequent", 10_000, () => 0);
    expect(await budget.part("photos", async () => Promise.reject(new Error("down")))).toBeNull();
    expect(error).toHaveBeenCalledWith("[frequent] photos", "down");
    expect(budget.later).toEqual([]);
  });

  it("takes turns: each run starts with the next part", () => {
    expect(rotated(["a", "b", "c"], 0)).toEqual(["a", "b", "c"]);
    expect(rotated(["a", "b", "c"], 4)).toEqual(["b", "c", "a"]);
    expect(rotated(["a", "b", "c"], -1)).toEqual(["c", "a", "b"]);
    expect(rotated([], 3)).toEqual([]);
  });
});

describe("274.8 where a slow run's time went", () => {
  it("in one line, the slowest parts first, and nothing for a quick run", () => {
    let now = 1_000;
    const times = partTimes(() => now);
    const took = (name: string, ms: number) => {
      now += ms;
      times.done(name);
    };
    took("setup", 700);
    took("campaigns", 20);
    expect(times.line("frequent")).toBeNull();
    took("watch", 1_900);
    took("library", 30);
    took("order updates", 400);
    // A part that runs twice is one figure.
    took("watch", 100);
    expect(times.line("frequent")).toBe("[frequent] took 3150 ms: watch 2000, setup 700, order updates 400, the rest 50");
    expect(times.line("frequent", 5_000)).toBeNull();
  });
});

describe("274 which calls keep to the budget", () => {
  it("only the scheduled functions' calls, marked x-yallapp-job: scheduled", () => {
    const call = (headers: Record<string, string>) => new Request("https://yallapp.test/api/internal/daily", { method: "POST", headers });
    expect(isScheduledCall(call({ "x-yallapp-job": "scheduled" }))).toBe(true);
    expect(isScheduledCall(call({ "x-yallapp-job": " Scheduled " }))).toBe(true);
    expect(isScheduledCall(call({}))).toBe(false);
    expect(isScheduledCall(call({ "x-yallapp-job": "manual" }))).toBe(false);
  });
});

describe("274 the daily job in steps", () => {
  const step = (name: string, ms: number, clock: { t: number }, seen: string[], minMs?: number): DailyStep => ({
    name,
    minMs,
    run: async () => {
      seen.push(name);
      clock.t += ms;
      return finished({ name });
    },
  });

  it("works through the steps within its budget (a step needing more time than is left waits), and the next call carries on", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const store = new MemoryStore();
    const clock = { t: 0 };
    const seen: string[] = [];
    const steps = [step("a", 4000, clock, seen), step("b", 4000, clock, seen), step("c", 4000, clock, seen, 3000), step("d", 1000, clock, seen)];
    const first = await runDailySteps({ store, steps, now: NOW, budgetMs: 10_000, clock: () => clock.t });
    expect(first).toMatchObject({ day: "2026-10-12", failed: [], left: ["c", "d"], more: true });
    expect(Object.keys(first.ran)).toEqual(["a", "b"]);
    const second = await runDailySteps({ store, steps, now: new Date(NOW.getTime() + 300_000), budgetMs: 10_000, clock: () => clock.t });
    expect(second).toMatchObject({ left: [], more: false });
    expect(Object.keys(second.ran)).toEqual(["c", "d"]);
    // Done for the day: another call does nothing.
    const third = await runDailySteps({ store, steps, now: new Date(NOW.getTime() + 600_000), budgetMs: 10_000, clock: () => clock.t });
    expect(third).toMatchObject({ ran: {}, left: [], more: false });
    expect(seen).toEqual(["a", "b", "c", "d"]);
    // A whole run (a call by hand): every step again, from the first, with no budget.
    const whole = await runDailySteps({ store, steps, now: new Date(NOW.getTime() + 900_000), budgetMs: Number.POSITIVE_INFINITY, clock: () => clock.t, fresh: true });
    expect(whole).toMatchObject({ left: [], more: false, failed: [] });
    expect(Object.keys(whole.ran)).toEqual(["a", "b", "c", "d"]);
  });

  it("a long step goes on from its cursor in the next call", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const store = new MemoryStore();
    const clock = { t: 0 };
    const cursors: (string | null)[] = [];
    const items = ["1", "2", "3", "4", "5"];
    const long: DailyStep = {
      name: "long",
      run: async ({ cursor, deadline }) => {
        cursors.push(cursor);
        const start = cursor ? items.indexOf(cursor) + 1 : 0;
        let last: string | null = null;
        for (const item of items.slice(start)) {
          if (last && clock.t >= deadline) return { report: { upTo: last }, more: true, cursor: last };
          clock.t += 3000;
          last = item;
        }
        return finished({ upTo: last });
      },
    };
    const first = await runDailySteps({ store, steps: [long], now: NOW, budgetMs: 10_000, clock: () => clock.t });
    expect(first).toMatchObject({ ran: { long: { upTo: "4" } }, left: ["long"], more: true });
    const second = await runDailySteps({ store, steps: [long], now: NOW, budgetMs: 10_000, clock: () => clock.t });
    expect(second).toMatchObject({ ran: { long: { upTo: "5" } }, left: [], more: false });
    expect(cursors).toEqual([null, "4"]);
  });

  it("a call while another works answers at once; a call that died doesn't hold the day", async () => {
    const store = new MemoryStore();
    await store.setPlatformSetting("dailyJob", { day: "2026-10-12", done: [], cursors: {}, busyUntil: new Date(NOW.getTime() + DAILY_LEASE_MS).toISOString() }, "daily-job", NOW);
    const run = vi.fn(async () => finished(null));
    const busy = await runDailySteps({ store, steps: [{ name: "a", run }], now: NOW, budgetMs: 10_000, clock: () => 0 });
    expect(busy).toMatchObject({ busy: true, left: ["a"], more: true });
    expect(run).not.toHaveBeenCalled();
    const later = await runDailySteps({ store, steps: [{ name: "a", run }], now: new Date(NOW.getTime() + DAILY_LEASE_MS + 1000), budgetMs: 10_000, clock: () => 0 });
    expect(later).toMatchObject({ left: [], more: false });
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("a failed step is logged and named, the others go on; a new day starts again and says what the last one left", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const store = new MemoryStore();
    const clock = { t: 0 };
    const seen: string[] = [];
    const broken: DailyStep = { name: "broken", run: async () => Promise.reject(new Error("no database")) };
    const report = await runDailySteps({ store, steps: [broken, step("b", 9500, clock, seen), step("c", 10, clock, seen)], now: NOW, budgetMs: 10_000, clock: () => clock.t });
    expect(report).toMatchObject({ failed: ["broken"], left: ["c"], more: true });
    expect(error).toHaveBeenCalledWith("[daily] broken", "no database");
    const tomorrow = await runDailySteps({ store, steps: [step("b", 10, clock, seen), step("c", 10, clock, seen)], now: days(1), budgetMs: 10_000, clock: () => clock.t });
    expect(tomorrow).toMatchObject({ day: "2026-10-13", left: [], more: false });
    expect(error).toHaveBeenCalledWith("[daily] 2026-10-12 ended with steps not done: c");
    expect(seen).toEqual(["b", "b", "c"]);
  });

  it("saves its progress a few times a call, not after every quick step", async () => {
    const { store, calls } = counted(new MemoryStore());
    const clock = { t: 0 };
    const seen: string[] = [];
    const steps = Array.from({ length: 20 }, (_, i) => step(`s${i}`, 10, clock, seen));
    await runDailySteps({ store, steps, now: NOW, budgetMs: 10_000, clock: () => clock.t });
    expect(seen).toHaveLength(20);
    expect(calls.get("setPlatformSetting")).toBe(2);
  });
});

describe("274 one read, not one per app or account", () => {
  it("the frequent job's Yallapp-release builds read the accounts and licenses once", async () => {
    const base = new MemoryStore();
    await seedAccounts(base, 4, 3);
    const { store, calls } = counted(base);
    const report = await runAppReleaseBuilds({ store, now: NOW, assetUrl: (id) => id, start: async () => undefined, queue: async () => ({ ok: true }) });
    expect(report).toEqual({ queued: 0, waiting: 0, refused: 0 });
    expect(calls.get("getClientById")).toBeUndefined();
    expect(calls.get("getLicenseForApp")).toBeUndefined();
    expect(calls.get("listClientsByIds")).toBe(1);
    expect(calls.get("listLicenses")).toBe(1);
    // 274.6 And every app's newest builds: one read, not five an app.
    expect(calls.get("listNewestBuilds")).toBe(1);
    expect(calls.get("listBuildsByApp")).toBeUndefined();
  });

  it("274.6 the frequent job asks as many questions for 12 accounts as for 3", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const run = async (accounts: number) => {
      const base = new MemoryStore();
      const apps = await seedAccounts(base, accounts, 1);
      for (const [i, app] of apps.entries()) await base.updateApp(app.id, { backend: "hosted", connector: { kind: "catalog" } as App["connector"], pushSetup: "yallapp", appType: i % 2 ? "store" : "booking" }, NOW);
      const { store, calls } = counted(base);
      await runFrequentJobs({ store, key: KEY, now: NOW, ownerPush: { store, now: NOW, account: null } });
      // The appointments due are each business's own.
      calls.delete("listBookingAppointments");
      return { asked: [...calls].sort(), total: [...calls.values()].reduce((n, x) => n + x, 0) };
    };
    const few = await run(3);
    expect(await run(12)).toEqual(few);
    expect(few.total).toBeLessThan(60);
  });

  it("274.6 a build the owner starts while the release builds are looked at is waited for", async () => {
    const base = new MemoryStore();
    const [app] = await seedAccounts(base, 1, 1);
    const build = (over: Partial<Build>): Omit<Build, "number" | "versionCode"> => ({
      id: randomUUID(),
      clientId: app!.clientId,
      appId: app!.id,
      versionName: "1.0.0",
      status: "ready",
      stages: { queued: "done", android: "done", ios: "done", upload_play: "skipped", upload_testflight: "skipped", app_review: "skipped" },
      config: {} as Build["config"],
      storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
      autoPublish: true,
      artifacts: [],
      message: null,
      logUrl: null,
      createdAt: NOW,
      startedAt: null,
      finishedAt: null,
      updatedAt: NOW,
      ...over,
    });
    await base.createBuild(build({}));
    const seen = await base.listNewestBuilds([app!.id], 20);
    await base.createBuild(build({ status: "queued", versionName: "1.0.1" }));
    // The grouped read came just before the owner's press.
    const store = new Proxy(base, { get: (target, prop, receiver) => (prop === "listNewestBuilds" ? async () => seen : Reflect.get(target, prop, receiver)) });
    const queue = vi.fn(async () => ({ ok: true }));
    expect(await runAppReleaseBuilds({ store, now: NOW, assetUrl: (id) => id, start: async () => undefined, queue })).toEqual({ queued: 0, waiting: 1, refused: 0 });
    expect(queue).not.toHaveBeenCalled();
  });

  it("the crash watch reads today's totals of every app at once", async () => {
    const base = new MemoryStore();
    const apps = await seedAccounts(base, 3, 2);
    const today = NOW.toISOString().slice(0, 10);
    await base.recordCrashReports(apps[0]!.id, [], { day: today, sessions: 100, crashed: 30 });
    await base.recordCrashReports(apps[1]!.id, [], { day: today, sessions: 100, crashed: 1 });
    const { store, calls } = counted(base);
    expect(await runWatch({ store, now: NOW, jobs: [], dispatch: true, crashes: true })).toEqual({ alerts: 1, closed: 0 });
    expect(calls.get("crashSessionTotals")).toBeUndefined();
    expect(calls.get("crashSessionTotalsByApp")).toBe(2);
    expect(await base.crashSessionTotalsByApp(today)).toEqual(new Map([[apps[0]!.id, { sessions: 100, crashed: 30 }], [apps[1]!.id, { sessions: 100, crashed: 1 }]]));
  });

  it("the daily notices read the accounts and apps once", async () => {
    const base = new MemoryStore();
    await seedAccounts(base, 4, 2);
    const { store, calls } = counted(base);
    await runDailyNotices({ store, baseUrl: "https://yallapp.test", mail: async () => undefined, now: NOW });
    expect(calls.get("getClientById")).toBeUndefined();
    expect(calls.get("getAppById")).toBeUndefined();
    expect(calls.get("listClientsByIds")).toBe(1);
  });

  it("listClientsByIds gives each client found once", async () => {
    const store = new MemoryStore();
    const { client } = await registerClient(store, { name: "A", email: "a@x.test", whatsapp: "+905440000001", siteUrl: "", password: null }, NOW);
    expect((await store.listClientsByIds([client.id, client.id, "missing"])).map((c) => c.id)).toEqual([client.id]);
    expect(await store.listClientsByIds([])).toEqual([]);
  });
});

describe("274 the daily job's long steps go on from where they stopped", () => {
  it("milestones: account by account until the deadline, then from the next account; the same as all at once", async () => {
    const store = new MemoryStore();
    await seedAccounts(store, 5, 1);
    const tick = ticking(1000);
    const first = await recordMilestonesFrom(store, NOW, { deadline: 2500, clock: tick });
    expect(first.next).not.toBeNull();
    expect(first.clients).toBeLessThan(5);
    let after = first.next;
    let clients = first.clients;
    let added = first.added;
    while (after) {
      const next = await recordMilestonesFrom(store, NOW, { after, deadline: Number.MAX_SAFE_INTEGER });
      clients += next.clients;
      added += next.added;
      after = next.next;
    }
    expect(clients).toBe(5);
    const other = new MemoryStore();
    await seedAccounts(other, 5, 1);
    expect(added).toBe((await recordAllMilestones(other, NOW)).added);
    // Nothing new the second time.
    expect((await recordMilestonesFrom(store, NOW, {})).added).toBe(0);
  });

  it("build files: app by app until the deadline, then from the next app", async () => {
    const store = new MemoryStore();
    const removed: string[] = [];
    const apps: App[] = [];
    for (let i = 0; i < 4; i++) {
      const app: App = { ...newApp("client-1", null, NOW, "lms"), appName: `App ${i}` };
      await store.createApp(app);
      apps.push(app);
      for (let n = 0; n < 2; n++) {
        const id = randomUUID();
        const build: Omit<Build, "number" | "versionCode"> = {
          id,
          clientId: "client-1",
          appId: app.id,
          versionName: `1.0.${n}`,
          status: "ready",
          stages: { queued: "done", android: "done", ios: "done", upload_play: "skipped", upload_testflight: "skipped", app_review: "skipped" },
          config: {} as Build["config"],
          storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
          autoPublish: true,
          artifacts: [{ kind: "apk", url: `https://files.yallapp.test/builds/${id}/app.apk` }],
          message: null,
          logUrl: null,
          createdAt: new Date(NOW.getTime() + n * 1000),
          startedAt: NOW,
          finishedAt: NOW,
          updatedAt: NOW,
        };
        await store.createBuild(build);
      }
    }
    const remover = async (id: string) => void removed.push(id);
    const first = await runBuildRetention({ store, now: NOW, removeBuildFolder: remover }, undefined, { deadline: 2500, clock: ticking(1000) });
    expect(first.next).toBeDefined();
    expect(first.removed).toBeLessThan(4);
    const second = await runBuildRetention({ store, now: NOW, removeBuildFolder: remover }, undefined, { after: first.next, deadline: Number.MAX_SAFE_INTEGER });
    expect(second.next).toBeUndefined();
    // Each app's older build, once.
    expect(first.removed + second.removed).toBe(4);
    expect(new Set(removed).size).toBe(4);
  });
});
