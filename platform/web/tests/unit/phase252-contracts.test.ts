import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { beforeEach, describe, expect, it } from "vitest";
import { ROLE_PERMISSIONS } from "@/lib/admin/permissions";
import { contractsOfAccount } from "@/lib/contracts/account";
import { canonicalContent, contentHash } from "@/lib/contracts/content";
import { DEFAULT_TEMPLATES } from "@/lib/contracts/default-templates";
import { LOGO } from "@/lib/contracts/logo";
import { renderContractPdf, verifyCode, verifyUrl } from "@/lib/contracts/pdf";
import {
  cancelContract,
  changeContract,
  checkSigningCode,
  CODE_MINUTES,
  CONTRACT_KEEP_DAYS,
  contractDeletesOn,
  keepContractsOfDeletedAccount,
  purgeContractsOfDeletedAccounts,
  codeHash,
  contractStatusOf,
  createContract,
  ensureDefaultTemplates,
  mailSignedCopies,
  markOpened,
  maskEmail,
  newestTemplates,
  readFields,
  requestSigningCode,
  resendContract,
  sendContract,
  signContract,
  signingView,
  verifySigned,
  versionIntact,
  type ContractDeps,
  type Mail,
} from "@/lib/contracts/service";
import { signaturePng } from "@/lib/contracts/signature";
import { contractBlocks, fillContract, unknownPlaceholders } from "@/lib/contracts/template";
import { CONTRACT_FIELDS, type ContractFields, type ContractTemplate } from "@/lib/contracts/types";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";

/**
 * 252 Contracts: templates and their words, the content hash, the signature
 * image, and the whole flow on the memory store (draft, send, open, email
 * code, sign, a new version, cancel), with what is locked and who sees what.
 * With CONTRACT_PDF_DIR set, the PDFs are written there to be looked at.
 */

beforeEach(() => clearPlatformSettingsCache());

const T0 = new Date("2026-12-05T09:00:00Z");
const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PARTY = { name: "Yallapp Test Company", registration: "Trade register 000000 (test)", address: "Test street 1, Cairo", email: "contracts@yallapp.test" };

/** A small PNG as a signature: a dark line on white, or none (blank, transparent), or a filled box. */
function png(width = 120, height = 40, look: "line" | "blank" | "transparent" | "filled" = "line"): string {
  const rows: Buffer[] = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4, look === "transparent" ? 0 : look === "filled" ? 0 : 255);
    row[0] = 0;
    if (look === "filled") for (let x = 0; x < width; x++) row[1 + x * 4 + 3] = 255;
    if (look === "line" && y === height >> 1) for (let x = 10; x < width - 10; x++) row.fill(0, 1 + x * 4, 1 + x * 4 + 3);
    rows.push(row);
  }
  const chunk = (type: string, data: Buffer) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, "latin1");
    data.copy(out, 8);
    out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "latin1"), data])), 8 + data.length);
    return out;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const bytes = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

