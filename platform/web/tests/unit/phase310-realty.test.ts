import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { mergeRows, readAmount, readLeadRows, readPhone, readUnitRows } from "@/lib/realty/import";
import { isLate, nextAgent } from "@/lib/realty/leads";
import { matchUnits } from "@/lib/realty/match";
import { CATALOG_CURRENCIES, parsePrice } from "@/lib/catalog/money";
import { priceField, realtyMoney, schedule, unitPrice } from "@/lib/realty/pricing";
import { EMPTY_PROJECT } from "@/lib/realty/settings";
import { parseDelimited, readSheet } from "@/lib/realty/sheet";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import type { RealtyProject, RealtyUnit } from "@/lib/realty/types";
import { EMPTY_UNIT, buildingMarks, planUnits } from "@/lib/realty/units";
import { EMPTY_WISH } from "@/lib/realty/leads";
import { monthsAfter, paymentsOf, paymentsState } from "@/lib/realty/contracts";
import { slotsOf } from "@/lib/realty/viewings";
import { realtyStoreSuite } from "./realty-store-suite";

/** 310 The real estate company (Studio): its units and prices, its files and its clients. */

realtyStoreSuite("310 the real estate store in memory", async () => {
  let people = 0;
  return { store: new MemoryRealtyStore(), app: "app-1", other: "app-2", agents: ["agent-1", "agent-2"], user: async () => (people += 1) };
});

describe("310 prices", () => {
  it("raises a unit's price with its storey, never below the first", () => {
    expect(unitPrice(120, 50_000_00, 2, 1)).toBe(6_000_000_00);
    expect(unitPrice(120, 50_000_00, 2, 0)).toBe(6_000_000_00);
    expect(unitPrice(120, 50_000_00, 2, 11)).toBe(7_200_000_00);
    expect(unitPrice(99.5, 33_333_33, 1.5, 7) % 100).toBe(0);
  });
  it("splits a price into instalments that add up to it", () => {
    for (const price of [7_777_777_00, 1_00, 4_999_999_99, 100_00]) {
      for (const plan of [{ downPercent: 10, years: 7, every: 3 }, { downPercent: 0, years: 1, every: 12 }, { downPercent: 33, years: 30, every: 1 }] as const) {
        const s = schedule(price, plan);
        expect(s.downCents + s.eachCents * (s.count - 1) + s.lastCents).toBe(price);
        expect(s.lastCents).toBeGreaterThanOrEqual(s.eachCents);
      }
    }
    expect(schedule(6_000_000_00, { downPercent: 10, years: 8, every: 3 })).toMatchObject({ downCents: 600_000_00, count: 32, eachCents: 168_750_00, lastCents: 168_750_00 });
    expect(schedule(500_00, { downPercent: 100, years: 5, every: 1 })).toMatchObject({ downCents: 500_00, count: 0 });
    expect(schedule(500_00, { downPercent: 10, years: 0, every: 1 })).toMatchObject({ downCents: 500_00, count: 0 });
  });
});

describe("310 a project's units", () => {
  it("numbers them by storey, with the building's letter only when there are several", () => {
    const one = planUnits({ buildings: [{ name: "البرج", floors: 11 }], slots: [null, null], firstFloor: 1, perMetreCents: 0, floorPercent: 0, purpose: "sale" })!;
    expect(one.units).toHaveLength(22);
    expect(one.units.at(-1)).toMatchObject({ code: "1102", floor: 11, priceCents: null });
    const ground = planUnits({ buildings: [{ name: "x", floors: 2 }], slots: [null], firstFloor: 0, perMetreCents: 0, floorPercent: 0, purpose: "rent" })!;
    expect(ground.units.map((u) => u.code)).toEqual(["001", "101"]);
    expect(buildingMarks(["عمارة A", "عمارة B"])).toEqual(["A", "B"]);
    expect(buildingMarks(["North tower", "South tower"])).toEqual(["1", "2"]);
  });
  it("refuses more than a project may have", () => {
    expect(planUnits({ buildings: [{ name: "x", floors: 100 }], slots: Array(31).fill(null), firstFloor: 1, perMetreCents: 0, floorPercent: 0, purpose: "sale" })).toBeNull();
  });
});

