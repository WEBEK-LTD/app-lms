import { describe, expect, it } from "vitest";
import { dashboardMessages } from "@/i18n/dashboard";
import { flattenMessages } from "@/i18n/format";
import { askByEmail } from "@/lib/agencies/ask-words";
import { clientBrandOf } from "@/lib/agencies/brand";
import { agencySupport, askWith, askWords, ourPagesFor, withOurPage, withoutSentence, yallappSupport } from "@/lib/agencies/support";
import type { AgencyBrand } from "@/lib/data/types";

/** 92.14 Whom a client asks for help and which of our pages it may be sent to: its white-labelled agency, and none. */

const BRAND: AgencyBrand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null };
const LANGS = ["en", "ar", "tr"] as const;
const contactOf = (patch: Partial<AgencyBrand>) => agencySupport(clientBrandOf({ id: "agency-1", brand: { ...BRAND, ...patch } })!);
const OURS = yallappSupport({ whatsappUrl: "https://wa.me/15550001111", email: "team@yallapp.test" });

describe("92.14 whom a client asks", () => {
  it("is our team for everyone else, and the agency under white label: its WhatsApp, else its email", () => {
    expect(OURS).toEqual({ url: "https://wa.me/15550001111", by: "whatsapp", email: "team@yallapp.test" });
    expect(contactOf({})).toEqual({ url: "https://wa.me/201001112222", by: "whatsapp", email: null });
    expect(contactOf({ supportEmail: "help@nile.test" })).toEqual({ url: "https://wa.me/201001112222", by: "whatsapp", email: "help@nile.test" });
    expect(contactOf({ supportWhatsapp: null, supportEmail: "help@nile.test" })).toEqual({ url: "mailto:help@nile.test", by: "email", email: "help@nile.test" });
    // With no way to reach it there is no white label: its clients keep our name and our help.
    expect(clientBrandOf({ id: "agency-1", brand: { ...BRAND, supportWhatsapp: null } })).toBeNull();
  });

  it("carries a message as each kind of link takes it", () => {
    const text = "Hello, please confirm my plan. ada@cafe.test & co";
    expect(askWith(OURS, text, "My plan")).toBe(`https://wa.me/15550001111?text=${encodeURIComponent(text)}`);
    expect(askWith(contactOf({}), text, "My plan")).toBe(`https://wa.me/201001112222?text=${encodeURIComponent(text)}`);
    expect(askWith(contactOf({ supportWhatsapp: null, supportEmail: "help@nile.test" }), text, "My plan")).toBe(`mailto:help@nile.test?subject=My%20plan&body=${encodeURIComponent(text)}`);
    // Another site's address stays as it is: a text it doesn't know could break it.
    expect(askWith({ url: "https://help.nile.test/contact?team=2" }, text, "My plan")).toBe("https://help.nile.test/contact?team=2");
  });
});

describe("92.14 the words of a link that opens an email", () => {
  it("say by email instead of on WhatsApp, in the three languages, only for an agency with just an email", () => {
    const byEmail = contactOf({ supportWhatsapp: null, supportEmail: "help@nile.test" });
    expect(askWords(byEmail, "en", "Try again, or <wa>message us on WhatsApp</wa>.")).toBe("Try again, or <wa>message us by email</wa>.");
    expect(askWords(byEmail, "ar", "جرّب تاني، أو <wa>راسلنا على WhatsApp</wa>.")).toBe("جرّب تاني، أو <wa>راسلنا بالبريد الإلكتروني</wa>.");
    expect(askWords(byEmail, "ar", "أو حوّل إلى حسابنا البنكي وراسلنا على WhatsApp")).toBe("أو حوّل إلى حسابنا البنكي وراسلنا بالبريد الإلكتروني");
    expect(askWords(byEmail, "tr", "<wa>WhatsApp'tan bize yazın</wa>. Yeniden deneyin veya <wa>bize WhatsApp’tan yazın</wa>.")).toBe("<wa>E-postayla bize yazın</wa>. Yeniden deneyin veya <wa>bize e-postayla yazın</wa>.");
    for (const support of [OURS, contactOf({})]) expect(askWords(support, "en", "Message us on WhatsApp.")).toBe("Message us on WhatsApp.");
    // Our own message to them, and WhatsApp as a feature, stay.
    for (const text of ["Our team will message you on WhatsApp.", "Codes go out from Yallapp's WhatsApp number."]) expect(askByEmail("en", text)).toBe(text);
  });

  it("changes in every language each text that asks to write to us, and leaves no WhatsApp in it", () => {
    const asks = /\b(message|ask) (us|our team|Yallapp) on WhatsApp\b/i;
    // The agency's own panel isn't its clients' (src/app/agency).
    const keys = [...flattenMessages(dashboardMessages("en"))].flatMap(([key, text]) => (!key.startsWith("agency.") && asks.test(text) ? [key] : []));
    expect(keys.length).toBeGreaterThan(40);
    for (const lang of LANGS) {
      const texts = new Map(flattenMessages(dashboardMessages(lang)));
      for (const key of keys) {
        const text = askByEmail(lang, texts.get(key)!);
        expect(text, `${lang} ${key}`).not.toBe(texts.get(key));
        expect(text, `${lang} ${key}`).not.toMatch(lang === "en" ? asks : lang === "ar" ? /(راسلنا|كلّمنا|كلمنا|ابعتلنا|اسألنا|فريقنا|Yallapp) على WhatsApp/ : /WhatsApp['’]tan/);
        expect(askByEmail(lang, text), `${lang} ${key} twice`).toBe(text);
      }
    }
  });
});

describe("92.14 our own website's pages", () => {
  it("open in the dashboard's language, and for a white-labelled agency's client none does", () => {
    expect(ourPagesFor("en", false)("/docs/google-play")).toBe("/docs/google-play");
    expect(ourPagesFor("ar", false)("/docs/google-play#let-us-upload-every-update")).toBe("/ar/docs/google-play#let-us-upload-every-update");
    for (const lang of LANGS) expect(ourPagesFor(lang, true)("/docs/google-play")).toBeNull();
  });

  it("leave a text without the sentence that sent people there", () => {
    expect(withoutSentence("Save it first. See the <link>guide</link> for the steps. Then press Save.", "link")).toBe("Save it first. Then press Save.");
    expect(withoutSentence("Save it first. The steps are in the <link>guide</link>.", "link")).toBe("Save it first.");
    expect(withoutSentence("<link>How it works</link>", "link")).toBe("");
    expect(withoutSentence("هل حفظته؟ التفاصيل في <link>الدليل</link>.", "link")).toBe("هل حفظته؟");
    // A dot inside a word or a number isn't the end of a sentence; a text without the link stays whole.
    expect(withoutSentence("Version 1.2 of app.json. More in the <docs>guide</docs>.", "docs")).toBe("Version 1.2 of app.json.");
    expect(withoutSentence("No link here.", "link")).toBe("No link here.");
    expect(withOurPage("Save it first. More in the <link>guide</link>.", "/docs/x")).toBe("Save it first. More in the <link>guide</link>.");
    expect(withOurPage("Save it first. More in the <link>guide</link>.", null)).toBe("Save it first.");
  });
});