function crc32(data: Buffer): number {
  let c = ~0;
  for (const byte of data) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

const FIELDS: ContractFields = {
  client_company: "Nile Academy",
  service: "Pro plan app for one academy",
  service_details: "Android and iOS apps from the academy's WordPress site.",
  price: "USD 1,200 a year",
  period: "12 months from 1 January 2027",
  our_duties: "Monthly check of the app's store listings\nHelp with the first App Store review",
  client_duties: "",
};

interface Sent {
  key: string;
  to: string;
  values: Record<string, unknown>;
  lang?: string;
  attachments?: { filename: string; content: Buffer }[];
}

function setup() {
  const store = new MemoryStore();
  const sent: Sent[] = [];
  const mail: Mail = async (key, to, values, options) => {
    sent.push({ key, to, values, lang: options.lang, attachments: options.attachments as Sent["attachments"] });
  };
  let now = T0;
  const deps = (): ContractDeps => ({ store, now, secret: SECRET, baseUrl: "https://yallapp.test", mail });
  return {
    store,
    sent,
    deps,
    at: (minutes: number) => {
      now = new Date(T0.getTime() + minutes * 60_000);
    },
  };
}

async function template(store: MemoryStore, lang: "en" | "ar" | "tr" = "en"): Promise<ContractTemplate> {
  await ensureDefaultTemplates(store, T0);
  return newestTemplates(await store.listContractTemplates()).find((t) => t.lang === lang)!;
}

const tokenOf = (mail: Sent) => /\/contracts\/sign\/([A-Za-z0-9_-]+)/.exec(String(mail.values.link))![1]!;
const codeOf = (mail: Sent) => String(mail.values.code);
const who = { ip: "203.0.113.7", userAgent: "Test browser" };

describe("252 the template's words", () => {
  it("fills the fields, gives a point per line and drops a line left empty", () => {
    const text = "## Title {{client_company}}\n- {{our_duties}}\n- {{client_duties}}\nPrice: {{price}}";
    expect(fillContract(text, { client_company: "Acme", our_duties: "One\nTwo", client_duties: "", price: "$5" })).toBe("## Title Acme\n- One\n- Two\nPrice: $5");
    expect(unknownPlaceholders("{{client_company}} {{typo_field}}")).toEqual(["typo_field"]);
    expect(contractBlocks("## A\n- b\nc").map((b) => b.kind)).toEqual(["heading", "point", "paragraph"]);
  });

  it("starts with a draft service agreement in English, Arabic and Turkish that says who owns what", async () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const t = DEFAULT_TEMPLATES[lang];
      expect(unknownPlaceholders(`${t.title}\n${t.body}`)).toEqual([]);
      for (const field of CONTRACT_FIELDS) expect(t.body).toContain(`{{${field}}}`);
      // The stores' fees, rules and decisions are between the client and the stores.
      expect(t.body).toMatch(/Apple/);
      expect(t.body).toMatch(/Google/);
      expect(t.body).toMatch(/Studio/);
    }
    // Yallapp does the technical part only, and the client has full control of their app and business.
    expect(DEFAULT_TEMPLATES.en.body).toContain("Yallapp is a technical provider only");
    expect(DEFAULT_TEMPLATES.en.body).toContain("The client has full control");
    expect(DEFAULT_TEMPLATES.ar.body).toContain("Yallapp مزوّد تقني فقط");
    expect(DEFAULT_TEMPLATES.ar.body).toContain("التحكم الكامل للعميل");
    expect(DEFAULT_TEMPLATES.tr.body).toContain("Yallapp yalnızca teknik hizmet sağlayıcıdır");
    expect(DEFAULT_TEMPLATES.tr.body).toContain("Tam kontrol müşteridedir");
    // Building the app isn't connecting it: the integration is the client's, a separate paid service if Yallapp does it.
    expect(DEFAULT_TEMPLATES.en.body).toContain("Yallapp has no access to the client's website");
    expect(DEFAULT_TEMPLATES.en.body).toContain("it is a separate service with its own price");
    expect(DEFAULT_TEMPLATES.ar.body).toContain("ليس لدى Yallapp أي وصول إلى موقع العميل");
    expect(DEFAULT_TEMPLATES.tr.body).toContain("Yallapp'in müşterinin sitesine, sunucusuna");
    for (const lang of ["en", "ar", "tr"] as const) expect(DEFAULT_TEMPLATES[lang].body.match(/^## /gm)).toHaveLength(16);
    const { store } = setup();
    await ensureDefaultTemplates(store, T0);
    await ensureDefaultTemplates(store, T0);
    const all = await store.listContractTemplates();
    expect(all).toHaveLength(3);
    // A lawyer reviewed them (the owner, 5 December 2026).
    expect(all.every((t) => t.review === "reviewed" && t.version === 1)).toBe(true);
  });

  it("checks the fields", () => {
    expect(readFields({ ...FIELDS, client_company: " " }).errors.client_company).toBeTruthy();
    expect(readFields({ ...FIELDS, service_details: "x".repeat(4001) }).errors.service_details).toBeTruthy();
    expect(readFields(FIELDS).errors).toEqual({});
  });
});

describe("252 the content hash and the signature image", () => {
  it("hashes exactly what is signed", () => {
    const content = { number: "YC-ABC234", version: 1, lang: "en" as const, title: "T", body: "B", parties: { yallapp: PARTY, client: { company: "C", email: "c@x.test" } } };
    expect(contentHash(content)).toMatch(/^[0-9a-f]{64}$/);
    expect(contentHash(content)).toBe(contentHash({ ...content }));
    expect(contentHash({ ...content, body: "B." })).not.toBe(contentHash(content));
    expect(contentHash({ ...content, version: 2 })).not.toBe(contentHash(content));
    expect(canonicalContent(content)).toContain('"number":"YC-ABC234"');
  });

  it("takes a PNG data URL only, within its size", () => {
    expect(signaturePng(png())).not.toBeNull();
    expect(signaturePng("data:image/svg+xml;base64,PHN2Zz4=")).toBeNull();
    expect(signaturePng("data:image/png;base64,AAAA")).toBeNull();
    expect(signaturePng(png(3000, 40))).toBeNull();
    // No ink (a blank box, or a transparent one), or a box filled in: refused.
    expect(signaturePng(png(120, 40, "blank"))).toBeNull();
    expect(signaturePng(png(120, 40, "transparent"))).toBeNull();
    expect(signaturePng(png(120, 40, "filled"))).toBeNull();
  });
});

describe("252 a contract from draft to signed", () => {
  it("is a draft first, can't be sent without Yallapp's details, then goes to the client's email", async () => {
    const { store, sent, deps } = setup();
    const contract = await createContract(deps(), { template: await template(store), clientId: null, recipientEmail: "Mona@Nile.test", fields: FIELDS, actor: "admin@yallapp.test" });
    expect(contract).toMatchObject({ status: "draft", currentVersion: 1, recipientEmail: "mona@nile.test" });
    expect(contract.number).toMatch(/^YC-[2-9A-HJ-NP-Z]{6}$/);
    expect(await sendContract(deps(), contract.id, "admin@yallapp.test")).toEqual({ ok: false, reason: "no_party" });
    await store.setPlatformSetting("contractParty", PARTY, "admin@yallapp.test", T0);
    clearPlatformSettingsCache();
    expect(await sendContract(deps(), contract.id, "admin@yallapp.test")).toEqual({ ok: true });
    const [link] = sent;
    expect(link).toMatchObject({ key: "contract_sent", to: "mona@nile.test", lang: "en" });
    const [v1] = await store.listContractVersions(contract.id);
    // The words took Yallapp's details when sent, and their hash still holds.
    expect(v1!.parties.yallapp).toEqual(PARTY);
    expect(v1!.body).toContain("Yallapp Test Company");
    expect(v1!.body).toContain("Monthly check of the app's store listings");
    expect(versionIntact(contract, v1!)).toBe(true);
    expect((await store.getContract(contract.id))!.status).toBe("sent");
    // Sent words never change.
    expect(await store.updateDraftContractVersion(v1!.id, { title: "x", body: "x", fields: FIELDS, parties: v1!.parties, contentHash: "x" })).toBe(false);
    expect(tokenOf(link!)).toMatch(/^[A-Za-z0-9_-]{40,}$/);
  });

  it("is opened, confirmed with an email code (wrong, expired, used once) and signed once", async () => {
    const { store, sent, deps, at } = setup();
    await store.setPlatformSetting("contractParty", PARTY, "a", T0);
    clearPlatformSettingsCache();
    const contract = await createContract(deps(), { template: await template(store), clientId: null, recipientEmail: "mona@nile.test", fields: FIELDS, actor: "a" });
    await sendContract(deps(), contract.id, "a");
    const token = tokenOf(sent[0]!);
    expect(await signingView(store, "not-a-real-token-at-all-000000")).toBeNull();
    let view = (await signingView(store, token))!;
    expect(view.state).toBe("sign");
    await markOpened(deps(), view, who);
    expect((await store.getContract(contract.id))!.status).toBe("opened");
    view = (await signingView(store, token))!;

    // No code yet: no signature.
    const input = { name: "Mona Adel", title: "Owner", agree: true, method: "drawn", typedText: "", image: png(), shownHash: view.version.contentHash };
    expect(await signContract(deps(), view, input, undefined, who)).toEqual({ ok: false, reason: "need_code" });

    expect(await requestSigningCode(deps(), view, who)).toEqual({ ok: true });
    const code = codeOf(sent.at(-1)!);
    expect(sent.at(-1)).toMatchObject({ key: "contract_code", to: "mona@nile.test" });
    const wrong = code === "000000" ? "111111" : "000000";
    expect(await checkSigningCode(deps(), view, wrong, who)).toEqual({ ok: false, reason: "wrong", left: 4 });
    // Expired after 10 minutes.
    at(CODE_MINUTES + 1);
    expect(await checkSigningCode(deps(), view, code, who)).toEqual({ ok: false, reason: "expired" });
    at(12);
    await requestSigningCode(deps(), view, who);
    const fresh = codeOf(sent.at(-1)!);
    const checked = await checkSigningCode(deps(), view, fresh, who);
    expect(checked.ok).toBe(true);
    const cookie = checked.ok ? checked.cookie : "";
    // The same code can't be confirmed twice.
    expect(await checkSigningCode(deps(), view, fresh, who)).toEqual({ ok: false, reason: "expired" });

    // What was shown must be what is signed; every field is checked.
    expect(await signContract(deps(), view, { ...input, shownHash: "0".repeat(64) }, cookie, who)).toEqual({ ok: false, reason: "changed" });
    expect(await signContract(deps(), view, { ...input, agree: false }, cookie, who)).toEqual({ ok: false, reason: "agree" });
    expect(await signContract(deps(), view, { ...input, image: "data:image/png;base64,AAAA" }, cookie, who)).toEqual({ ok: false, reason: "signature" });
    expect(await signContract(deps(), view, { ...input, method: "typed", typedText: "" }, cookie, who)).toEqual({ ok: false, reason: "signature" });
    expect(await signContract(deps(), view, input, `${cookie.split(".")[0]}.forged-proof-000000000000`, who)).toEqual({ ok: false, reason: "need_code" });

    const signed = await signContract(deps(), view, input, cookie, who);
    expect(signed.ok).toBe(true);
    if (!signed.ok) return;
    expect(signed.signature).toMatchObject({ signerName: "Mona Adel", signerTitle: "Owner", signerEmail: "mona@nile.test", method: "drawn", ip: "203.0.113.7", userAgent: "Test browser", contentHash: view.version.contentHash });
    expect((await store.getContract(contract.id))!.status).toBe("signed");
    // Once: the code is used, and the version is signed.
    expect(await signContract(deps(), view, input, cookie, who)).toEqual({ ok: false, reason: "need_code" });
    const after = (await signingView(store, token))!;
    expect(after.state).toBe("signed");
    expect(await requestSigningCode(deps(), after, who)).toEqual({ ok: false, reason: "not_signable" });

    // Both sides get the signed PDF.
    await mailSignedCopies(deps(), view, signed.signature, token);
    const copies = sent.filter((m) => m.key === "contract_signed" || m.key === "contract_signed_team");
    expect(copies.map((m) => m.to)).toEqual(["mona@nile.test", "contracts@yallapp.test"]);
    for (const m of copies) expect(m.attachments?.[0]?.content.subarray(0, 5).toString()).toBe("%PDF-");

    const kinds = (await store.listContractEvents(contract.id)).map((e) => e.kind);
    expect(kinds).toEqual(["created", "sent", "opened", "code_sent", "code_sent", "code_verified", "signed"]);
  });

  it("limits the codes per version and the tries per code", async () => {
    const { store, sent, deps } = setup();
    await store.setPlatformSetting("contractParty", PARTY, "a", T0);
    clearPlatformSettingsCache();
    const contract = await createContract(deps(), { template: await template(store), clientId: null, recipientEmail: "x@y.test", fields: FIELDS, actor: "a" });
    await sendContract(deps(), contract.id, "a");
    const view = (await signingView(store, tokenOf(sent[0]!)))!;
    for (let i = 0; i < 5; i++) expect(await requestSigningCode(deps(), view, { ...who, ip: `198.51.100.${i}` })).toEqual({ ok: true });
    expect(await requestSigningCode(deps(), view, { ...who, ip: "198.51.100.99" })).toEqual({ ok: false, reason: "too_many" });
    const code = codeOf(sent.at(-1)!);
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 4; i >= 1; i--) expect(await checkSigningCode(deps(), view, wrong, who)).toEqual({ ok: false, reason: "wrong", left: i });
    expect(await checkSigningCode(deps(), view, wrong, who)).toEqual({ ok: false, reason: "attempts" });
    expect(await checkSigningCode(deps(), view, code, who)).toEqual({ ok: false, reason: "attempts" });
    expect(codeHash(SECRET, "a", "123456")).not.toBe(codeHash(SECRET, "b", "123456"));
  });

  it("changes only by a new version, sent at once; the signed one stays as it was", async () => {
    const { store, sent, deps } = setup();
    await store.setPlatformSetting("contractParty", PARTY, "a", T0);
    clearPlatformSettingsCache();
    const tmpl = await template(store);
    const contract = await createContract(deps(), { template: tmpl, clientId: null, recipientEmail: "mona@nile.test", fields: FIELDS, actor: "a" });
    // The draft's words can change before it is sent.
    expect(await changeContract(deps(), contract.id, { fields: { ...FIELDS, price: "USD 1,000 a year" }, recipientEmail: "mona@nile.test", template: tmpl, actor: "a" })).toEqual({ ok: true, newVersion: false });
    expect((await store.listContractVersions(contract.id))).toHaveLength(1);
    await sendContract(deps(), contract.id, "a");
    const token1 = tokenOf(sent.at(-1)!);
    const view = (await signingView(store, token1))!;
    await requestSigningCode(deps(), view, who);
    const checked = await checkSigningCode(deps(), view, codeOf(sent.at(-1)!), who);
    const signed = await signContract(deps(), view, { name: "Mona Adel", title: "Owner", agree: true, method: "typed", typedText: "Mona Adel", image: png(), shownHash: view.version.contentHash }, checked.ok ? checked.cookie : "", who);
    expect(signed.ok).toBe(true);
    const v1 = (await store.listContractVersions(contract.id))[0]!;

    const result = await changeContract(deps(), contract.id, { fields: { ...FIELDS, price: "USD 1,500 a year" }, recipientEmail: "mona@nile.test", template: tmpl, actor: "a" });
    expect(result).toEqual({ ok: true, newVersion: true });
    const [old, v2] = await store.listContractVersions(contract.id);
    expect(old).toEqual(v1);
    expect(old!.status).toBe("signed");
    expect(await store.getContractSignature(old!.id)).not.toBeNull();
    expect(v2).toMatchObject({ version: 2, status: "sent" });
    expect(v2!.body).toContain("USD 1,500 a year");
    expect((await store.getContract(contract.id))!.status).toBe("new_version");
    expect(sent.at(-1)).toMatchObject({ key: "contract_sent", to: "mona@nile.test" });
    // The first link still opens the signed version; the new one signs version 2.
    expect((await signingView(store, token1))!.state).toBe("signed");
    const token2 = tokenOf(sent.at(-1)!);
    expect((await signingView(store, token2))!.version.version).toBe(2);
    // Sending again gives a new link; the earlier one stops working.
    expect(await resendContract(deps(), contract.id, "a")).toEqual({ ok: true });
    expect(await signingView(store, token2)).toBeNull();
    const token3 = tokenOf(sent.at(-1)!);
    expect((await signingView(store, token3))!.state).toBe("sign");
    // A version not yet signed is replaced by the next one.
    await changeContract(deps(), contract.id, { fields: FIELDS, recipientEmail: "mona@nile.test", template: tmpl, actor: "a" });
    expect((await signingView(store, token3))!.state).toBe("replaced");
    expect((await store.listContractVersions(contract.id)).map((v) => v.status)).toEqual(["signed", "superseded", "sent"]);
  });

  it("is cancelled: nothing waits to be signed, signed versions stay", async () => {
    const { store, sent, deps } = setup();
    await store.setPlatformSetting("contractParty", PARTY, "a", T0);
    clearPlatformSettingsCache();
    const contract = await createContract(deps(), { template: await template(store, "ar"), clientId: null, recipientEmail: "x@y.test", fields: FIELDS, actor: "a" });
    expect(contract.lang).toBe("ar");
    await sendContract(deps(), contract.id, "a");
    expect(sent[0]!.lang).toBe("ar");
    expect(await cancelContract(deps(), contract.id, "a", "Not needed")).toEqual({ ok: true });
    expect(await cancelContract(deps(), contract.id, "a", "")).toEqual({ ok: false, reason: "cancelled" });
    const view = (await signingView(store, tokenOf(sent[0]!)))!;
    expect(view.state).toBe("cancelled");
    expect(await requestSigningCode(deps(), view, who)).toEqual({ ok: false, reason: "not_signable" });
    expect(await changeContract(deps(), contract.id, { fields: FIELDS, recipientEmail: "x@y.test", template: await template(store, "ar"), actor: "a" })).toEqual({ ok: false, reason: "cancelled" });
    expect((await store.listContracts({ statuses: ["cancelled"] })).map((c) => c.id)).toEqual([contract.id]);
  });
});

