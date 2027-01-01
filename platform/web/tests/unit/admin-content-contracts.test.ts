import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { newId } from "@/lib/crypto/tokens";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import type { ContractStatus } from "@/lib/contracts/types";
import { KEY } from "./helpers";

/** 326 Admin › Contracts in Yallapp Business: the contracts, their versions and words, the templates, who gets one and who signed. */

const DAY = 86_400_000;
const PARTY = { name: "Yallapp Test Company", registration: "Trade register 000000 (test)", address: "Cairo", email: "contracts@yallapp.test" };
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

let team: Team;
beforeEach(async () => {
  team = await teamWith();
});

const party = async () => {
  await team.store.setPlatformSetting("contractParty", PARTY, "a", new Date());
  clearPlatformSettingsCache();
};

async function client(name: string, { plan = true } = {}) {
  const now = new Date();
  const email = `${name.toLowerCase().replace(/\W+/g, ".")}@client.test`;
  const made = await registerClient(team.store, { name, email, whatsapp: "+201000002540", siteUrl: `https://${name.toLowerCase().replace(/\W+/g, "-")}.test`, password: null }, now);
  const app = { ...newApp(made.client.id, "https://academy.test", now), appName: `${name} App` };
  await team.store.createApp(app);
  if (plan) await activateClient(team.store, { clientId: made.client.id, appId: app.id, plan: "growth", activeUntil: new Date(now.getTime() + 300 * DAY), paymentNote: "First note\nPaid by bank transfer" } as never, KEY, now);
  return { ...made, app, email };
}

const make = async (values: Record<string, unknown> = {}) => {
  const made = await team.save("contracts", { who: "company", email: "buyer@company.test", client_company: "Big Company", service: "An app", price: "USD 1,200 a year", period: "12 months", our_duties: "Extra support", ...values });
  expect(made.status, JSON.stringify(made.body)).toBe(201);
  return made.body as { id: string; message: string };
};
const statusOf = async (id: string): Promise<ContractStatus> => (await team.store.getContract(id))!.status;
const fact = (page: { sections: { facts: { label: string }[] }[] }, label: string) => page.sections.flatMap((s) => s.facts).find((f) => f.label === label);

/** As if the client signed the newest version. */
async function sign(contractId: string) {
  const version = (await team.store.listContractVersions(contractId)).at(-1)!;
  const now = new Date();
  const done = await team.store.signContractVersion(
    { id: newId(), contractId, versionId: version.id, signerName: "Sara Buyer", signerTitle: "Director", signerEmail: "buyer@company.test", method: "typed", typedText: "Sara Buyer", image: PNG, contentHash: version.contentHash, codeId: newId(), emailVerifiedAt: now, ip: "198.51.100.9", userAgent: "test", signedAt: now },
    "signed",
  );
  expect(done).toBeTruthy();
}

