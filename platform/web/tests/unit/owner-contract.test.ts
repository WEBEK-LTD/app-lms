import { deflateSync } from "node:zlib";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { CONTRACT_APP_DAYS, inAppState, readContractPdfLink } from "@/lib/contracts/in-app";
import { remindContracts } from "@/lib/contracts/remind";
import { cancelContract } from "@/lib/contracts/service";
import { hashPassword } from "@/lib/auth/password";
import { newId } from "@/lib/crypto/tokens";
import { handleOwner } from "@/lib/owner/service";
import { MemoryStaffStore } from "@/lib/staff/store/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { expectOwnerContract } from "./owner-contract";
import { KEY, NOW } from "./helpers";
import { PASSWORD, phoneWith, world, type Phone } from "./owner-content-kit";

/** 315 The contract in Yallapp Business: shown to the owner, a week, then the app waits for it. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PARTY = { name: "Yallapp Test Company", registration: "Trade register 000000 (test)", address: "Cairo", email: "contracts@yallapp.test" };
const DAY = 86_400_000;
let phone: Phone;
let now: Date;
let mails: { key: string; to: string; values: Record<string, unknown> }[];

/** A drawn line on white. */
function signature(): string {
  const size = 40;
  const rows = Buffer.alloc(size * (size * 4 + 1), 255);
  for (let y = 0; y < size; y++) {
    rows[y * (size * 4 + 1)] = 0;
    if (y > 15 && y < 22) for (let x = 5; x < 35; x++) rows.set([0, 0, 0, 255], y * (size * 4 + 1) + 1 + x * 4);
  }
  const crc = (b: Buffer) => {
    let c = ~0;
    for (const byte of b) {
      c ^= byte;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return ~c >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 6, 0, 0, 0], 8);
  return `data:image/png;base64,${Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]).toString("base64")}`;
}