describe("252 an account's contracts after it is deleted", () => {
  it("keeps them 90 days (signed versions as they were, a waiting one cancelled), then deletes them", async () => {
    const { store, sent, deps } = setup();
    await store.setPlatformSetting("contractParty", PARTY, "a", T0);
    clearPlatformSettingsCache();
    const tmpl = await template(store);
    const { registerClient } = await import("@/lib/auth/accounts");
    const { client } = await registerClient(store, { name: "Acme", email: "owner@acme.test", whatsapp: "+201000002520", siteUrl: "https://acme.test", password: null }, T0);
    const signedOne = await createContract(deps(), { template: tmpl, clientId: client.id, recipientEmail: "owner@acme.test", fields: FIELDS, actor: "a" });
    await sendContract(deps(), signedOne.id, "a");
    const view = (await signingView(store, tokenOf(sent.at(-1)!)))!;
    await requestSigningCode(deps(), view, who);
    const checked = await checkSigningCode(deps(), view, codeOf(sent.at(-1)!), who);
    expect((await signContract(deps(), view, { name: "Owner Name", title: "Owner", agree: true, method: "drawn", typedText: "", image: png(), shownHash: view.version.contentHash }, checked.ok ? checked.cookie : "", who)).ok).toBe(true);
    const waiting = await createContract(deps(), { template: tmpl, clientId: client.id, recipientEmail: "owner@acme.test", fields: FIELDS, actor: "a" });
    await sendContract(deps(), waiting.id, "a");
    const waitingToken = tokenOf(sent.at(-1)!);
    const other = await createContract(deps(), { template: tmpl, clientId: null, recipientEmail: "x@y.test", fields: FIELDS, actor: "a" });

    expect(await keepContractsOfDeletedAccount(store, client.id, T0)).toBe(2);
    expect(await keepContractsOfDeletedAccount(store, client.id, T0)).toBe(0);
    const kept = (await store.getContract(signedOne.id))!;
    expect(kept.accountDeletedAt).toEqual(T0);
    expect(contractDeletesOn(kept)).toEqual(new Date(T0.getTime() + CONTRACT_KEEP_DAYS * 86_400_000));
    expect(kept.status).toBe("signed");
    expect((await store.listContractVersions(signedOne.id))[0]!.status).toBe("signed");
    // The waiting one can't be signed once the account is gone.
    expect((await store.getContract(waiting.id))!.status).toBe("cancelled");
    expect((await signingView(store, waitingToken))!.state).toBe("cancelled");

    const day = 86_400_000;
    expect(await purgeContractsOfDeletedAccounts(store, new Date(T0.getTime() + (CONTRACT_KEEP_DAYS - 1) * day))).toBe(0);
    expect(await store.getContract(signedOne.id)).not.toBeNull();
    expect(await purgeContractsOfDeletedAccounts(store, new Date(T0.getTime() + (CONTRACT_KEEP_DAYS + 1) * day))).toBe(2);
    expect(await store.getContract(signedOne.id)).toBeNull();
    expect(await store.listContractVersions(signedOne.id)).toEqual([]);
    expect(await store.listContractSignatures(signedOne.id)).toEqual([]);
    expect(await store.listContractEvents(signedOne.id)).toEqual([]);
    // A contract of no account is never touched.
    expect(await store.getContract(other.id)).not.toBeNull();
  });
});