describe("326 contracts from the phone", () => {
  it("makes a draft, shows its words, changes it, sends it, sends it again, and a change then is a new version", async () => {
    const { id, message } = await make();
    expect(message).toBe("The draft is made. Check its words below, then send it.");
    const page = await team.item("contracts", id);
    expect(page).toMatchObject({ title: "Big Company", status: { label: "Draft", tone: "neutral" }, can_edit: true });
    const texts = textsOf(page.sections).join("\n");
    for (const word of ["USD 1,200 a year", "• Extra support", "Sending needs Yallapp's details: save them on the Contracts page."]) expect(texts).toContain(word);
    expect(page.sections.filter((s: { title: string | null; text: string | null }) => s.title && s.text).length).toBeGreaterThan(5);
    // Not without Yallapp's own details.
    expect((await team.act("contracts", "send", { id })).body).toMatchObject({ message: "Save Yallapp's details (name and registration) on the Contracts page before sending." });

    await party();
    expect((await team.save("contracts", { client_company: "Bigger Company" }, { item: id })).body.message).toBe("The draft is saved.");
    expect((await team.act("contracts", "send", { id })).body.item.status.label).toBe("Sent");
    expect(await statusOf(id)).toBe("sent");
    expect((await team.act("contracts", "resend", { id })).body.message).toMatch(/^Sent again with a new link/);

    const form = await team.form("contracts", { item: id });
    expect(textsOf(form.fields).join(" ")).toContain("Saving makes version 2");
    expect((await team.save("contracts", { price: "USD 2,000 a year" }, { item: id })).body.message).toMatch(/^The new version is saved and sent/);
    expect((await team.store.listContractVersions(id)).map((v) => [v.version, v.status])).toEqual([[1, "superseded"], [2, "sent"]]);

    const cancelled = await team.act("contracts", "cancel", { id, values: { note: "They left" } });
    expect(cancelled.body.item).toMatchObject({ status: { label: "Cancelled" }, actions: [], can_edit: false });
    expect(textsOf(cancelled.body.item.sections).join(" ")).toContain("They left");
  });

  it("gives every version's PDF and its signature", async () => {
    await party();
    const { id } = await make();
    await team.act("contracts", "send", { id });
    await sign(id);
    const page = await team.item("contracts", id);
    expect(fact(page, "The signed PDF")).toMatchObject({ kind: "file", file: "pdf" });
    const whole = await team.call("GET", `content/contracts/items/${id}/files/pdf`);
    expect(whole.file).toMatchObject({ type: "application/pdf" });
    expect(whole.file!.content.subarray(0, 4).toString()).toBe("%PDF");

    const versions = await team.list("contract-versions", { parent: id });
    expect(versions.items).toMatchObject([{ id: "1", status: { label: "Signed" } }]);
    const version = await team.item("contract-versions", "1", { parent: id });
    expect(fact(version, "By")).toMatchObject({ value: "Sara Buyer" });
    const picture = await team.call("GET", "content/contract-versions/items/1/files/signature", { query: { parent: id } });
    expect(picture.file!.content.subarray(1, 4).toString()).toBe("PNG");
    expect((await team.call("GET", "content/contract-versions/items/9/files/pdf", { query: { parent: id } })).status).toBe(404);
  });

  it("says what is wrong beside its field, in the person's language", async () => {
    team.speak("ar");
    const bad = await team.save("contracts", { who: "company", email: "nobody", client_company: "" });
    expect(bad.status).toBe(400);
    expect(bad.body.errors).toMatchObject({ email: "اكتب البريد الذي يُرسل إليه العقد.", client_company: "اكتب اسم شركة العميل.", service: "اكتب الخدمة." });
    team.speak("en");
    expect((await team.save("contracts", { who: "account", account: "" })).body.errors.account).toBe("Choose the client from the list.");
  });

  it("finds the client to make one for; one with a plan gets the automatic one with a note", async () => {
    await party();
    const paying = await client("Nour Academy");
    const free = await client("Free Shop", { plan: false });
    const found = await team.list("contract-clients", { q: "nour" });
    expect(found.items).toMatchObject([{ id: paying.client.id, title: "Nour Academy", status: { label: "Has a plan" } }]);

    expect((await team.save("contracts", { who: "account", account: paying.client.id, client_company: "x", service: "y" })).body.errors.account).toMatch(/has a plan/);
    expect((await team.save("contracts", { who: "plan", account: free.client.id })).body.errors.account).toMatch(/no plan now/);

    const auto = await team.save("contracts", { who: "plan", account: paying.client.id, note: "A free setup call" });
    expect(auto.body).toMatchObject({ id: expect.any(String), message: expect.stringContaining("its automatic contract") });
    const contract = (await team.store.getAutoContract(paying.client.id))!;
    expect(contract).toMatchObject({ id: auto.body.id, note: "A free setup call", status: "sent" });
    const page = await team.item("contracts", contract.id);
    expect(page.can_edit).toBe(false);
    const note = page.sections.flatMap((s: { actions?: { id: string }[] }) => s.actions ?? [])[0];
    expect(note).toMatchObject({ id: "note", values: { note: "A free setup call" } });
    expect((await team.act("contracts", "note", { id: contract.id, values: { note: "Two calls" } })).body.message).toMatch(/^The new version is saved and sent/);
    expect(await team.store.getAutoContract(paying.client.id)).toMatchObject({ note: "Two calls", currentVersion: 2 });

    const special = await make({ who: "account", account: free.client.id, email: "" });
    expect(await team.store.getContract(special.id)).toMatchObject({ clientId: free.client.id, recipientEmail: free.email, status: "draft" });
  });

  it("saves Yallapp's details, says who gets theirs, marks who needs none and sends to the rest", async () => {
    const a = await client("Nour Academy");
    const b = await client("Test Account");
    expect(textsOf((await team.list("contracts")).head).join(" ")).toContain("Yallapp's details aren't saved yet");
    const empty = await team.form("contract-party");
    expect(empty.values.name).toBeTruthy();
    expect((await team.save("contract-party", { name: "" }, { single: true })).body.errors).toHaveProperty("name");
    expect((await team.save("contract-party", PARTY, { single: true })).body.message).toMatch(/^Saved\. New contracts/);
    expect((await team.save("contract-party", { address: "Giza" }, { single: true })).body.message).toBe("Saved. New contracts and new versions use these details; signed versions keep theirs.");

    const waiting = await team.list("contract-waiting", { filter: "waiting" });
    expect(waiting.items.map((i: { title: string }) => i.title).sort()).toEqual(["Nour Academy", "Test Account"]);
    expect(waiting.items[0].meta.join(" ")).toMatch(/Growth, until .* Paid by bank transfer/);
    expect(waiting.tools).toMatchObject([{ id: "send-all" }]);

    const off = await team.act("contract-waiting", "not-needed", { id: b.client.id });
    expect(off.body).toMatchObject({ message: expect.stringContaining("no contract goes to this account"), item: { status: { label: "Not needed" } } });
    expect((await team.store.getClientById(b.client.id))!.contractChoice).toBe("not_needed");
    expect((await team.act("contract-waiting", "needed", { id: b.client.id })).status).toBe(200);
    expect((await team.act("contract-waiting", "not-needed", { items: [a.client.id, b.client.id] })).body.message).toContain("these 2 accounts");
    expect((await team.act("contract-waiting", "needed", { items: [a.client.id] })).body.message).toMatch(/^Done: this account/);

    expect((await team.act("contract-waiting", "send-all")).body.message).toBe("1 asked for: 1 sent now.");
    expect(await team.store.getAutoContract(a.client.id)).toMatchObject({ status: "sent" });
    expect(await team.store.getAutoContract(b.client.id)).toBeNull();
    expect((await team.list("contract-signers", { filter: "not_shown" })).items).toMatchObject([{ title: "Nour Academy", to: { collection: "contracts" } }]);
  });

  it("shows the automatic contracts that failed, and tries one again", async () => {
    await party();
    const a = await client("Nour Academy");
    const now = new Date();
    await team.store.requestContractSync(a.client.id, now, now);
    await team.store.failContractSync(a.client.id, "Something broke", new Date(now.getTime() + 3_600_000), now);
    expect(textsOf((await team.list("contracts")).head)).toContain("Something broke");
    expect(textsOf(await team.item("contract-attention", a.client.id))).toContain("Something broke");
    expect((await team.act("contract-attention", "retry", { id: a.client.id })).body).toEqual({ message: "Done: the contract was made and sent.", item: null });
  });

  it("keeps the templates: a new version is a draft until a lawyer reviewed it", async () => {
    const all = await team.list("contract-templates");
    expect(all.items).toHaveLength(3);
    const id = all.items[0].id as string;
    expect((await team.save("contract-templates", { body: "Hello {{nobody}}" }, { item: id })).body.errors.body).toBe("Unknown placeholders: {{nobody}}.");
    expect((await team.save("contract-templates", { body: "## One\n- {{service}}" }, { item: id })).body.message).toBe("Saved as a new version. New contracts and new versions use it.");
    const page = await team.item("contract-templates", id);
    expect(page).toMatchObject({ subtitle: expect.stringContaining("version 2"), status: { tone: "warn" }, actions: [{ id: "reviewed" }] });
    expect((await team.act("contract-templates", "reviewed", { id })).body.item).toMatchObject({ status: { label: "Reviewed by a lawyer" }, actions: [{ id: "draft" }] });
    expect((await team.act("contract-templates", "draft", { id })).body.item.status.tone).toBe("warn");
    await team.save("contract-templates", { reviewed: "on" }, { item: id });
    expect((await team.item("contract-templates", id)).status.tone).toBe("good");
  });

  it("is read by every role, and changed by who may", async () => {
    team = await teamWith("support");
    expect((await team.menu()).items.find((i) => i.id === "contracts")).toMatchObject({ read_only: true, can_add: false });
    expect((await team.call("GET", "content/contract-templates")).status).toBe(403);
    expect((await team.call("GET", "content/contract-clients")).status).toBe(403);
    expect((await team.form("contract-party")).can_save).toBe(false);
    expect((await team.save("contracts", { who: "company" })).status).toBe(403);
    expect((await team.act("contract-waiting", "send-all")).status).not.toBe(200);
  });

  it("opens in three languages", { timeout: 60_000 }, async () => {
    await party();
    const a = await client("Nour Academy");
    await client("Waiting Shop");
    const off = await client("Test Account");
    await team.act("contract-waiting", "not-needed", { id: off.client.id });
    await team.save("contracts", { who: "plan", account: a.client.id });
    const { id } = await make();
    await team.act("contracts", "send", { id });
    await sign(id);
    const now = new Date();
    await team.store.requestContractSync(off.client.id, now, now);
    await team.store.failContractSync(off.client.id, "Something broke", now, now);
    // A contract's own headings, and the templates', are in their own language.
    const headings = (body: string) => body.split("\n").flatMap((line) => (line.startsWith("## ") ? [line.slice(3).trim()] : []));
    const words = [...(await team.store.listContractVersions(id)).map((v) => v.body), ...(await team.store.listContractTemplates()).map((t) => t.body)].flatMap(headings);
    await walk(team, ["contracts", "contract-versions", "contract-waiting", "contract-attention", "contract-signers", "contract-templates", "contract-clients"], {
      parent: { "contract-versions": id },
      items: { "contract-clients": [], contracts: [id] },
      names: [...words, "Technical service agreement"],
    });
    for (const lang of ["en", "ar", "tr"] as const) {
      team.speak(lang);
      const form = await team.form("contract-party");
      if (lang === "ar") for (const f of form.fields) expect(f.label).toMatch(/[\u0600-\u06ff]/);
    }
  });
});
