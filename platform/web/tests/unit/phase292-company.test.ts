import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CM_PRIVACY } from "@/components/community/site/privacy-words";
import { PRIVACY, REFUND, TERMS } from "@/content/legal";
import { LOCALIZED } from "@/content/localized";
import { LANGS, type Lang } from "@/i18n/config";
import { COMPANY, companyLine, companyLines, companyNotice, LEGAL_COMPANY, ltrSpans } from "@/lib/company";
import { LEGAL_KEYS, legalDefault } from "@/lib/content/legal-updates";
import { EMAIL_TEMPLATES, renderTemplate } from "@/lib/email/templates";
import { localizedDefault } from "@/lib/email/templates-lang";
import { organizationLd } from "@/lib/seo";

/**
 * 292 The company that runs Yallapp (lib/company.ts), as registered in the
 * UK: the same name, number and office on the legal pages, in the footers,
 * on the receipts and in the emails, in every language.
 */

const root = path.resolve(__dirname, "../..");
const { name, number, office } = LEGAL_COMPANY;
/** The page's words without the invisible marks around Latin words in Arabic. */
const plain = (text: string) => text.replace(/[\u2066\u2069\u200e\u200f]/g, "");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const file = path.join(dir, entry);
    return statSync(file).isDirectory() ? sources(file) : /\.(ts|tsx|css|json|md)$/.test(entry) ? [file] : [];
  });
}

describe("292 the company that runs Yallapp", () => {
  it("is written as the register has it, with no placeholder left", () => {
    expect(name).toMatch(/^[A-Z0-9][A-Z0-9 .,&'()-]+ (LTD|LTD\.|LIMITED)$/);
    expect(number).toBe("17652807");
    expect(office).toBe("167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF");
    const token = ["@", "@"].join("");
    for (const file of [...sources(path.join(root, "src")), ...sources(path.join(root, "tests"))]) {
      expect(readFileSync(file, "utf8").includes(`${token}COMPANY${token}`), path.relative(root, file)).toBe(false);
    }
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
    const words: Record<Lang, string> = { en: `company number ${number}`, ar: "برقم", tr: `şirket numarası ${number}` };
    for (const lang of LANGS) {
      const template = lang === "en" ? EMAIL_TEMPLATES.find((t) => t.key === "password_reset")! : localizedDefault("password_reset", lang)!;
      const mail = renderTemplate(template, { name: "Ada", link: "https://x.test/r", yallapp_whatsapp: "+90 544 673 19 42" }, lang);
      expect(mail.text, lang).toContain(companyLine(lang));
      expect(mail.html, lang).toContain(words[lang]);
      expect(mail.html, lang).toContain(office);
      expect(mail.html, lang).not.toMatch(/[\u2066\u2069]/);
    }
  });

  it("stays out of the search engines' data, which has the city only", () => {
    const ld = JSON.stringify(organizationLd("https://yallapp.com.tr", { email: "info@yallapp.com.tr", whatsapp: "+90 544 673 19 42", whatsappEgypt: "+20 100 000 0000" }));
    expect(ld).toContain(COMPANY.city);
    for (const part of [number, office]) expect(ld).not.toContain(part);
  });
});