describe("252 status, who sees what, who may change it", () => {
  it("names the contract's status from its versions", () => {
    expect(contractStatusOf([{ version: 1, status: "draft" }], false)).toBe("draft");
    expect(contractStatusOf([{ version: 1, status: "sent" }], false)).toBe("sent");
    expect(contractStatusOf([{ version: 1, status: "opened" }], false)).toBe("opened");
    expect(contractStatusOf([{ version: 1, status: "signed" }], false)).toBe("signed");
    expect(contractStatusOf([{ version: 1, status: "signed" }, { version: 2, status: "sent" }], false)).toBe("new_version");
    expect(contractStatusOf([{ version: 1, status: "signed" }, { version: 2, status: "opened" }], false)).toBe("new_version");
    expect(contractStatusOf([{ version: 1, status: "signed" }], true)).toBe("cancelled");
  });

  it("shows an account its sent contracts, and those sent to its confirmed email", async () => {
    const { store, deps } = setup();
    await store.setPlatformSetting("contractParty", PARTY, "a", T0);
    clearPlatformSettingsCache();
    const tmpl = await template(store);
    const mine = await createContract(deps(), { template: tmpl, clientId: null, recipientEmail: "owner@acme.test", fields: FIELDS, actor: "a" });
    const draft = await createContract(deps(), { template: tmpl, clientId: null, recipientEmail: "owner@acme.test", fields: FIELDS, actor: "a" });
    await sendContract(deps(), mine.id, "a");
    expect((await contractsOfAccount(store, "client-1", { email: "owner@acme.test", emailVerifiedAt: T0 })).map((c) => c.id)).toEqual([mine.id]);
    expect(await contractsOfAccount(store, "client-1", { email: "owner@acme.test", emailVerifiedAt: null })).toEqual([]);
    expect(draft.status).toBe("draft");
    expect(maskEmail("owner@acme.test")).toBe("o•••@acme.test");
  });

  it("lets the owner and admins manage contracts, not support or viewers", () => {
    expect(ROLE_PERMISSIONS.owner).toContain("contracts.manage");
    expect(ROLE_PERMISSIONS.admin).toContain("contracts.manage");
    expect(ROLE_PERMISSIONS.support).not.toContain("contracts.manage");
    expect(ROLE_PERMISSIONS.viewer).not.toContain("contracts.manage");
  });
});

