import { readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addAgencyClient } from "@/lib/agencies/service";
import {
  agencyMailServer,
  agencyMailTarget,
  agencyOtpSender,
  agencyThenPlatformMailer,
  agencyThenPlatformSender,
  agencyWhatsapp,
  messagingAgency,
  platformSenderFor,
} from "@/lib/agencies/messaging";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { getStore } from "@/lib/data";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, AgencyBrand, AppMailServer, Client } from "@/lib/data/types";
import { sendThroughServer, type AppMailServerInput } from "@/lib/email/app-mail";
import { sendAppMail } from "@/lib/email/send";
import { encryptionKey } from "@/lib/env";
import type { OtpSender } from "@/lib/hosted/otp-sender";
import { sendMail } from "@/lib/mail";
import { NOW } from "./helpers";

/** 92.10 White label, messages: an agency's own email server and WhatsApp number send its clients' messages, with Yallapp's after them. */

vi.mock("@/lib/email/app-mail", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/email/app-mail")>()), sendThroughServer: vi.fn() }));
const sent = vi.mocked(sendThroughServer);

const SERVER: AppMailServerInput = { preset: "custom", host: "smtp.nile.test", port: 465, security: "ssl", username: "mail@nile.test", fromName: "Nile Apps", fromAddress: "mail@nile.test", replyTo: null };
const BRAND: AgencyBrand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: null, supportEmail: "help@nile.test" };

function wabek(answer: { status: number; body: unknown }) {
  const calls: { url: string; headers: Record<string, string>; body: Record<string, unknown> }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string>, body: JSON.parse(String(init.body)) });
    return new Response(JSON.stringify(answer.body), { status: answer.status, headers: { "content-type": "application/json" } });
  }) as unknown as typeof fetch;
  return { calls, fetcher };
}

const recording = () => {
  const calls: string[] = [];
  const sender = (name: string, fails = false): OtpSender => ({
    async send(input) {
      calls.push(`${name}:${input.phone}`);
      if (fails) throw new Error(`${name} is down`);
    },
  });
  return { calls, sender };
};

describe("92.10 the agency's saved server and number", () => {
  const key = Buffer.alloc(32, 9);

  it("keeps the email server's password encrypted for its agency, and a blank password keeps the saved one", () => {
    const saved = agencyMailServer("ag1", SERVER, "s3cret", null, key, NOW);
    expect(saved.passwordEncrypted).not.toContain("s3cret");
    expect(saved.savedAt).toBe(NOW.toISOString());
    expect(agencyMailTarget({ id: "ag1", messaging: { mailServer: saved, whatsapp: null } }, key)).toEqual({
      host: "smtp.nile.test",
      port: 465,
      security: "ssl",
      username: "mail@nile.test",
      password: "s3cret",
      from: { name: "Nile Apps", address: "mail@nile.test" },
      replyTo: null,
    });
    const again = agencyMailServer("ag1", { ...SERVER, fromName: "Nile" }, null, saved, key, NOW);
    expect(again.passwordEncrypted).toBe(saved.passwordEncrypted);
    expect(again.fromName).toBe("Nile");
    expect(() => agencyMailServer("ag1", SERVER, null, null, key, NOW)).toThrow();
    // Another agency's record, or another key, can't read it.
    expect(agencyMailTarget({ id: "ag2", messaging: { mailServer: saved, whatsapp: null } }, key)).toBeNull();
    expect(agencyMailTarget({ id: "ag1", messaging: { mailServer: saved, whatsapp: null } }, Buffer.alloc(32, 1))).toBeNull();
    expect(agencyMailTarget({ id: "ag1", messaging: null }, key)).toBeNull();
  });

  it("sends a code from the agency's WABEK number with its key and instance", async () => {
    const whatsapp = agencyWhatsapp("ag1", "wk_live_123456", "inst-7", key, NOW);
    expect(whatsapp).toMatchObject({ instanceId: "inst-7", keyLast4: "3456" });
    expect(whatsapp.apiKeyEncrypted).not.toContain("wk_live_123456");
    const { calls, fetcher } = wabek({ status: 200, body: { success: true } });
    const sender = agencyOtpSender({ id: "ag1", messaging: { mailServer: null, whatsapp } }, key, "https://waabek.test", fetcher)!;
    await sender.send({ phone: "+201001234567", code: "123456", appName: "Cairo Café", expiresInSeconds: 300 });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe("https://waabek.test/api/v1/send");
    expect(calls[0]!.headers["x-api-key"]).toBe("wk_live_123456");
    expect(calls[0]!.body).toMatchObject({ to: "201001234567", code: "123456", type: "otp", instance_id: "inst-7" });
    expect(agencyOtpSender({ id: "ag2", messaging: { mailServer: null, whatsapp } }, key, "https://waabek.test", fetcher)).toBeNull();
    expect(agencyOtpSender({ id: "ag1", messaging: null }, key, "https://waabek.test", fetcher)).toBeNull();
  });

  it("tries the agency's sender first and Yallapp's once when it fails", async () => {
    const { calls, sender } = recording();
    await agencyThenPlatformSender(sender("agency"), sender("yallapp"))!.send({ phone: "+1", code: "1", appName: "A", expiresInSeconds: 60 });
    expect(calls).toEqual(["agency:+1"]);
    calls.length = 0;
    vi.spyOn(console, "error").mockImplementation(() => {});
    await agencyThenPlatformSender(sender("agency", true), sender("yallapp"))!.send({ phone: "+2", code: "1", appName: "A", expiresInSeconds: 60 });
    expect(calls).toEqual(["agency:+2", "yallapp:+2"]);
    await expect(agencyThenPlatformSender(sender("agency", true), null)!.send({ phone: "+3", code: "1", appName: "A", expiresInSeconds: 60 })).rejects.toThrow("agency is down");
    const platform = sender("yallapp");
    expect(agencyThenPlatformSender(null, platform)).toBe(platform);
    expect(agencyThenPlatformSender(null, null)).toBeNull();
    // The log never holds the code.
    expect(vi.mocked(console.error).mock.calls.flat().join(" ")).not.toMatch(/\b1\b.*code/);
    vi.mocked(console.error).mockRestore();
  });

  it("tries the agency's mailer first and Yallapp's once when it fails", async () => {
    const calls: string[] = [];
    const mailer = (name: string, fails = false) => async (m: { to: string }) => {
      calls.push(`${name}:${m.to}`);
      if (fails) throw new Error(`${name} is down`);
    };
    const message = { to: "a@b.test", subject: "s", text: "t" };
    await agencyThenPlatformMailer(mailer("agency"), mailer("yallapp"))!(message);
    vi.spyOn(console, "error").mockImplementation(() => {});
    await agencyThenPlatformMailer(mailer("agency", true), mailer("yallapp"))!(message);
    vi.mocked(console.error).mockRestore();
    expect(calls).toEqual(["agency:a@b.test", "agency:a@b.test", "yallapp:a@b.test"]);
    expect(agencyThenPlatformMailer(null, null)).toBeNull();
  });
});

