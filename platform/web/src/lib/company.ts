import type { Lang } from "@/i18n/config";

/** 32 How Yallapp presents itself on its pages and to search engines. The company behind it is below. */
export const COMPANY = {
  name: "Yallapp",
  website: "https://yallapp.com.tr",
  /** Other names people search Yallapp by, for search engines (WebSite alternateName). */
  alternateNames: ["Yalla App", "Yallapp app", "Yallapp App Builder", "يلا اب", "يلا آب", "يلا أب"],
  /** Yallapp's official profiles, for search engines (Organization sameAs). */
  profiles: [
    "https://www.facebook.com/profile.php?id=61595642630978",
    "https://www.instagram.com/ya.ll.app/",
    "https://www.linkedin.com/company/yallapp/",
  ],
} as const;

/** 292.10 What receipts said after Yallapp's name before the company took over (LEGAL_COMPANY_SINCE), and still say for those payments. */
export const FORMER_PLACE = "Cairo, Egypt";

/**
 * 292 The company that runs Yallapp, as the UK's register (Companies House)
 * has it: it sells the plans, takes the payments and is the data controller.
 * UK law asks a company to show its name, its number, where it's registered
 * and its registered office on its website, order forms and letters: the
 * footers, the receipts and the emails read them from here, and the legal
 * pages say the same words (tests/unit/phase292-company.test.ts).
 */
export const LEGAL_COMPANY = {
  name: "YALLAPP LTD",
  number: "17652807",
  office: "167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF",
  /** 292.14 The same office in its parts, for search engines (lib/seo.ts); the country as ISO 3166-1 alpha-2. */
  address: { street: "167-169 Great Portland Street, Fifth Floor", city: "London", postcode: "W1W 5PF", countryCode: "GB" },
} as const;

/**
 * 292.10 The day the company took over: the date on the legal pages that name
 * it first. A receipt keeps the seller of its own date, however late it's
 * made again: before this day, the lines receipts had then (Yallapp, Cairo,
 * Egypt); from it on, the company's. If those pages go live later than that,
 * move this day together with their date. Once they are live it stays as it
 * is, whatever changes on them later: moving it would change the seller on
 * receipts already given (tests/unit/phase292-company.test.ts).
 */
export const LEGAL_COMPANY_SINCE = "2026-12-24";

/**
 * 292.10 Whether the company had taken over by a document's date: a payment's
 * moment (by its day in UTC, so its page and its PDF name the same seller in
 * any time zone), or a day as it's kept ("2026-12-24", a payout's).
 */
export function companyOn(date: Date | string): boolean {
  return (typeof date === "string" ? date : date.toISOString()).slice(0, 10) >= LEGAL_COMPANY_SINCE;
}

/** Latin words and numbers inside an Arabic line, read left to right as one piece. */
const ltr = (text: string) => `\u2066${text}\u2069`;

/** The same pieces in an email's HTML (already escaped): elements, as some inboxes draw the invisible marks as boxes. */
export function ltrSpans(html: string): string {
  return html.replace(/\u2066([^\u2066\u2069]*)\u2069/g, '<span dir="ltr">$1</span>');
}

/** 292 Where the company is registered and its number, then its registered office: each short enough for a line of a receipt. */
const REGISTERED: Record<Lang, { at: string; office: string }> = {
  en: { at: `Registered in England and Wales, no. ${LEGAL_COMPANY.number}`, office: `Registered office: ${LEGAL_COMPANY.office}` },
  ar: { at: `مسجّلة في إنجلترا وويلز برقم ${ltr(LEGAL_COMPANY.number)}`, office: `المقر المسجّل: ${ltr(LEGAL_COMPANY.office)}` },
  tr: { at: `İngiltere ve Galler'de kayıtlı, şirket no. ${LEGAL_COMPANY.number}`, office: `Kayıtlı adres: ${LEGAL_COMPANY.office}` },
};

/** 292 The company's lines, one each, as under Yallapp's name on its receipts. */
export function companyLines(lang: Lang): string[] {
  return [lang === "ar" ? ltr(LEGAL_COMPANY.name) : LEGAL_COMPANY.name, REGISTERED[lang].at, REGISTERED[lang].office];
}

/** 292.14 "Registered office: 167-169 Great Portland Street, …", under the company's name on the contact page. */
export function registeredOffice(lang: Lang): string {
  return REGISTERED[lang].office;
}

/** 292 The company's lines on one line, for the emails' signature. */
export function companyLine(lang: Lang): string {
  return companyLines(lang).join(" · ");
}

/** 292 The same in sentences, under the website's footer; 292.11 without the registered office (`office: false`) in the small footers, where a phone has little room. */
export function companyNotice(lang: Lang, { office = true }: { office?: boolean } = {}): string {
  const { name, number } = LEGAL_COMPANY;
  const runBy = {
    en: `Yallapp is run by ${name}, registered in England and Wales, company number ${number}.`,
    ar: `تدير Yallapp شركة ${ltr(name)}، المسجّلة في إنجلترا وويلز برقم ${ltr(number)}.`,
    tr: `Yallapp, İngiltere ve Galler'de ${number} şirket numarasıyla kayıtlı ${name} tarafından işletilir.`,
  }[lang];
  return office ? `${runBy} ${REGISTERED[lang].office}.` : runBy;
}

/** The footer's line, the same in every language: "© 2026 Yallapp". */
export function legalLine(year: number = new Date().getFullYear()): string {
  return `© ${year} ${COMPANY.name}`;
}