describe("252 the PDF", () => {
  it("has the words, both parties, the signature, the audit record and the hash, in English, Arabic and Turkish", async () => {
    const out = process.env.CONTRACT_PDF_DIR;
    if (out) mkdirSync(out, { recursive: true });
    for (const lang of ["en", "ar", "tr"] as const) {
      const { store, sent, deps } = setup();
      await store.setPlatformSetting("contractParty", { ...PARTY, name: lang === "ar" ? "شركة يلا آب التجريبية" : PARTY.name }, "a", T0);
      clearPlatformSettingsCache();
      const fields = lang === "ar" ? { ...FIELDS, client_company: "أكاديمية النيل", service: "تطبيق باقة Pro لأكاديمية واحدة", price: "1,200 دولار في السنة", period: "12 شهرًا من 1 يناير 2027", our_duties: "مراجعة شهرية لصفحات المتجر" } : FIELDS;
      const contract = await createContract(deps(), { template: await template(store, lang), clientId: null, recipientEmail: "mona@nile.test", fields, actor: "a" });
      await sendContract(deps(), contract.id, "a");
      const view = (await signingView(store, tokenOf(sent[0]!)))!;
      await requestSigningCode(deps(), view, who);
      const checked = await checkSigningCode(deps(), view, codeOf(sent.at(-1)!), who);
      const result = await signContract(deps(), view, { name: lang === "ar" ? "منى عادل" : "Mona Adel", title: lang === "ar" ? "المالكة" : "Owner", agree: true, method: "touch", typedText: "", image: png(240, 80), shownHash: view.version.contentHash }, checked.ok ? checked.cookie : "", who);
      expect(result.ok).toBe(true);
      const version = (await store.listContractVersions(contract.id))[0]!;
      const pdf = await renderContractPdf({ contract: (await store.getContract(contract.id))!, version, signature: result.ok ? result.signature : null, baseUrl: "https://yallapp.test" });
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      expect(pdf.length).toBeGreaterThan(20_000);
      if (out) writeFileSync(path.join(out, `contract-${lang}.pdf`), pdf);

      // The QR's check page finds the signed version by its code, and nothing else.
      const stored = (await store.getContract(contract.id))!;
      const code = verifyCode(stored, version);
      expect(verifyUrl("https://yallapp.test/", stored, version)).toBe(`https://yallapp.test/contracts/verify/${code}`);
      expect((await verifySigned(store, code))?.version.id).toBe(version.id);
      expect(await verifySigned(store, code.replace(/.$/, (c) => (c === "0" ? "1" : "0")))).toBeNull();
      expect(await verifySigned(store, `${stored.number}.2.${version.contentHash.slice(0, 20)}`)).toBeNull();
      expect(await verifySigned(store, "not-a-code")).toBeNull();
    }
  }, 60_000);

  it("draws Yallapp's logo from the brand file's own paths", () => {
    const svg = readFileSync(path.join(process.cwd(), "public/brand/yallapp-logo-reversed-transparent.svg"), "utf8");
    const paths = [...svg.matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)].map((m) => m[2]);
    expect(paths).toEqual([LOGO.word, LOGO.dot]);
  });
});