async function ask(method: string, path: string, body?: unknown, token = phone.token) {
  const result = await handleOwner(
    {
      store: world.store,
      now,
      ip: "198.51.100.7",
      signingSecret: SECRET,
      encryptionKey: KEY,
      baseUrl: "https://yallapp.test",
      paymentUrls: {},
      media: null,
      mail: async () => undefined,
      contractMail: async (key, to, values) => void mails.push({ key, to, values }),
    },
    { method, path: path.split("/"), query: new URLSearchParams(), body, token, acceptLanguage: "en" },
  );
  expectOwnerContract(method.toLowerCase(), `/${path}`, result);
  return result as { status: number; body: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
}
const later = async (days: number) => {
  now = new Date(now.getTime() + days * DAY);
  // A phone's access token lasts minutes: signed in again.
  return (await handleOwner({ store: world.store, now, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined }, { method: "POST", path: ["auth", "sign-in"], query: new URLSearchParams(), body: { email: "leyla@shop.test", password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.0.10" } }, token: null, acceptLanguage: "en" }) as { body: { access_token: string } }).body.access_token;
};

beforeEach(async () => {
  clearPlatformSettingsCache();
  mails = [];
  now = NOW;
  phone = await phoneWith({ appType: "store", connector: { kind: "catalog" }, appName: "Kaya" });
  await world.store.setPlatformSetting("contractParty", PARTY as never, "test", NOW);
  // 317.13 The day the team has to mark who needs none is over.
  await world.store.setPlatformSetting("contractsStart", { at: new Date(NOW.getTime() - DAY).toISOString() }, "test", NOW);
});
const pay = () => recordBankTransfer({ store: world.store, now, encryptionKey: KEY }, { client: phone.client, app: phone.app, plan: "pro", months: 12, amountCents: 50_000, currency: "USD", reference: "REF-1", recordedBy: "team@yallapp.test" });

describe("315 the contract in the app", () => {
  it("asks nothing of an account without a plan running", async () => {
    const [license] = await world.store.listLicensesByClient(phone.client.id);
    await world.store.updateLicense(license!.id, { expiresAt: new Date(NOW.getTime() - DAY) }, NOW);
    expect((await ask("GET", "contract")).body).toEqual({ to_sign: null, signed: [] });
    expect(await world.store.listContracts({})).toEqual([]);
  });

  it("makes a subscriber's from before, gives a week from the first time it's shown, then waits for it", async () => {
    await pay();
    const { to_sign: first } = (await ask("GET", "contract")).body;
    expect(first).toMatchObject({ language: "en", overdue: false, due_at: new Date(NOW.getTime() + CONTRACT_APP_DAYS * DAY).toISOString(), parties: { yallapp: PARTY.name } });
    expect(first.blocks.length).toBeGreaterThan(10);
    expect(first.email).not.toContain("leyla@");
    const token = await later(6.9);
    expect((await ask("GET", "contract", undefined, token)).body.to_sign).toMatchObject({ id: first.id, overdue: false, due_at: first.due_at });
    const last = await later(0.2);
    expect((await ask("GET", "contract", undefined, last)).body.to_sign.overdue).toBe(true);
    expect(inAppState((await world.store.listContracts({}))[0]!, now)).toBe("late");
    expect(await world.store.listContracts({})).toHaveLength(1);
  });

  it("asks nothing in the first day, nor of an account that needs none or of an agency's client", async () => {
    await pay();
    await world.store.setPlatformSetting("contractsStart", { at: NOW.toISOString() }, "test", NOW);
    expect((await ask("GET", "contract")).body.to_sign).toBeNull();
    expect(await world.store.listContracts({})).toEqual([]);
    const next = await later(1);
    expect((await ask("GET", "contract", undefined, next)).body.to_sign).not.toBeNull();
    await world.store.updateClient(phone.client.id, { agencyId: newId() }, now);
    const token = await later(8);
    expect((await ask("GET", "contract", undefined, token)).body.to_sign).toBeNull();
    await world.store.updateClient(phone.client.id, { agencyId: null, contractChoice: "not_needed" }, now);
    expect((await ask("GET", "contract", undefined, token)).body.to_sign).toBeNull();
  });

  it("signs with the emailed code, and keeps the signed copy to open", async () => {
    await pay();
    const { to_sign: c } = (await ask("GET", "contract")).body;
    const sign = { name: "Leyla Kaya", title: "Owner", agree: true, image: signature(), content_hash: c.content_hash, proof: "" };
    expect((await ask("POST", "contract/sign", sign)).body.errors).toHaveProperty("code");
    expect((await ask("POST", "contract/code")).status).toBe(200);
    const code = String(mails.find((m) => m.key === "contract_code")!.values.code);
    expect((await ask("POST", "contract/verify", { code: code === "000000" ? "111111" : "000000" })).body.errors.code).toBeTruthy();
    const { proof } = (await ask("POST", "contract/verify", { code })).body;
    expect((await ask("POST", "contract/sign", { ...sign, proof, agree: false })).body.errors).toHaveProperty("agree");
    expect((await ask("POST", "contract/sign", { ...sign, proof, content_hash: "0".repeat(64) })).status).toBe(409);
    const done = await ask("POST", "contract/sign", { ...sign, proof });
    expect(done.status).toBe(200);
    expect(done.body.to_sign).toBeNull();
    expect(done.body.signed).toMatchObject([{ number: c.number, version: 1, signer: "Leyla Kaya" }]);
    expect(mails.map((m) => m.key)).toEqual(expect.arrayContaining(["contract_signed", "contract_signed_team"]));
    const link = new URL(done.body.signed[0].pdf_url).searchParams.get("t");
    expect(readContractPdfLink(link, SECRET, now)).toMatchObject({ version: 1 });
    expect(readContractPdfLink(link, SECRET, new Date(now.getTime() + 16 * 60_000))).toBeNull();
    expect(readContractPdfLink(`${link!.slice(0, -1)}x`, SECRET, now)).toBeNull();
    const [contract] = await world.store.listContracts({});
    expect(contract).toMatchObject({ status: "signed", appShownAt: null });
    const [audit] = await world.store.listContractSignatures(contract!.id);
    expect(audit).toMatchObject({ method: "touch", signerTitle: "Owner" });
    expect(audit!.userAgent).toContain("Yallapp Business");
  });

  it("asks only the owner, and nothing once the team cancelled it", async () => {
    await pay();
    await ask("GET", "contract");
    const [contract] = await world.store.listContracts({});
    await cancelContract({ store: world.store, now }, contract!.id, "team@yallapp.test", "");
    expect((await ask("GET", "contract")).body.to_sign).toBeNull();
    expect(await world.store.listContracts({})).toHaveLength(1);
    expect((await ask("POST", "contract/code")).status).toBe(404);
  });

  it("shows the team who signed and who didn't", async () => {
    await pay();
    vi.stubEnv("SUPER_ADMIN_EMAILS", "boss@yallapp.test");
    const staff = new MemoryStaffStore();
    await world.store.createUser({ email: "boss@yallapp.test", name: "Boss", passwordHash: await hashPassword(PASSWORD), now });
    const team = async (method: string, path: string, body?: unknown, token: string | null = null) =>
      (await handleOwner({ store: world.store, staff, now, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined }, { method, path: path.split("/"), query: new URLSearchParams(), body, token, acceptLanguage: "en" })) as { status: number; body: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
    const signIn = async () => (await team("POST", "auth/sign-in", { email: "boss@yallapp.test", password: PASSWORD, staff: true, device: { name: "Phone", platform: "ios" } })).body.staff.access_token as string;
    const list = async () => {
      const result = await team("GET", "staff/contracts", undefined, await signIn());
      expectOwnerContract("get", "/staff/contracts", result);
      return result.body.items.map((i: { state: string; name: string }) => [i.state, i.name]);
    };
    expect(await list()).toEqual([["no_contract", "Leyla Kaya"]]);
    await ask("GET", "contract");
    expect((await list())[0][0]).toBe("shown");
    now = new Date(now.getTime() + 8 * DAY);
    expect((await list())[0][0]).toBe("late");
    vi.unstubAllEnvs();
  });
});

describe("315 the contract's reminders", () => {
  it("tells the owner as the week ends, and stops once it is signed or long past", async () => {
    await pay();
    await phone.call("PUT", "me/push-token", { body: { token: "phone-token-1" } });
    await ask("GET", "contract");
    const at = async (days: number) => {
      const seen: { title: string; data: Record<string, string> }[] = [];
      await remindContracts({ store: world.store, now: new Date(NOW.getTime() + days * DAY), account: null, capture: async (p) => void seen.push(p.message) });
      return seen;
    };
    expect(await at(3)).toEqual([]);
    expect(await at(5.5)).toMatchObject([{ title: "Your contract with Yallapp", data: { kind: "account_notices", open: "contract" } }]);
    expect(await at(7.5)).toHaveLength(1);
    expect(await at(9)).toEqual([]);
  });
});
