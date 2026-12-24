import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CM_PRIVACY, CM_PRIVACY_UPDATED } from "@/components/community/site/privacy-words";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { PaidTo } from "@/components/paid-to";
import { PRIVACY, REFUND, TERMS } from "@/content/legal";
import { LOCALIZED } from "@/content/localized";
import { messagesFor } from "@/i18n";
import { LANGS, type Lang } from "@/i18n/config";
import { dashboardMessages, knownEnglish } from "@/i18n/dashboard";
import { formatDate } from "@/i18n/format";
import { ltrSpan } from "@/lib/arabic-shape";
import { planReceiptRows } from "@/lib/billing/receipt";
import { COMPANY, companyLine, companyLines, companyNotice, companyOn, LEGAL_COMPANY, LEGAL_COMPANY_SINCE, ltrSpans } from "@/lib/company";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { whatsappLines } from "@/lib/contact-lines";
import { LEGAL_KEYS, legalDefault, legalVersions } from "@/lib/content/legal-updates";
import type { DesignerPayout, PlanPayment } from "@/lib/data/types";
import { EMAIL_TEMPLATES, renderTemplate } from "@/lib/email/templates";
import { localizedDefault } from "@/lib/email/templates-lang";
import { llmsText } from "@/lib/llms";
import { planReceipt } from "@/lib/receipts/build";
import { renderReceiptPdf } from "@/lib/receipts/pdf";
import { organizationLd } from "@/lib/seo";
import { payoutReceipt } from "@/lib/studio-market/payout-receipt";
import { pdfAllText } from "./pdf-text";

/**
 * 292 The company that runs Yallapp (lib/company.ts), as registered in the
 * UK: the same name, number and office on the legal pages, in the footers,
 * on the receipts and in the emails, in every language.
 */

const { name, number, office } = LEGAL_COMPANY;
/** The page's words without the invisible marks around Latin words in Arabic. */
const plain = (text: string) => text.replace(/[\u2066\u2069\u200e\u200f]/g, "");
/** What search engines read about Yallapp on its home page. */
const ORGANIZATION = organizationLd("https://yallapp.com.tr", { email: "info@yallapp.com.tr", lines: whatsappLines({ whatsapp: "+1 623 887 5265" }) });