/** A small .xlsx as Excel writes it: deflated, the first sheet not the first file, shared and inline text. */
function xlsx(sheet: string, shared: string): Uint8Array {
  const files: [string, string][] = [
    ["xl/workbook.xml", '<workbook><sheets><sheet name="الوحدات" sheetId="2" r:id="rId7"/><sheet name="B" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels", '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Target="worksheets/sheet2.xml" Id="rId7"/></Relationships>'],
    ["xl/worksheets/sheet1.xml", "<worksheet><sheetData><row><c><v>9</v></c></row></sheetData></worksheet>"],
    ["xl/worksheets/sheet2.xml", sheet],
    ["xl/sharedStrings.xml", shared],
  ];
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of files) {
    const raw = Buffer.from(text);
    const data = deflateRawSync(raw);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    const head = Buffer.alloc(46);
    head.writeUInt32LE(0x02014b50, 0);
    head.writeUInt16LE(8, 10);
    head.writeUInt32LE(data.length, 20);
    head.writeUInt32LE(raw.length, 24);
    head.writeUInt16LE(name.length, 28);
    head.writeUInt32LE(offset, 42);
    parts.push(local, Buffer.from(name), data);
    central.push(head, Buffer.from(name));
    offset += 30 + name.length + data.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...parts, directory, end]));
}

