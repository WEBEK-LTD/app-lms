import { phoneWith, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { knowsContentIcon } from "./content-icons";
import { handOf, openAll, type Hand } from "./owner-content-people-kit";
import { settingsOf } from "@/lib/realty/access";
import { REALTY } from "@/lib/owner/content/collections/your-realty";
import { EMPTY_PROJECT } from "@/lib/realty/settings";
import { getRealtyStore } from "@/lib/realty/store/get";
import { NOW } from "./helpers";

/** 326 A real estate office in Yallapp Business, beside its own screens: its settings, and units and clients from a file. */

const IDS = ["realty-settings", "realty-units-import", "realty-leads-import"];
let phone: Phone;
let hand: Hand;
const project = async (name = "Nile Towers", sample = false) => (await getRealtyStore()).createProject({ ...EMPTY_PROJECT, appId: phone.app.id, name, status: "published", sample, position: 1 } as never, NOW);

beforeEach(async () => {
  phone = await phoneWith({ appType: "realty" as never, connector: { kind: "realty" } as never });
  hand = handOf(phone);
});

describe("326 a real estate office on the phone", () => {
  it("is there for such an app alone, in the three languages", async () => {
    for (const x of REALTY) expect(knowsContentIcon(x.icon), x.icon).toBe(true);
    expect((await hand.ids()).filter((id) => IDS.includes(id)).sort()).toEqual(["realty-leads-import", "realty-settings"]);
    await project();
    expect((await hand.ids()).filter((id) => IDS.includes(id))).toHaveLength(3);
    await openAll(phone, IDS, { names: /Nile Towers|Leyla Kaya|Soberano/ });
    const shop = handOf(await phoneWith({ appType: "store", connector: { kind: "catalog" } }));
    expect((await shop.ids()).filter((id) => IDS.includes(id))).toEqual([]);
  });

  it("keeps the office's settings, and says what is wrong beside each", async () => {
    const form = await hand.form("realty-settings");
    expect(form.fields.find((f: { name: string }) => f.name === "leads.agents").options).toEqual([{ value: phone.user.id, label: "Leyla Kaya" }]);
    const bad = await hand.settle("realty-settings", { "leads.assign": "turns", "leads.agents": "[]", phone: "12" });
    expect(bad.body.errors).toMatchObject({ "leads.agents": "Choose one at least.", phone: "This phone number isn't right." });
    expect((await hand.settle("realty-settings", { "viewings.on": "on", "viewings.opens": "18:00", "viewings.closes": "09:00" })).body.errors).toHaveProperty(["viewings.closes"]);
    const values = { "leads.assign": "fewest", "leads.agents": JSON.stringify([phone.user.id]), "leads.lateMinutes": "45", "viewings.on": "on", "viewings.opens": "10:00", "viewings.closes": "18:00", closed_5: "on", "contracts.commissionPercent": "2.5", "contracts.terms": "Ten days to pay.", name: "Nile Homes", phone: "+201001112222", currency: "EGP", timeZone: "Africa/Cairo", areaUnit: "ft2" };
    expect((await hand.settle("realty-settings", values)).body.message).toBe("Saved");
    expect(await settingsOf(await hand.app())).toMatchObject({ name: "Nile Homes", currency: "EGP", timeZone: "Africa/Cairo", areaUnit: "ft2", phone: "+201001112222", leads: { assign: "fewest", agents: [phone.user.id], lateMinutes: 45 }, viewings: { on: true, opens: "10:00", closes: "18:00", closedDays: [5] }, contracts: { terms: "Ten days to pay.", commissionPercent: 2.5 } });
    // Saved again as it opens: nothing is lost.
    expect((await hand.settle("realty-settings", {})).status).toBe(200);
    expect(await settingsOf(await hand.app())).toMatchObject({ leads: { agents: [phone.user.id] }, viewings: { closedDays: [5] } });
  });

  it("reads a project's units from a file, then brings them in", async () => {
    const p = await project();
    const file = async () => hand.upload("units.csv", "Unit number,Building,Floor,Area,Price,Status\nA-101,A,1,120,2500000,available\nA-102,A,1,x,2600000,available\nA-201,A,2,95,2100000,sold");
    const read = await hand.press("realty-units-import", "check", { values: { project: String(p.id), file: await file() } });
    expect(read.body.shows[0].text).toBe("2 new, 0 you already have.");
    expect(read.body.shows[1]).toMatchObject({ title: "1 line can't be read", lines: [{ title: "Line 3: the area isn't a number", detail: "x" }] });
    expect(await (await getRealtyStore()).listUnits({ appId: phone.app.id, projectId: p.id })).toEqual([]);
    expect((await hand.settle("realty-units-import", { project: String(p.id), file: await file() })).body.message).toBe("Done: 2 added, 0 you already had.\n1 line can't be read");
    expect((await (await getRealtyStore()).listUnits({ appId: phone.app.id, projectId: p.id })).map((u) => u.code).sort()).toEqual(["A-101", "A-201"]);
    const wrong = await hand.press("realty-units-import", "check", { values: { project: String(p.id), file: await hand.upload("x.csv", "one,two\n1,2") } });
    expect(wrong.body.message).toContain("The headings weren't found.");
  });

  it("brings the office's clients, all of a long file, and nobody twice", async () => {
    const rows = Array.from({ length: 130 }, (_, i) => `Client ${i},+2010011${String(10000 + i)},whatsapp`);
    const text = ["Name,Phone,Source", ...rows].join("\n");
    expect((await hand.press("realty-leads-import", "check", { values: { file: await hand.upload("clients.csv", text) } })).body.shows[0].text).toBe("130 new, 0 you already have.");
    expect((await hand.settle("realty-leads-import", { file: await hand.upload("clients.csv", text) })).body.message).toBe("Done: 130 added, 0 you already had.");
    expect((await hand.settle("realty-leads-import", { file: await hand.upload("clients.csv", text) })).body.message).toBe("Done: 0 added, 130 you already had.");
  });

  it("takes the sample projects out at once", async () => {
    await project("Sample Towers", true);
    const head = (await hand.form("realty-settings")).head as { actions: { id: string }[] }[];
    expect(head[0]!.actions.map((a) => a.id)).toEqual(["samples_out"]);
    expect((await hand.press("realty-settings", "samples_out")).status).toBe(200);
    expect(await (await getRealtyStore()).listProjects(phone.app.id)).toEqual([]);
  });
});
