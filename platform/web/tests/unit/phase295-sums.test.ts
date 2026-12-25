import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getDashT } from "@/i18n/dashboard";
import { formatMessage, formatNumber } from "@/i18n/format";
import { bidiRuns, visualLine } from "@/lib/arabic-shape";
import { groupPriceLabel } from "@/lib/catalog/group-words";
import { renderTemplate } from "@/lib/email/templates";
import { serverMessage } from "@/lib/i18n/builtin";
import { arabicLines, dots, fillIn, keepSum, signLast, sumFor } from "@/lib/i18n/sums";
import { formatCents } from "@/lib/catalog/money";
import { fromPrice } from "@/lib/money/clean";

/** What nobody sees: a left-to-right mark. */
const M = "\u200e";
/** Its other side: a right-to-left one. */
const R = "\u200f";

describe("295.15 a sum inside an Arabic sentence keeps its own order", () => {
  it("marks what begins with a sign, and nothing else", () => {
    for (const sum of ["$40", "₺4,800", "€12.50", "£9", "−$12", "+₺350", "-15", "+20 104 256 0010"]) expect(keepSum(sum), sum).toBe(M + sum);
    // Letters keep their order by themselves, and so does a plain number; a percentage is written the Arabic way.
    for (const text of ["EGP 1,500", "E£350", "SAR 4,899", "1,500", "20%", "10:00 – 12:00", "Stripe", "–", "", `${M}$40`, "\u2066$6\u2069"]) expect(keepSum(text), text).toBe(text);
    expect(fillIn("بسعر {price} من {shop}", (name) => ({ price: "$40", shop: "Nile" })[name]!)).toBe(`بسعر ${M}$40 من Nile`);
    expect(fillIn("At {price}", () => "$40")).toBe("At $40");
    expect(["ar", "en", "tr"].map((lang) => sumFor(lang, "−$12"))).toEqual([`${M}−$12`, "−$12", "−$12"]);
  });

  it("a line that opens with a sum still reads from the right", () => {
    // `<bdi>`, `dir="auto"` and mail apps take a line's side from its first letter or mark.
    expect(getDashT("ar")("license.perPeriod", { price: "$103", period: "شهر" })).toBe(`${R}${M}$103 / شهر`);
    expect(getDashT("en")("license.perPeriod", { price: "$103", period: "month" })).toBe("$103 / month");
    expect(fillIn("{price} في اليوم", () => "€12")).toBe(`${R}${M}€12 في اليوم`);
    expect(fillIn("{price} في اليوم", () => "EGP 12")).toBe("EGP 12 في اليوم");
    expect(sumFor("ar", "+5 دقائق")).toBe(`${R}${M}+5 دقائق`);
    // Behind a tag or a sign too, line by line; a sum alone, or after a word, needs nothing more.
    expect(arabicLines(`<b>${M}$40</b> رجعت للعميل\nالمجموع ${M}$40\n(2) ${M}$5 خصم\n${M}$7`)).toBe(`${R}<b>${M}$40</b> رجعت للعميل\nالمجموع ${M}$40\n${R}(2) ${M}$5 خصم\n${M}$7`);
    // 295.16 A Latin name before it: what follows the sum stands beside the sum, not beside the name.
    expect(arabicLines(`Stripe ${M}$40 شهريًا`)).toBe(`Stripe${R} ${M}$40 شهريًا`);
    expect(getDashT("ar")("license.usageIntro", { plan: "Studio App Starter", app: "Studio 2", price: `${R}${M}$103 / شهر` })).toContain(`لتطبيق Studio 2: ${R}${M}$103 / شهر`);
    expect(fillIn("{app} لتطبيق {app}: {price} / شهر", (name) => ({ app: "Studio 2", price: "$103" })[name]!)).toBe(`Studio 2 لتطبيق Studio 2${R}: ${M}$103 / شهر`);
    expect(fillIn("عن طريق {provider} ({price})", (name) => ({ provider: "Stripe", price: "$40" })[name]!)).toBe(`عن طريق Stripe${R} (${M}$40)`);
    // Not inside a tag or what a mail escapes, and not in another language.
    expect(arabicLines(`<b>Nile</b>: ${M}$40 لتطبيقك، A &amp; ${M}$5`)).toBe(`<b>Nile</b>: ${M}$40 لتطبيقك، A &amp; ${M}$5`);
    expect(arabicLines(`Stripe: ${M}$40`)).toBe(`Stripe: ${M}$40`);
    const mail = renderTemplate({ subject: "{{total}} في الطريق", body: "أهلًا\n{{total}} في الطريق" }, { total: "$40" }, "ar");
    expect([mail.subject, mail.text]).toEqual([`${R}${M}$40 في الطريق`, `أهلًا\n${R}${M}$40 في الطريق`]);
  });

  it("295.16 a phone among the pieces of a line keeps its plus on its own side", () => {
    expect(dots("ar", ["أحمد علي", "+20 104 256 0010", null, "3 طلبات"])).toBe(`أحمد علي · ${M}+20 104 256 0010 · 3 طلبات`);
    // First in the line, the line still reads from the right; after a Latin name it stands beside the name, on its left.
    expect(dots("ar", ["+201042560010", "موتوسيكل"])).toBe(`${R}${M}+201042560010 · موتوسيكل`);
    expect(dots("ar", ["Omar", "+201042560010", "موتوسيكل"])).toBe(`Omar${R} · ${M}+201042560010 · موتوسيكل`);
    expect(dots("ar", ["Omar", "+201042560010", "omar@example.com"])).toBe(`Omar · ${M}+201042560010 · omar@example.com`);
    expect(dots("en", ["Omar", undefined, "+201042560010", "", false])).toBe("Omar · +201042560010");
    expect(dots("ar", [null, ""])).toBe("");
    // On an English page the Arabic name is kept to itself: without it "201042560010+ · أحمد".
    expect(dots("en", ["أحمد", "+201042560010"])).toBe("\u2068أحمد\u2069 · +201042560010");
    // Every list of the dashboard that puts a person's phone beside other words does it.
    const dashboard = join(__dirname, "../../src/app/dashboard");
    const joined = (readdirSync(dashboard, { recursive: true }) as string[])
      .filter((file) => file.endsWith(".tsx"))
      .filter((file) => /[pP]hone\b[^\n]*\]\s*\.filter\(Boolean\)\s*\.join\(" · "\)/.test(readFileSync(join(dashboard, file), "utf8")));
    // The one left marks its phone itself.
    expect(joined).toEqual(["showroom/sell-requests/page.tsx"]);
  });

  it("295.16 a currency's sign after the number keeps its two halves in their places: E£, not £E", () => {
    // What the eye sees on an Arabic line, from the left.
    const seen = (text: string) => visualLine(text);
    const sum = formatCents(24_150_00, "EGP", "ar");
    expect(sum).toBe(`${R}24,150\u00a0${M}E£${M}${R}`);
    expect(seen(sum)).toBe("E£\u00a024,150");
    expect(seen(formatCents(40_50, "USD", "ar"))).toBe("US$\u00a040.50");
    expect(seen(formatNumber("ar", 9, { style: "currency", currency: "CAD" }))).toBe("CA$\u00a09.00");
    // What comes next stays after it, a number too; two sums stay two.
    expect(seen(`${sum} · 3`)).toBe("3 · E£\u00a024,150");
    expect(seen(`${sum} · ${formatCents(300_00, "USD", "ar")}`)).toBe("US$\u00a0300 · E£\u00a024,150");
    expect(arabicLines(`Studio: ${sum} · ${M}+20 104`)).toBe(`Studio: ${sum} · ${M}+20 104`);
    // Arab currencies, signs alone and the other languages as they were.
    expect(formatCents(5_00, "SAR", "ar")).toBe(`${R}5\u00a0ر.س.${R}`);
    expect(formatCents(5_00, "TRY", "ar")).toBe(`${R}5\u00a0₺`);
    expect(formatCents(5_00, "EGP", "en")).toBe("E£5");
    expect(formatCents(5_00, "EGP", "tr")).toBe("E£5");
    expect([signLast("$LR"), signLast("KWD"), signLast("₺")]).toEqual([`${M}$LR${M}${R}`, "KWD", "₺"]);
  });

  it("in the dashboard and on the site, in Arabic only", () => {
    const values = { date: "25 ديسمبر 2027", amount: "$400", provider: "Stripe" };
    expect(getDashT("ar")("license.renewsOn", values)).toBe(`هتتجدد يوم 25 ديسمبر 2027 (${M}$400)، عن طريق Stripe`);
    expect(getDashT("en")("license.renewsOn", values)).toBe("Renews on 25 ديسمبر 2027 ($400), through Stripe");
    expect(getDashT("tr")("license.renewsOn", values)).not.toContain(M);
    expect(formatMessage("ar", "{n} من {total}", { n: 3, total: 1200 })).toBe("3 من 1,200");
  });

  it("in the emails, the notifications and the app's price lines", () => {
    const text = { subject: "طلب جديد: {{total}}", body: "سيدفع العميل {{total}} عبر {{method}}." };
    const mail = renderTemplate(text, { total: "$40", method: "Stripe" }, "ar");
    expect(mail.subject).toBe(`طلب جديد: ${M}$40`);
    expect(mail.text).toBe(`سيدفع العميل ${M}$40 عبر Stripe.`);
    expect(mail.html).toContain(`سيدفع العميل ${M}$40 عبر Stripe.`);
    expect(renderTemplate({ subject: "New order: {{total}}", body: "{{total}}" }, { total: "$40" }).subject).toBe("New order: $40");
    expect(fromPrice("$40", "ar")).toBe(`من ${M}$40`);
    expect(fromPrice("SAR 40", "ar")).toBe("من SAR 40");
    expect(fromPrice("$40", "en")).toBe("From $40");
    expect(groupPriceLabel("₺350", "ar")).toBe(`سعر المجموعة ${M}₺350`);
    expect(groupPriceLabel("₺350", "tr")).toBe("Grup fiyatı ₺350");
    // The API's own messages, translated with what they carry.
    expect(serverMessage("nothing like this", "ar")).toBeNull();
  });

  it("on a receipt and a contract: the sign before the number, and the mark never drawn", () => {
    const line = `المبلغ ${M}$40 شهريًا`;
    const runs = bidiRuns(line, "rtl");
    expect(runs.map((run) => run.text).join("")).not.toContain(M);
    expect(runs.find((run) => run.text.includes("40"))).toEqual({ text: "$40", rtl: false });
    // Without it the sign stands on its own, on the other side.
    expect(bidiRuns("المبلغ $40 شهريًا", "rtl").find((run) => run.text.includes("40"))!.text).toBe("40");
    expect(visualLine(line)).toContain("$40");
    expect(visualLine(line)).not.toContain(M);
    expect(visualLine(`${M}$40`)).toBe("$40");
    const opens = `${R}${M}$40 شهريًا`;
    expect(bidiRuns(opens, "rtl").map((run) => run.text).join("")).not.toMatch(/[\u200e\u200f]/);
    expect(visualLine(opens)).toBe(visualLine("$40 شهريًا"));
  });

  it("numbers and dates in the usual digits in Arabic, wherever a page writes them", () => {
    const src = join(__dirname, "../../src");
    const files = (readdirSync(src, { recursive: true }) as string[]).filter((file) => /\.tsx?$/.test(file));
    // "ar-EG" alone writes ٢٠٢٦: with "-u-nu-latn" it is 2026.
    const eastern = files.filter((file) => /(?:Intl\.\w+|toLocale\w*String)\([^)\n]*"ar-EG"|const locale = [^\n]*"ar-EG"/.test(readFileSync(join(src, file), "utf8")));
    expect(eastern).toEqual([]);
    expect(new Intl.DateTimeFormat("ar-EG-u-nu-latn", { year: "numeric" }).format(new Date("2026-12-25T10:00:00Z"))).toBe("2026");
  });

  it("295.16 and no ٣ typed into a sentence next to them: only what reads people's typing knows those", () => {
    const src = join(__dirname, "../../src");
    const readers = ["lib/arabic-shape.ts", "lib/bot/normalize.ts", "lib/catalog/money.ts", "lib/download-page/slug.ts", "lib/refunds/service.ts", "lib/studio-market/discounts.ts"];
    const files = (readdirSync(src, { recursive: true }) as string[]).filter((file) => /\.(?:tsx?|json)$/.test(file) && !readers.includes(file));
    expect(files.length).toBeGreaterThan(1500);
    expect(files.filter((file) => /[٠-٩۰-۹]/.test(readFileSync(join(src, file), "utf8")))).toEqual([]);
  });
});