describe("310 the office's files", () => {
  it("reads Excel: shared and inline text, empty cells, numbers as Excel keeps them", async () => {
    const shared = "<sst><si><t>رقم الوحدة</t></si><si><r><t>الس</t></r><r><t xml:space=\"preserve\">عر</t></r></si><si><t>A &amp; B</t></si></sst>";
    const sheet = '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row><row r="2"/><row r="3"><c r="A3" s="1"><v>701</v></c><c r="B3"/><c r="C3"><v>1.25E7</v></c><c r="D3"><f>1+1</f><v>120.30000000000001</v></c></row><row r="4"><c r="A4" t="inlineStr"><is><t>7&#48;2</t></is></c><c r="C4" t="s"><v>2</v></c></row></sheetData></worksheet>';
    expect(await readSheet(xlsx(sheet, shared), 100)).toEqual([["رقم الوحدة", "", "السعر"], ["701", "", "12500000", "120.3"], ["702", "", "A & B"]]);
  });
  it("reads CSV: quotes, semicolons, and Excel's Arabic code page; refuses what is neither", async () => {
    expect(parseDelimited('a,"b, ""c""\nd",e\r\n\r\n1,2,3')).toEqual([["a", 'b, "c"\nd', "e"], ["1", "2", "3"]]);
    expect(parseDelimited("a;b\n1,5;2")).toEqual([["a", "b"], ["1,5", "2"]]);
    expect(await readSheet(new Uint8Array([0xc7, 0xe1, 0xd3, 0xda, 0xd1, 0x2c, 0x31]), 10)).toEqual([["السعر", "1"]]);
    expect(await readSheet(new Uint8Array([0xd0, 0xcf, 0, 0, 1]), 10)).toBeNull();
    expect(await readSheet(new Uint8Array([0x50, 0x4b, 3, 4, 0, 0, 0]), 10)).toBeNull();
  });

  const had = { units: [] as RealtyUnit[], buildings: [], models: [{ id: 5, appId: "a", projectId: 1, name: "نموذج أ", position: 0, area: 120, bedrooms: 3, bathrooms: 2, description: null, photos: [], floorPlan: null, rooms: [] }] };
  it("knows the columns by their Arabic, English or Turkish headings, under a title, and tells what it can't read", () => {
    const read = readUnitRows(
      [["برج النيل - قائمة الأسعار"], ["الدور", "رقم الوحدة", "العمارة", "المساحة", "السعر", "الحالة", "النموذج"], ["٧", "١", "A", "120 م٢", "٤٬٥٠٠٬٠٠٠ جنيه", "متاحة", "نموذج ا"], ["أرضي", "1", "B", "", "", "مُباعة", ""], ["x", "3", "B"], ["2", "1", "A"], ["2", "9", "B", "", "كلمنا"], ["2", "8", "B", "", "", "ممكن"]],
      "EGP",
    );
    if (!read.ok) throw new Error(read.reason);
    expect(read.rows).toEqual([{ code: "A-1", building: "A", floor: 7, area: 120, priceCents: 4_500_000_00, status: "available", model: "نموذج ا" }, { code: "B-1", building: "B", floor: 0, status: "sold" }]);
    expect(read.errors).toEqual([{ line: 5, problem: "floor", value: "x" }, { line: 6, problem: "twice", value: "A-1" }, { line: 7, problem: "price", value: "كلمنا" }, { line: 8, problem: "status", value: "ممكن" }]);
    const { buildings, units } = mergeRows(read.rows, had, "sale");
    expect(buildings).toEqual([{ name: "A", floors: 7, position: 0 }, { name: "B", floors: 1, position: 1 }]);
    expect(units[0]).toMatchObject({ building: 0, modelId: 5, area: 120, status: "available" });
    expect(readUnitRows([["Unit No", "Total Price", "Beds"], ["101", "EGP 1,250,000.50", "3"]], "EGP")).toMatchObject({ rows: [{ code: "101", priceCents: 1_250_000_50, bedrooms: 3 }] });
    expect(readUnitRows([["Daire No", "Kat", "Fiyat", "Oda Sayısı"], ["4", "2", "1.250.000", "2"]], "TRY")).toMatchObject({ rows: [{ code: "4", floor: 2, priceCents: 1_250_000_00, bedrooms: 2 }] });
    expect(readUnitRows([["x", "y"], ["1", "2"]], "EGP")).toEqual({ ok: false, reason: "headings" });
    expect(readUnitRows([], "EGP")).toEqual({ ok: false, reason: "empty" });
  });
  it("leaves what a file doesn't say as it was", () => {
    const old = { ...EMPTY_UNIT, id: 9, appId: "a", projectId: 1, buildingId: 3, modelId: 5, code: "701", floor: 7, purpose: "sale", status: "held", priceCents: 1, leadId: null, active: false, position: 4, sample: false, note: "ركن", createdAt: new Date(0), updatedAt: new Date(0) } satisfies RealtyUnit;
    const { units } = mergeRows([{ code: "701", building: null, priceCents: 500 }], { ...had, units: [old] }, "sale");
    expect(units[0]).toMatchObject({ code: "701", buildingId: 3, modelId: 5, floor: 7, status: "held", active: false, note: "ركن", priceCents: 500 });
  });
  it("reads amounts with their words, and none it isn't sure of", () => {
    const cases: [string, number | null][] = [["4,500,000 ج.م", 4_500_000_00], ["4.5 مليون", 4_500_000_00], ["٤٫٥ مليون جنيه", 4_500_000_00], ["850k", 850_000_00], ["3 M", 3_000_000_00], ["EGP 900.000", 900_000_00], ["مليون", null], ["1 مليون و 200 ألف", null], ["كلمنا", null], ["-5", null]];
    for (const [text, cents] of cases) expect(readAmount(text, "EGP"), text).toBe(cents);
  });
  it("reads clients and their phones as people write them", () => {
    expect(readPhone("01012345678", "20")).toBe("+201012345678");
    expect(readPhone("1012345678", "20")).toBe("+201012345678");
    expect(readPhone("٠١٠ ١٢٣٤ ٥٦٧٨", "20")).toBe("+201012345678");
    expect(readPhone("+90 544 673 1942", "20")).toBe("+905446731942");
    expect(readPhone("00905446731942", "20")).toBe("+905446731942");
    expect(readPhone("123", "20")).toBeNull();
    const read = readLeadRows([["اسم العميل", "رقم الموبايل", "المصدر", "الميزانية", "ملاحظات"], ["منى", "01012345678", "فيسبوك", "٥ مليون", "دور عالي"], ["علي", "12"], ["", "01112345678"]], "EGP", "20");
    if (!read.ok) throw new Error(read.reason);
    expect(read.rows[0]).toMatchObject({ name: "منى", phone: "+201012345678", source: "ad", budgetCents: 5_000_000_00, note: "دور عالي" });
    expect(read.rows[1]).toMatchObject({ name: "+201112345678", source: "import" });
    expect(read.errors).toEqual([{ line: 3, problem: "phone", value: "12" }]);
  });
});

