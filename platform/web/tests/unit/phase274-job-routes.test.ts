import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { DAILY_LEASE_MS } from "@/lib/jobs/daily-steps";

/**
 * 274 The job routes within their time, for the scheduled calls (marked
 * `x-yallapp-job: scheduled`). The frequent job's last parts wait for the
 * next run when its budget is used (here: none at all), and say so; the daily
 * job's calls carry on from its saved steps, and a call with nothing left, or
 * while another works, answers at once without a run. A call without the
 * mark (the team by hand, the end-to-end tests) runs the whole job, as before.
 */

vi.mock("@/lib/jobs/budget", async (original) => ({ ...(await original<typeof import("@/lib/jobs/budget")>()), FREQUENT_BUDGET_MS: 0 }));

const SECRET = "j".repeat(40);
const post = (path: string, scheduled = true) =>
  new Request(`https://yallapp.test/api/internal/${path}`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, ...(scheduled ? { "x-yallapp-job": "scheduled" } : {}) } });
let store: MemoryStore;

beforeEach(() => {
  vi.stubEnv("INTERNAL_JOB_SECRET", SECRET);
  // The exchange rates' source and anything else outside: unreachable here.
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 503 })));
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  store = new MemoryStore();
  (globalThis as unknown as { __yallappStore?: Promise<MemoryStore> }).__yallappStore = Promise.resolve(store);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete (globalThis as unknown as { __yallappStore?: unknown }).__yallappStore;
});

describe("274 the frequent job's budget", () => {
  it("leaves the parts that don't fit for the next run, in its answer and the log", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const { POST } = await import("@/app/api/internal/frequent/route");
    const response = await POST(post("frequent"));
    expect(response.status).toBe(200);
    const body = (await response.json()) as { later: string[]; rekey: unknown; contracts: unknown };
    expect([...body.later].sort()).toEqual(["automatic contracts", "community event reminders", "integrations", "pending payments", "product photos", "rekey", "renewal reminders", "renewals to stop", "subscriptions", "trial reminders", "undelivered payments"].sort());
    expect(body.rekey).toBeNull();
    expect(body.contracts).toBeNull();
    expect(log.mock.calls.some(([line]) => typeof line === "string" && line.startsWith("[frequent] time budget used; left for the next run: "))).toBe(true);
  }, 60_000);

  it("274.8 says in the log where a slow run's time went, each part by its name", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    // The clock goes 60 ms further each time it's read: every part takes at least that.
    let now = Date.now();
    vi.spyOn(Date, "now").mockImplementation(() => (now += 60));
    const { POST } = await import("@/app/api/internal/frequent/route");
    expect((await POST(post("frequent", false))).status).toBe(200);
    const line = log.mock.calls.map(([l]) => l as unknown).find((l): l is string => typeof l === "string" && l.startsWith("[frequent] took ")) ?? "";
    expect(line).toMatch(/^\[frequent\] took \d+ ms: .+, the rest \d+$/);
    for (const part of ["setup", "scheduled notifications", "automatic builds", "order updates", "library", "daily summaries", "group buying", "watch", "pendingPayments", "contracts"]) expect(line, part).toMatch(new RegExp(`\\b${part} \\d+`));
  }, 60_000);

  it("a call without the scheduled mark runs every part", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const { POST } = await import("@/app/api/internal/frequent/route");
    const body = (await (await POST(post("frequent", false))).json()) as { later: string[]; undelivered: unknown; subscriptions: unknown; renewalsToStop: unknown; renewalsSoon: unknown; trialsEnding: unknown };
    expect(body.later).toEqual([]);
    // 291.12 What was paid and not given, and the renewals that were to stop.
    expect(body.undelivered).toEqual({ tried: 0, delivered: 0, failed: 0 });
    expect(body.subscriptions).toEqual({ checked: 0, renewed: 0, failed: 0 });
    expect(body.renewalsToStop).toEqual({ stopped: 0, failed: 0 });
    expect(body.renewalsSoon).toEqual({ reminded: 0 });
    // 320 A free trial's first charge, told before it.
    expect(body.trialsEnding).toEqual({ reminded: 0 });
  }, 60_000);
});

describe("274 the daily job's calls", () => {
  it("a call works through the day's steps; the next answers at once and isn't recorded as a run", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const { POST } = await import("@/app/api/internal/daily/route");
    const first = await POST(post("daily"));
    expect(first.status).toBe(200);
    const report = (await first.json()) as { day: string; left: string[]; more: boolean; failed: string[] } & Record<string, unknown>;
    expect(report.more).toBe(false);
    expect(report.left).toEqual([]);
    expect(report.failed).toEqual([]);
    // The answer as before the steps: each part under its own name.
    expect(report).toMatchObject({ analytics: { history: expect.anything() }, deleted: { apps: expect.anything() }, milestones: { clients: 0 }, productDay: { day: report.day } });
    expect(report).toHaveProperty("watch");
    expect(await store.listJobRuns({ job: "daily", limit: 10 })).toHaveLength(1);
    const saved = (await store.listPlatformSettings()).find((s) => s.key === "dailyJob")?.value as { day: string; done: string[]; busyUntil: string | null };
    expect(saved.day).toBe(report.day);
    expect(saved.done).toEqual(expect.arrayContaining(["rates", "notices", "analytics", "milestones", "build files", "watch"]));
    expect(saved.busyUntil).toBeNull();

    const again = await POST(post("daily"));
    expect(await again.json()).toEqual({ day: report.day, failed: [], left: [], more: false });
    expect(await store.listJobRuns({ job: "daily", limit: 10 })).toHaveLength(1);
  }, 60_000);

  it("a call without the scheduled mark runs every step again, even when the day's are done", async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    const now = new Date();
    await store.setPlatformSetting("dailyJob", { day: now.toISOString().slice(0, 10), done: ["rates", "notices", "product day"], cursors: {}, busyUntil: new Date(now.getTime() + DAILY_LEASE_MS).toISOString() }, "daily-job", now);
    const { POST } = await import("@/app/api/internal/daily/route");
    for (const run of [1, 2]) {
      const body = (await (await POST(post("daily", false))).json()) as Record<string, unknown>;
      expect(body).toMatchObject({ more: false, left: [], failed: [], productDay: { day: now.toISOString().slice(0, 10) } });
      expect(body).toHaveProperty("rates");
      expect(await store.listJobRuns({ job: "daily", limit: 10 })).toHaveLength(run);
    }
  }, 60_000);

  it("while another call works, a call answers at once", async () => {
    const now = new Date();
    await store.setPlatformSetting("dailyJob", { day: now.toISOString().slice(0, 10), done: ["rates"], cursors: {}, busyUntil: new Date(now.getTime() + DAILY_LEASE_MS).toISOString() }, "daily-job", now);
    const { POST } = await import("@/app/api/internal/daily/route");
    const body = (await (await POST(post("daily"))).json()) as { busy?: boolean; more: boolean; left: string[] };
    expect(body.busy).toBe(true);
    expect(body.more).toBe(true);
    expect(body.left).not.toContain("rates");
    expect(await store.listJobRuns({ job: "daily", limit: 10 })).toHaveLength(0);
  }, 60_000);

  it("refuses a call without the job's token", async () => {
    const { POST } = await import("@/app/api/internal/daily/route");
    const response = await POST(new Request("https://yallapp.test/api/internal/daily", { method: "POST" }));
    expect(response.status).toBe(401);
  });
});