describe("292 the company that runs Yallapp", () => {
  it("is written as its owner gave it on 24 December 2026", () => {
    expect(name).toBe("YALLAPP LTD");
    expect(number).toBe("17652807");
    expect(office).toBe("167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF");
  });

  it("is on the privacy policy, the terms and the refund policy in every language, in the same words", () => {
    for (const lang of LANGS) {
      const page = (key: (typeof LEGAL_KEYS)[number]) => plain(legalDefault(key, lang).body);
      const privacy = page("privacy");
      const terms = page("terms");
      for (const [key, body] of [["privacy", privacy], ["terms", terms]] as const) {
        expect(body, `${lang} ${key}`).toContain(name);
        expect(body, `${lang} ${key}`).toContain(number);
        expect(body, `${lang} ${key}`).toContain(office);
      }
      // Who the payment goes to, and who answers (the terms' last section).
      expect(page("refund"), lang).toContain(name);
      expect(terms.slice(terms.indexOf("## 18.")), lang).toContain(office);
      // The UK's law and authority with the others.
      expect(privacy, lang).toContain("UK GDPR");
      expect(privacy, lang).toContain("ico.org.uk");
      expect(privacy, lang).toContain("KVKK");
      expect(privacy, lang).toMatch(/Law No\. 151 of 2020|القانون رقم 151 لسنة 2020|2020 tarihli 151 sayılı Kanun/);
    }
    // The Community's own privacy policy names the same company.
    for (const lang of LANGS) {
      const body = plain(JSON.stringify(CM_PRIVACY[lang]));
      for (const part of [name, number, office, "UK GDPR"]) expect(body, `${lang} ${part}`).toContain(part);
    }
  });

  it("no longer says the company itself is based in Cairo on a legal page", () => {
    const texts = [PRIVACY, TERMS, REFUND].map((p) => p.body);
    for (const lang of ["ar", "tr"] as const) texts.push(...Object.values(LOCALIZED[lang].legal).map((p) => p!.body));
    for (const lang of LANGS) texts.push(JSON.stringify(CM_PRIVACY[lang]));
    for (const text of texts) expect(text).not.toMatch(/Cairo|القاهرة|Kahire/);
  });

  it("keeps the English address in its order inside Arabic lines", () => {
    // Without the marks, a right-to-left line shows "167-169" as "169-167".
    const spans = [`\u2066${name}\u2069`, `\u2066${number}\u2069`, `\u2066${office}\u2069`];
    for (const text of [companyNotice("ar"), companyLine("ar"), companyLines("ar").join("\n"), legalDefault("privacy", "ar").body, legalDefault("terms", "ar").body, JSON.stringify(CM_PRIVACY.ar)]) {
      for (const span of spans) expect(text).toContain(span);
    }
    for (const lang of ["en", "tr"] as const) expect(companyNotice(lang) + companyLine(lang)).not.toMatch(/[\u2066\u2069]/);
  });

  it("writes the emails' marks as elements, not as invisible characters", () => {
    expect(ltrSpans("أ \u2066W1W 5PF\u2069 ب \u206617652807\u2069")).toBe('أ <span dir="ltr">W1W 5PF</span> ب <span dir="ltr">17652807</span>');
    for (const lang of LANGS) {
      const template = lang === "en" ? EMAIL_TEMPLATES.find((t) => t.key === "password_reset")! : localizedDefault("password_reset", lang)!;
      const mail = renderTemplate(template, { name: "Ada", link: "https://x.test/r", yallapp_whatsapp: "+1 623 887 5265" }, lang);
      expect(mail.text, lang).toContain(companyLine(lang));
      expect(mail.html, lang).toContain(number);
      expect(mail.html, lang).toContain(office);
      expect(mail.html, lang).not.toMatch(/[\u2066\u2069]/);
    }
  });

  it("is named beside a payment to Yallapp by Stripe or PayPal, not by another provider", () => {
    const line = (lang: Lang, props: ComponentProps<typeof PaidTo>) => {
      const shell: ComponentProps<typeof DashboardI18n> = { lang, messages: dashboardMessages(lang), knownEnglish: lang === "en" ? {} : knownEnglish(), children: createElement(PaidTo, props) };
      return renderToStaticMarkup(createElement(DashboardI18n, shell));
    };
    for (const lang of LANGS) {
      for (const provider of ["Stripe", "PayPal"]) {
        expect(line(lang, { provider }), `${lang} ${provider}`).toContain(name);
        expect(line(lang, { provider, say: "media.paidTo" }), `${lang} ${provider}`).toContain(name);
      }
      for (const provider of ["iyzico", "Kashier", "Fawaterk"]) expect(line(lang, { provider }), `${lang} ${provider}`).not.toContain(name);
    }
    expect(line("en", { provider: "Stripe" })).toContain("The payment goes to YALLAPP LTD, the company that runs Yallapp.");
  });

  it("stays out of the search engines' data, which says where the team is only (280.3)", () => {
    const ld = JSON.stringify(ORGANIZATION);
    expect(ld).toContain(COMPANY.city);
    for (const part of [name, number, office]) expect(ld).not.toContain(part);
  });
});

/** A sentence that makes a place Yallapp's headquarters, or the one it is based in. */
const HEADQUARTERS = /headquarter|\bHQ\b|\bbased in\b|(?:head|main) office|مقر(?![رو])|(?:المركز|المكتب) الرئيسي|merkez/i;
const CAIRO = /Cairo|القاهرة|Kahire/;