describe("310 who gets a client, who is late, and what suits them", () => {
  const at = (n: number) => new Date(n * 1000);
  it("takes turns, or gives to whoever has the fewest; never to someone who left", () => {
    const loads = [{ agentId: "a", open: 1, lastAssignedAt: at(9) }, { agentId: "b", open: 5, lastAssignedAt: at(3) }, { agentId: "c", open: 0, lastAssignedAt: null }];
    const rule = (assign: "turns" | "fewest" | "manual", agents = ["a", "b"]) => ({ assign, agents, lateMinutes: 30 });
    const all = new Set(["a", "b", "c"]);
    expect(nextAgent(rule("turns"), loads, all)).toBe("b");
    expect(nextAgent(rule("fewest"), loads, all)).toBe("a");
    expect(nextAgent(rule("turns", ["a", "b", "c"]), loads, all)).toBe("c");
    expect(nextAgent(rule("turns"), loads, new Set(["a"]))).toBe("a");
    expect(nextAgent(rule("manual"), loads, all)).toBeNull();
    expect(nextAgent(rule("turns", []), loads, all)).toBeNull();
  });
  it("is late only while new and untouched", () => {
    const lead = { stage: "new" as const, firstContactAt: null, createdAt: at(0) };
    expect(isLate(lead, 30, at(1800))).toBe(false);
    expect(isLate(lead, 30, at(1801))).toBe(true);
    expect(isLate({ ...lead, firstContactAt: at(5) }, 30, at(9999))).toBe(false);
  });
  it("suggests free units within reach, the nearest first, a few of each project", () => {
    const project: RealtyProject = { ...EMPTY_PROJECT, id: 1, appId: "a", name: "P", status: "published", position: 0, sample: false, city: "الجيزة", createdAt: at(0), updatedAt: at(0) };
    const unit = (id: number, over: Partial<RealtyUnit>): RealtyUnit => ({ ...EMPTY_UNIT, id, appId: "a", projectId: 1, buildingId: null, modelId: null, code: String(id), floor: 1, purpose: "sale", status: "available", priceCents: 4_000_000_00, leadId: null, active: true, position: 0, sample: false, createdAt: at(0), updatedAt: at(0), area: 120, bedrooms: 3, ...over });
    const units = [unit(1, {}), unit(2, { status: "sold" }), unit(3, { priceCents: 5_600_000_00 }), unit(4, { priceCents: 5_300_000_00 }), unit(5, { bedrooms: 2 }), unit(6, { purpose: "rent" }), unit(7, { priceCents: null }), unit(8, { active: false }), unit(9, { priceCents: 4_100_000_00 }), unit(10, { priceCents: 4_200_000_00 }), unit(11, { projectId: null, city: "أسوان" })];
    const wish = { ...EMPTY_WISH, purpose: "sale" as const, budgetMaxCents: 5_000_000_00, bedrooms: 3, city: "الجيزة" };
    const found = matchUnits(wish, units, [project], []);
    expect(found.map((m) => m.unit.id)).toEqual([1, 9, 10, 11]);
    expect(matchUnits(wish, units.filter((u) => u.id === 4), [project], [])[0]).toMatchObject({ over: true, score: 80 });
    expect(matchUnits(EMPTY_WISH, units, [project], [])).toEqual([]);
  });
});