describe("92.10 which agency sends a client's messages", () => {
  let store: MemoryStore;
  let agency: Agency;
  let cafe: Client;
  let stranger: Client;
  const key = () => encryptionKey();

  beforeEach(async () => {
    store = new MemoryStore();
    const { client: own } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    ({ client: cafe } = await addAgencyClient(store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW));
    ({ client: stranger } = await registerClient(store, { name: "Else", email: "x@else.test", whatsapp: "+201001234599", siteUrl: "", password: null }, NOW));
  });

  afterEach(() => vi.unstubAllGlobals());

  it("is the client's agency with white label on and something set up", async () => {
    expect(await messagingAgency(store, cafe.id)).toBeNull();
    await store.updateAgency(agency.id, { messaging: { mailServer: null, whatsapp: agencyWhatsapp(agency.id, "wk_1", null, key(), NOW) } }, NOW);
    expect((await messagingAgency(store, cafe.id))?.id).toBe(agency.id);
    expect(await messagingAgency(store, stranger.id)).toBeNull();
    expect(await messagingAgency(store, null)).toBeNull();
    // White label off (a tier where it's paid for), or the agency paused: Yallapp's again.
    await store.updateAgency(agency.id, { tier: "tier_1" }, NOW);
    expect(await messagingAgency(store, cafe.id)).toBeNull();
    await store.updateAgency(agency.id, { tier: "tier_2", status: "suspended" }, NOW);
    expect(await messagingAgency(store, cafe.id)).toBeNull();
  });

  it("sends a client's app's codes from the agency's number, others from Yallapp's", async () => {
    const { calls, fetcher } = wabek({ status: 200, body: { success: true } });
    vi.stubGlobal("fetch", fetcher);
    await store.updateAgency(agency.id, { messaging: { mailServer: null, whatsapp: agencyWhatsapp(agency.id, "wk_agency", null, key(), NOW) } }, NOW);
    const yallapp = recording();
    const forCafe = await platformSenderFor(store, { clientId: cafe.id }, yallapp.sender("yallapp"), key(), "https://waabek.test");
    await forCafe!.send({ phone: "+201001234567", code: "654321", appName: "Cairo Café", expiresInSeconds: 300 });
    expect(calls.map((c) => c.headers["x-api-key"])).toEqual(["wk_agency"]);
    expect(yallapp.calls).toEqual([]);
    const forStranger = await platformSenderFor(store, { clientId: stranger.id }, yallapp.sender("yallapp"), key(), "https://waabek.test");
    await forStranger!.send({ phone: "+201001234599", code: "654321", appName: "Else", expiresInSeconds: 300 });
    expect(yallapp.calls).toEqual(["yallapp:+201001234599"]);
  });

  it("sends a client's app's emails through the agency's server in the app's name, then Yallapp's when it fails", async () => {
    const mailServer: AppMailServer = agencyMailServer(agency.id, SERVER, "pw", null, key(), NOW);
    await store.updateAgency(agency.id, { messaging: { mailServer, whatsapp: null } }, NOW);
    const app = { ...newApp(cafe.id, null, NOW, "store"), appName: "Cairo Café" };
    await store.createApp(app);
    sent.mockReset();
    sent.mockResolvedValue(undefined);
    await sendAppMail(store, app, { to: "buyer@cairo.test", subject: "Your code", text: "123456" });
    expect(sent).toHaveBeenCalledTimes(1);
    expect(sent.mock.calls[0]![0]).toMatchObject({ host: "smtp.nile.test", password: "pw", from: { name: "Cairo Café", address: "mail@nile.test" } });
    expect(sent.mock.calls[0]![1]).toMatchObject({ to: "buyer@cairo.test", subject: "Your code" });

    // The agency's server fails: Yallapp's (here, the folder of emails) sends it.
    const dir = path.join(tmpdir(), `yallapp-9210-app-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    process.env.YALLAPP_MAIL_DIR = dir;
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      sent.mockReset();
      sent.mockRejectedValue(new Error("Login refused"));
      await sendAppMail(store, app, { to: "buyer@cairo.test", subject: "Your code", text: "123456" });
      expect(sent).toHaveBeenCalledTimes(1);
      const files = await readdir(dir);
      expect(files).toHaveLength(1);
      expect(JSON.parse(await readFile(path.join(dir, files[0]!), "utf8"))).toMatchObject({ to: "buyer@cairo.test", subject: "Your code" });
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      vi.mocked(console.error).mockRestore();
      vi.mocked(console.info).mockRestore();
      await rm(dir, { recursive: true, force: true });
    }

    // Another client's app: Yallapp's, never the agency's.
    sent.mockReset();
    const other = { ...newApp(stranger.id, null, NOW, "store"), appName: "Else" };
    await store.createApp(other);
    const dir2 = path.join(tmpdir(), `yallapp-9210-other-${Date.now()}`);
    process.env.YALLAPP_MAIL_DIR = dir2;
    vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      await sendAppMail(store, other, { to: "buyer@else.test", subject: "Your code", text: "1" });
      expect(sent).not.toHaveBeenCalled();
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      vi.mocked(console.info).mockRestore();
      await rm(dir2, { recursive: true, force: true });
    }
  });
});

describe("92.10 our emails to a white-labelled agency's clients", () => {
  it("go through the agency's server from its address, and through Yallapp's when it fails", async () => {
    const dir = path.join(tmpdir(), `yallapp-9210-mail-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    process.env.YALLAPP_MAIL_DIR = dir;
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      const store = await getStore();
      const tag = Math.random().toString(36).slice(2, 8);
      const { client: own } = await registerClient(store, { name: "Nile Studio", email: `boss-${tag}@studio.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
      const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
      await store.updateAgency(agency.id, { brand: BRAND, messaging: { mailServer: agencyMailServer(agency.id, SERVER, "pw", null, encryptionKey(), NOW), whatsapp: null } }, NOW);
      await addAgencyClient(store, agency, { name: "Cairo Café", email: `cafe-${tag}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);

      sent.mockReset();
      sent.mockResolvedValue(undefined);
      await sendMail({ to: `cafe-${tag}@cairo.test`, subject: "Your Yallapp plan", text: "Your Yallapp plan is active." });
      expect(sent).toHaveBeenCalledTimes(1);
      const [target, message] = sent.mock.calls[0]!;
      expect(target).toMatchObject({ host: "smtp.nile.test", from: { name: "Nile Apps", address: "mail@nile.test" }, replyTo: "help@nile.test" });
      expect(message).toMatchObject({ to: `cafe-${tag}@cairo.test`, subject: "Your Nile Apps plan" });
      expect(await readdir(dir).catch(() => [])).toHaveLength(0);

      // The agency's own account is Yallapp's client: Yallapp's server.
      sent.mockReset();
      await sendMail({ to: `boss-${tag}@studio.test`, subject: "Your Yallapp plan", text: "Your Yallapp plan is active." });
      expect(sent).not.toHaveBeenCalled();

      // The agency's server fails: the email still goes, from Yallapp's.
      sent.mockRejectedValue(new Error("Connection refused"));
      await sendMail({ to: `cafe-${tag}@cairo.test`, subject: "Your Yallapp plan", text: "Your Yallapp plan is active." });
      const mails = await Promise.all((await readdir(dir)).map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { to: string; subject: string }));
      expect(mails.map((m) => m.subject).sort()).toEqual(["Your Nile Apps plan", "Your Yallapp plan"]);
      expect(String(vi.mocked(console.error).mock.calls.flat().join(" "))).not.toContain("pw");
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      vi.mocked(console.error).mockRestore();
      vi.mocked(console.info).mockRestore();
      await rm(dir, { recursive: true, force: true });
    }
  });
});