describe("292.12 the team is in Cairo, the company's registered office in London", () => {
  const strings = (value: unknown): string[] => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : []);
  const sentences = (...texts: string[]) => texts.flatMap((text) => plain(text).split(/(?<=[.!?؟])\s+|\n/));

  it("says so on the contact page and in its description, in every language", () => {
    const team: Record<Lang, RegExp> = { en: /^Our team is in Cairo, Egypt\b/, ar: /^فريقنا في القاهرة، مصر/, tr: /^Ekibimiz Kahire, Mısır'da/ };
    for (const lang of LANGS) {
      const m = messagesFor(lang);
      expect(m.contact.basedIn, lang).toMatch(team[lang]);
      expect(sentences(m.meta.contactDescription)[1], lang).toMatch(team[lang]);
    }
  });

  it("never calls Cairo the headquarters: the website's words, its legal texts, /llms.txt", () => {
    for (const lang of LANGS) {
      const texts = [...strings(messagesFor(lang)), ...LEGAL_KEYS.map((key) => legalDefault(key, lang).body), ...(lang === "tr" ? [] : [llmsText(lang, "https://yallapp.com.tr")])];
      const about = sentences(...texts).filter((s) => CAIRO.test(s));
      expect(about.length, lang).toBeGreaterThan(1);
      expect(about.filter((s) => HEADQUARTERS.test(s)), lang).toEqual([]);
    }
  });

  it("gives search engines Cairo as the team's place, not as the company's address", () => {
    expect(ORGANIZATION).not.toHaveProperty("address");
    expect(ORGANIZATION.location).toEqual({ "@type": "Place", name: "The Yallapp team", address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" } });
  });
});

/** 292.10 The day the company took over, its first moment and the last one before it. */
const SINCE = new Date(`${LEGAL_COMPANY_SINCE}T00:00:00.000Z`);
const EVE = new Date(SINCE.getTime() - 1);
/** What receipts said in the company's place until then. */
const FORMER: Record<Lang, string> = { en: "Cairo, Egypt", ar: "القاهرة، مصر", tr: "Kahire, Mısır" };
const day = (at: Date) => at.toISOString().slice(0, 10);

describe("292.10 a receipt keeps the seller of its own date", () => {
  const payment = (paidAt: Date): PlanPayment => ({
    id: "0f8e2c1a-1111-4222-8333-944455556666",
    clientId: "c1",
    appId: "a1",
    plan: "growth",
    months: 12,
    amountCents: 4_900,
    currency: "USD",
    status: "paid",
    tokenHash: "x",
    paymentId: "TX-1",
    createdAt: paidAt,
    paidAt,
    paymentProvider: "stripe",
    providerRef: "s",
  });
  const receipt = (lang: Lang, paidAt: Date, invoiceLines: string[] = [], zone = "Europe/Istanbul") =>
    planReceipt({ lang, payment: payment(paidAt), planName: "Growth", appName: "Ada Academy", billedTo: { name: "Ada", email: "ada@academy.test" }, coupon: null, zone, contact: DEFAULT_CONTACT, invoiceLines });
  const issuedBy = (paidAt: Date) => Object.fromEntries(planReceiptRows({ payment: payment(paidAt), planName: "Growth", appName: "Ada Academy", billedTo: { name: "Ada", email: "ada@academy.test" }, paidOn: "" }))["Issued by"];
  const payout = (lang: Lang, sentOn: string, invoiceLines: string[] = []) =>
    payoutReceipt({
      lang,
      payout: { id: "5b0c6d1e-1111-4222-8333-944455556666", period: sentOn.slice(0, 7), status: "sent", amountCents: 30_000, currency: "USD", payeeName: "Nur", bankName: "Ziraat", accountHint: "TR33 •••• 1326", swift: "TCZBTR2A", bankReference: "SWIFT-1", sentOn } as DesignerPayout,
      designer: { name: "Atelier Kardelen" },
      contact: DEFAULT_CONTACT,
      invoiceLines,
    });
  const says = (lines: string[]) => plain(lines.join("\n"));

  it("takes over on the day the legal pages are dated, in every language", () => {
    // The version that names the company first, whatever changed on the page since. Not live yet: move LEGAL_COMPANY_SINCE and that
    // version's date together. Live already: leave the day (moving it changes the seller on receipts already given).
    const why = "LEGAL_COMPANY_SINCE isn't the date of the legal pages that name the company first: read the note in this test before changing either";
    for (const lang of LANGS) {
      const written = formatDate(lang, SINCE, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      for (const key of LEGAL_KEYS) expect(legalVersions(key, lang).find((v) => v.body.includes(LEGAL_COMPANY.name))?.updated, `${lang} ${key}: ${why}`).toBe(written);
      expect(CM_PRIVACY[lang].updated, `${lang} community: ${why}`).toBe(written);
    }
    expect(CM_PRIVACY_UPDATED, why).toBe(LEGAL_COMPANY_SINCE);
  });

  it("counts a moment by its day in UTC, and a day as it's written", () => {
    expect([companyOn(EVE), companyOn(SINCE), companyOn(day(EVE)), companyOn(LEGAL_COMPANY_SINCE)]).toEqual([false, true, false, true]);
    expect([companyOn("2026-11-30"), companyOn(new Date("2026-10-21T11:05:00Z")), companyOn("2027-01-01")]).toEqual([false, false, true]);
  });

  it("says what it said in November on a payment of November, however late it's downloaded", async () => {
    const november = new Date("2026-11-03T09:30:00Z");
    for (const lang of LANGS) {
      const document = receipt(lang, november);
      expect(document.seller.name, lang).toBe("Yallapp");
      // The same lines in the same order as before the company.
      expect(document.seller.lines[0], lang).toBe(FORMER[lang]);
      expect(document.seller.lines[1], lang).toBe(ltrSpan("yallapp.com.tr"));
      // Its place, website and email, and 294 the three numbers.
      expect(document.seller.lines, lang).toHaveLength(6);
      const text = (await pdfAllText(await renderReceiptPdf(document))).replace(/\s+/g, "");
      expect(text, lang).toContain(FORMER[lang].replace(/\s+/g, ""));
      for (const part of [name, number, office]) expect(text, `${lang} ${part}`).not.toContain(part.replace(/\s+/g, ""));
    }
    expect(issuedBy(november)).toBe("Yallapp, Cairo, Egypt");
  });

  it("has the company from its day on: the receipt's PDF and its page, in every language", async () => {
    for (const lang of LANGS) {
      expect(receipt(lang, EVE).seller.lines[0], lang).toBe(FORMER[lang]);
      expect(receipt(lang, SINCE).seller.lines.slice(0, 3), lang).toEqual(companyLines(lang));
      expect(says(receipt(lang, SINCE).seller.lines), lang).not.toContain(FORMER[lang]);
      const text = (await pdfAllText(await renderReceiptPdf(receipt(lang, SINCE)))).replace(/\s+/g, "");
      for (const part of [name, number, office]) expect(text, `${lang} ${part}`).toContain(part.replace(/\s+/g, ""));
    }
    expect(issuedBy(EVE)).toBe("Yallapp, Cairo, Egypt");
    expect(issuedBy(SINCE)).toBe(`${name}, company number ${number}, ${office}`);
  });

  it("names one seller for a payment, on its page and its PDF, in any time zone", () => {
    // 01:30 in Istanbul on the company's day is still the day before in UTC, and the other way round in New York.
    for (const zone of ["Europe/Istanbul", "America/New_York", "UTC"]) {
      for (const at of [new Date(SINCE.getTime() - 90 * 60_000), new Date(SINCE.getTime() + 90 * 60_000)]) {
        const company = at >= SINCE;
        expect(says(receipt("en", at, [], zone).seller.lines).includes(name), `${zone} ${at.toISOString()}`).toBe(company);
        expect(issuedBy(at)!.includes(name), at.toISOString()).toBe(company);
      }
    }
  });

  it("goes by the day the bank sent it on a designer's payout", () => {
    for (const lang of LANGS) {
      for (const sentOn of ["2026-12-03", day(EVE)]) {
        const lines = payout(lang, sentOn).seller.lines;
        expect(lines[0], `${lang} ${sentOn}`).toBe(FORMER[lang]);
        for (const part of [name, number, office]) expect(says(lines), `${lang} ${sentOn}`).not.toContain(part);
      }
      expect(payout(lang, LEGAL_COMPANY_SINCE).seller.lines.slice(0, 3), lang).toEqual(companyLines(lang));
    }
  });

  it("shows the lines the team typed in Settings › Invoices on both", () => {
    const typed = ["Tax no. 1234567890", "  "];
    const former = receipt("en", EVE, typed).seller.lines;
    const now = receipt("en", SINCE, typed).seller.lines;
    expect(former.slice(0, 2)).toEqual(["Tax no. 1234567890", "Cairo, Egypt"]);
    expect(now.slice(0, 4)).toEqual([...companyLines("en"), "Tax no. 1234567890"]);
    expect(former.slice(2)).toEqual(now.slice(4));
    expect(payout("en", "2026-12-03", typed).seller.lines.slice(0, 2)).toEqual(["Tax no. 1234567890", "Cairo, Egypt"]);
  });
});