describe("310 money as the pages show it", () => {
  it("fills a price's field so that it reads back the same, in every currency", () => {
    for (const currency of CATALOG_CURRENCIES) for (const cents of [25_000_000, 24_500_000_00, 100_00, 999_00]) expect(parsePrice(priceField(cents, currency), currency), `${currency} ${priceField(cents, currency)}`).toBe(cents);
    expect(priceField(24_500_000_50, "EGP")).toBe("24,500,000.50");
    expect(priceField(null, "EGP")).toBe("");
  });
  it("says a large price short", () => {
    expect(realtyMoney(24_500_000_00, "EGP", "ar", true)).toContain("24.5 مليون");
    expect(realtyMoney(5_400_000_00, "EGP", "en")).toContain("5,400,000");
  });
});

describe("310 a contract's payments", () => {
  it("counts months from the first day, and adds up to the price", () => {
    expect(monthsAfter("2027-01-31", 1)).toBe("2027-02-28");
    expect(monthsAfter("2028-01-31", 1)).toBe("2028-02-29");
    expect(monthsAfter("2027-11-30", 3)).toBe("2028-02-29");
    expect(monthsAfter("2027-12-15", 12)).toBe("2028-12-15");
    for (const [priceCents, downCents, years, every] of [[7_777_777_77, 1_000_000_00, 7, 3], [3_00, 0, 30, 1], [100_00, 100_00, 5, 1], [100_00, 500_00, 5, 1], [999_00, 0, 0, 3]] as const) {
      const parts = paymentsOf({ priceCents, downCents, years, every, startsOn: "2027-01-31" });
      expect(parts.reduce((n, p) => n + p.amountCents, 0)).toBe(priceCents);
      expect(parts.every((p) => p.amountCents > 0)).toBe(true);
    }
  });
  it("knows what is paid, left, late and next", () => {
    const p = (dueOn: string, paidAt: Date | null) => ({ dueOn, amountCents: 100, paidAt });
    expect(paymentsState([p("2027-01-01", new Date(0)), p("2027-02-01", null), p("2027-03-01", null), p("2027-04-01", null)], "2027-03-01")).toEqual({ paidCents: 100, leftCents: 300, lateCents: 100, late: 1, next: { dueOn: "2027-02-01", amountCents: 100 } });
  });
});

describe("310 the slots of a day", () => {
  // Monday 28 December 2026, 12:20 in Cairo.
  const now = new Date("2026-12-28T10:20:00Z");
  const settings = { timeZone: "Africa/Cairo", viewings: { on: true, opens: "10:00", closes: "15:30", closedDays: [5], minutes: 60, atOnce: 1, daysAhead: 7 } };
  it("are the office's hours, from an hour from now, each free while there is room", () => {
    const booked = [{ at: new Date("2026-12-28T12:30:00Z"), status: "confirmed" as const }, { at: new Date("2026-12-29T08:00:00Z"), status: "cancelled" as const }];
    expect(slotsOf(settings, "2026-12-28", booked, now).map((s) => [s.time, s.free])).toEqual([["14:00", false]]);
    expect(slotsOf(settings, "2026-12-29", booked, now).map((s) => [s.time, s.free])).toEqual([["10:00", true], ["11:00", true], ["12:00", true], ["13:00", true], ["14:00", true]]);
    expect(slotsOf(settings, "2026-12-29", [], now)[0]!.at).toEqual(new Date("2026-12-29T08:00:00Z"));
  });
  it("has none on a closed day, in the past, too far ahead, or when visits are off", () => {
    for (const day of ["2027-01-01", "2026-12-27", "2027-01-05", "2026-02-31", "x"]) expect(slotsOf(settings, day, [], now), day).toEqual([]);
    expect(slotsOf({ ...settings, viewings: { ...settings.viewings, on: false } }, "2026-12-29", [], now)).toEqual([]);
  });
});
