import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { Lang } from "@/i18n/config";
import { dashboardMessages, getDashT, isKnownKey, knownEnglish, knownEnglishFor, knownTranslator } from "@/i18n/dashboard";
import { OTHER_WORDS, staysOurs } from "@/i18n/dashboard/catalogs";
import { flattenMessages } from "@/i18n/format";
import { richTags } from "@/i18n/rich";
import { brandText, brandWords, nameInWords, type DashBrand, type WordsBrand } from "@/lib/agencies/words";
import { agencyTabIcon } from "@/lib/agencies/head";
import { bellWords, brandHead, browserWords, dashboardTextFor, frameHead, pageHead } from "@/lib/dashboard-words";
import { icuArguments, parseIcu } from "@/lib/i18n/icu";
import type { UpdateItem } from "@/lib/updates";
import { itemWords } from "@/lib/updates-view";

/**
 * 92.14 White label in the words: a client of a white-labelled agency reads
 * the agency's name wherever the dashboard's texts say Yallapp, joined to the
 * sentence as its language joins a name, and our name stays only on our own
 * products and in the texts kept for us.
 */

const ROOT = join(__dirname, "../..");
const LANGS = ["en", "ar", "tr"] as const satisfies readonly Lang[];
const NILE: WordsBrand = { name: "Nile Apps", supportWhatsapp: "201001112222" };
const byEmail = (name: string): WordsBrand => ({ name, supportWhatsapp: null });
/** Every text of a catalog by its dotted key, read out once for each language and brand. */
const read = new Map<string, Map<string, string>>();
function texts(lang: Lang, brand: WordsBrand | null = null): Map<string, string> {
  const id = JSON.stringify([lang, brand]);
  if (!read.has(id)) read.set(id, flattenMessages(dashboardMessages(lang, brand)));
  return read.get(id)!;
}

/** Our own products, as people find them outside the dashboard: the only places a branded text may still say Yallapp. */
const OURS: Record<Lang, RegExp> = {
  en: /Yallapp (?:Business|Courier|plugin|API)\b|the Yallapp (?:box|app)\b|› Yallapp/g,
  ar: /Yallapp (?:Business|Courier|API)|(?:إضافة|بلاجين|صندوق|API بتاع|›) Yallapp|تطبيق Yallapp من لوحة/g,
  tr: /Yallapp (?:Business|Courier|API|eklentisi|kutusu|uygulaması)|› Yallapp/g,
};
const saysYallapp = (lang: Lang, text: string) => /yallapp/i.test(text.replace(OURS[lang], ""));

describe("92.14 the agency's name in a sentence", () => {
  it("in English, with its own a or an and its own 's", () => {
    const say = (name: string, text: string) => brandWords("en", text, name);
    expect(say("Nile Apps", "News from Yallapp")).toBe("News from Nile Apps");
    expect(["Nile Apps", "Acme", "Unity Labs", "UAE Apps", "SMS House", "B2B Studio", "8 Colours", "180 Degrees"].map((name) => say(name, "You need a Yallapp plan"))).toEqual([
      "You need a Nile Apps plan",
      "You need an Acme plan",
      "You need a Unity Labs plan",
      "You need a UAE Apps plan",
      "You need an SMS House plan",
      "You need a B2B Studio plan",
      "You need an 8 Colours plan",
      "You need a 180 Degrees plan",
    ]);
    expect(say("Acme", "A Yallapp plan")).toBe("An Acme plan");
    expect(["Acme", "Nile Apps", "Joe's"].map((name) => say(name, "Yallapp's translation"))).toEqual(["Acme's translation", "Nile Apps' translation", "Joe's translation"]);
    // A quote that isn't the possessive stays.
    expect(say("Acme", "The team calls it 'Yallapp'.")).toBe("The team calls it 'Acme'.");
  });

  it("in Arabic, with the prefixes joined to it as the text writes them", () => {
    const say = (name: string, text: string) => brandWords("ar", text, name);
    expect(say("Acme", "مستجدات Yallapp")).toBe("مستجدات Acme");
    expect(say("Acme", "تدفع لـ Yallapp، فـYallapp بيبدأ")).toBe("تدفع لـ Acme، فـAcme بيبدأ");
    // A name in Arabic letters takes them like any Arabic word.
    expect(say("نايل", "تدفع لـ Yallapp.")).toBe("تدفع لنايل.");
    expect(say("النيل", "تدفع لـ Yallapp.")).toBe("تدفع للنيل.");
    expect(say("الليل", "تدفع لـ Yallapp.")).toBe("تدفع لليل.");
    expect(say("نايل", "(وYallapp بيبدأ)")).toBe("(ونايل بيبدأ)");
    expect(say("النيل", "محفوظ بـ Yallapp")).toBe("محفوظ بالنيل");
    // A word that ends in one of those letters isn't a prefix.
    expect(say("نايل", "من Yallapp ولك Yallapp")).toBe("من نايل ولك نايل");
  });

  it("in Turkish, with the suffixes its last sounds take", () => {
    const forms = (name: string) => ["Yallapp'ın", "Yallapp'a", "Yallapp'ta", "Yallapp'tan", "Yallapp'ı"].map((word) => brandWords("tr", word, name).slice(name.length + 1));
    const expected: Record<string, string[]> = {
      "Nile Apps": ["ın", "a", "ta", "tan", "ı"],
      Acme: ["nin", "ye", "de", "den", "yi"],
      Deniz: ["in", "e", "de", "den", "i"],
      "Dijital Ofis": ["in", "e", "te", "ten", "i"],
      "Güneş Tasarım": ["ın", "a", "da", "dan", "ı"],
      "KRAL YAZILIM": ["ın", "a", "da", "dan", "ı"],
      Köprü: ["nün", "ye", "de", "den", "yü"],
      "Mobil Stüdyo": ["nun", "ya", "da", "dan", "yu"],
      Kuzgun: ["un", "a", "da", "dan", "u"],
      // Names said otherwise than they are written.
      "App Store": ["un", "a", "da", "dan", "u"],
      "Nile Code": ["un", "a", "da", "dan", "u"],
      "Blue Design": ["ın", "a", "da", "dan", "ı"],
      "Web Agency": ["nin", "ye", "de", "den", "yi"],
      Appify: ["ın", "a", "da", "dan", "ı"],
      Google: ["ın", "a", "da", "dan", "ı"],
      Moda: ["nın", "ya", "da", "dan", "yı"],
      Dijital: ["in", "e", "de", "den", "i"],
      // Letters and numbers are read out.
      TRT: ["nin", "ye", "de", "den", "yi"],
      "Studio 54": ["ün", "e", "te", "ten", "ü"],
      "Ajans 360": ["ın", "a", "ta", "tan", "ı"],
      // A name in another script.
      نايل: ["in", "e", "de", "den", "i"],
    };
    for (const [name, suffixes] of Object.entries(expected)) expect(forms(name), name).toEqual(suffixes);
    // What our texts write both ways ("Yallapp'in", "Yallapp'te", with either apostrophe) comes out the same.
    expect(brandWords("tr", "Yallapp'in haritası Yallapp’te, Yallapp'teki ayarlar; Yallapp'inkini değiştir", "Acme")).toBe("Acme'nin haritası Acme’de, Acme'deki ayarlar; Acme'ninkini değiştir");
    expect(brandWords("tr", "Yallapp'inkini değiştir", "Nile Apps")).toBe("Nile Apps'ınkini değiştir");
    // No suffix, nothing added.
    expect(brandWords("tr", "Yallapp paneli", "Acme")).toBe("Acme paneli");
  });

  it("not where the name is one of our own products, or an address", () => {
    for (const text of ["Sign in to Yallapp Business.", "Get Yallapp Courier", "Update the Yallapp plugin", "The Yallapp API says so", "In WordPress, Settings › Yallapp › Store", "A .yallapp file on yallapp.com.tr"]) {
      expect(brandWords("en", text, "Acme")).toBe(text);
    }
    for (const text of ["حدّث إضافة Yallapp على موقعك", "أول ما بلاجين Yallapp يتفعّل", "نزّل Yallapp Courier", "صندوق Yallapp"]) expect(brandWords("ar", text, "Acme")).toBe(text);
    for (const text of ["Yallapp eklentisini güncelleyin", "Yallapp Business'ı indirin", "Yallapp API'sinin anlattığı gibi", "Ayarlar › Yallapp"]) expect(brandWords("tr", text, "Acme")).toBe(text);
    // Beside one of them, the rest of the sentence is the agency's.
    expect(brandWords("en", "Yallapp sends them through the Yallapp plugin.", "Acme")).toBe("Acme sends them through the Yallapp plugin.");
  });

  it("without the signs that mean something in a message", () => {
    expect(nameInWords("  Nile {Apps}   <b>x</b> ")).toBe("Nile Apps bx/b");
    expect(brandWords("en", "Yallapp's {language}", "{}<>")).toBe("Yallapp's {language}");
    const odd: WordsBrand = { name: "A{b} <C> $& 'D'", supportWhatsapp: "1" };
    expect(getDashT("en", odd)("nav.updates")).toBe("Updates from Ab C $& 'D'");
    for (const lang of LANGS) {
      const own = texts(lang);
      for (const [key, text] of texts(lang, odd)) if (text !== own.get(key)) expect(() => parseIcu(text), `${lang} ${key}`).not.toThrow();
    }
  });
});

describe("92.14 every text of the dashboard for a white-labelled agency's client", () => {
  /** Texts outside our own areas that keep our name whole; white-label.ts says why for each. */
  const KEPT_TEXTS = [
    "account.known.staff",
    "license.paidTo",
    "license.showOnSite",
    "media.paidTo",
    "nav.staff",
    "nav.staffApp",
    "owner.known.useWebsite",
    "security.known.staffOwn",
    "setup.pushYallappPrivacy",
    "setup.teamPartner",
    "shopTypes.noticeIntro",
    "signin.whatsappWordpress",
  ];
  const KEPT_AREAS = ["agency", "cards", "contracts", "customApps", "marketMoney", "marketPage", "studioMarket", "working"];

  it("says the agency's name, never ours, but for our own products and the texts kept for us", () => {
    const keptHere = new Set<string>();
    for (const lang of LANGS) {
      for (const brand of [NILE, byEmail("Acme"), { ...NILE, name: "نايل للتطبيقات" }]) {
        for (const [key, text] of texts(lang, brand)) {
          if (!saysYallapp(lang, text)) continue;
          // The files our Studio saves are called that.
          if (key === "studio.importNote") {
            expect(text.replace(".yallapp", ""), `${lang} ${key}`).not.toMatch(/yallapp/i);
            continue;
          }
          expect(staysOurs(key), `${lang} ${key} still says Yallapp to ${brand.name}'s clients: ${text}`).toBe(true);
          if (!KEPT_AREAS.includes(key.split(".")[0]!)) keptHere.add(key);
        }
      }
    }
    expect([...keptHere].sort()).toEqual(KEPT_TEXTS);
  });

  it("keeps the placeholders and the marked words, and changes nothing else", () => {
    for (const lang of LANGS) {
      const own = texts(lang);
      const branded = texts(lang, NILE);
      expect([...branded.keys()]).toEqual([...own.keys()]);
      let changed = 0;
      for (const [key, text] of branded) {
        const before = own.get(key)!;
        if (text === before) continue;
        changed++;
        expect(before, `${lang} ${key} doesn't name us`).toMatch(/yallapp/i);
        expect([...icuArguments(parseIcu(text)).keys()].sort(), `${lang} ${key}`).toEqual([...icuArguments(parseIcu(before)).keys()].sort());
        expect([...new Set(richTags(text))].sort(), `${lang} ${key}`).toEqual([...new Set(richTags(before))].sort());
      }
      expect(changed, lang).toBeGreaterThan(200);
    }
  });

  it("has other words only for texts that name us, in the languages that need them", () => {
    for (const [key, words] of Object.entries(OTHER_WORDS)) {
      const langs = Object.keys(words) as Lang[];
      // The two where the name alone reads wrong in Arabic only.
      expect(langs, key).toEqual(["security.qrLabel", "setup.movedHosted"].includes(key) ? ["ar"] : [...LANGS]);
      for (const lang of langs) {
        const own = texts(lang).get(key);
        expect(own, `${key} isn't a text of the dashboard`).toBeDefined();
        expect(own, `${lang} ${key}`).toMatch(/yallapp/i);
        expect(words[lang], `${lang} ${key}`).not.toBe(own);
      }
    }
    for (const key of KEPT_TEXTS) expect(texts("en").has(key), key).toBe(true);
  });

  it("asks for an email in place of a WhatsApp message when that is all the agency gave", () => {
    const asks: Record<Lang, RegExp> = { en: /\b(?:message|ask) (?:us|our team|Yallapp|Nile Apps) on WhatsApp\b/i, ar: /(?:راسلنا|كلّمنا|كلمنا|ابعتلنا|اسألنا|راسل فريقنا) على WhatsApp/, tr: /WhatsApp['’]tan (?:bize )?(?:yazın|sorun)/ };
    for (const lang of LANGS) {
      const asking = [...texts(lang, NILE)].filter(([key, text]) => asks[lang].test(text) && !staysOurs(key)).map(([key]) => key);
      expect(asking.length, lang).toBeGreaterThan(20);
      const mail = texts(lang, byEmail("Nile Apps"));
      for (const key of asking) expect(mail.get(key), `${lang} ${key}`).not.toMatch(asks[lang]);
    }
    expect(getDashT("en", byEmail("Nile Apps"))("license.known.suspended")).toBe("This account is suspended. Message us by email.");
    expect(getDashT("en", NILE)("license.known.suspended")).toBe("This account is suspended. Message us on WhatsApp.");
    expect(brandText("en", "Message Yallapp on WhatsApp.", byEmail("Acme"))).toBe("Message Acme by email.");
  });

  it("leaves everyone else's texts as they are, and copies only the parts it changes", () => {
    expect(dashboardMessages("ar", null)).toBe(dashboardMessages("ar"));
    const own = dashboardMessages("ar");
    const branded = dashboardMessages("ar", NILE);
    expect(branded.common).toBe(own.common);
    expect(branded.nav).not.toBe(own.nav);
    expect(own.nav.updates).toContain("Yallapp");
    // Kept between pages, so a page doesn't make them again; another language, name or way to ask has its own.
    expect(dashboardMessages("ar", { ...NILE })).toBe(branded);
    expect(dashboardMessages("ar", byEmail("Nile Apps"))).not.toBe(branded);
    expect(dashboardMessages("tr", NILE).nav.updates).toBe("Nile Apps'tan haberler");
  });
});

describe("92.14 texts from shared code for a white-labelled agency's client", () => {
  const pending = "Yallapp is still setting up your push notifications, so this build may not have them yet. The next build will.";

  it("say the agency's name in each language, whole, with a value in them, one after the other, or unknown", () => {
    const [en, ar, tr] = LANGS.map((lang) => knownTranslator(lang, NILE)) as [(text: string) => string, (text: string) => string, (text: string) => string];
    expect(en(pending)).toBe(pending.replace("Yallapp", "Nile Apps"));
    expect(ar(pending)).toBe(texts("ar", NILE).get("builds.known.yallappPushPending"));
    expect(tr(pending)).toMatch(/^Nile Apps anlık bildirimlerinizi/);
    // With a value: the host someone typed.
    expect(en("mail.local points at a local or private address, which Yallapp doesn't connect to. Enter your email service's public server name.")).toContain("which Nile Apps doesn't connect to");
    const two = `${pending} This account is suspended. Message us on WhatsApp.`;
    expect(en(two)).toBe(two.replace("Yallapp", "Nile Apps"));
    expect(ar(two)).toBe(`${ar(pending)} ${ar("This account is suspended. Message us on WhatsApp.")}`);
    expect(knownTranslator("en", byEmail("Acme"))("This account is suspended. Message us on WhatsApp.")).toBe("This account is suspended. Message us by email.");
    // Nobody's catalog knows it: the name alone.
    for (const k of [en, ar, tr]) expect(k("Yallapp had to stop this build.")).toBe("Nile Apps had to stop this build.");
    // What doesn't name us is as before.
    expect(en("Choose a plan.")).toBe("Choose a plan.");
    expect(ar("My course")).toBe("My course");
    expect(knownTranslator("en")(pending)).toBe(pending);
  });

  it("reach the browser with what it needs to say the same, and no more of the agency than its frame shows", () => {
    expect(browserWords({ lang: "en", brand: null })).toEqual({ lang: "en", messages: dashboardMessages("en"), knownEnglish: {}, brand: null });
    expect(browserWords({ lang: "tr", brand: null }).knownEnglish).toEqual(knownEnglish());
    expect(Object.keys(knownEnglish())).toEqual([...texts("en").keys()].filter(isKnownKey));
    const brand = { ...NILE, logoUrl: null, colour: "#0A7C66", agencyId: "agency-1", supportUrl: "https://wa.me/201001112222", supportEmail: null, address: null } satisfies DashBrand & Record<string, unknown>;
    const words = browserWords({ lang: "en", brand });
    expect(words.brand).toEqual({ name: "Nile Apps", supportWhatsapp: "201001112222", logoUrl: null, colour: "#0A7C66" });
    // In English only the texts a brand changes are needed to find a message by.
    const known = Object.entries(knownEnglishFor("en", brand));
    expect(known.length).toBeGreaterThan(20);
    for (const [key, english] of known) expect(brandText("en", english, byEmail("Acme")) !== english || key in OTHER_WORDS, `${key}: ${english}`).toBe(true);
  });

  it("are on the browser's tab beside the dashboard's layouts, where the website's own template would add our name, with nothing of our website in the page's head", () => {
    const nile = dashboardTextFor("en", { ...NILE, logoUrl: null, colour: "#0A7C66" });
    const icon = agencyTabIcon({ name: "Nile Apps", colour: "#0A7C66" });
    const none = { description: null, openGraph: null, twitter: null, manifest: null, icons: { icon: [{ url: icon, type: "image/svg+xml", sizes: "any" }] } };
    expect(brandHead(nile)).toEqual({ applicationName: "Nile Apps", ...none });
    expect(pageHead("Choose your app", nile)).toEqual({ title: { absolute: "Choose your app · Nile Apps" }, applicationName: "Nile Apps", ...none });
    // Everyone else's pages say the website's own.
    expect(brandHead(dashboardTextFor("en"))).toEqual({});
    expect(pageHead("Choose your app", dashboardTextFor("en"))).toEqual({ title: "Choose your app" });
  });

  it("are in the frames' own titles too, which a page without one shows (an old address that sends on): the website's template doesn't add our name", () => {
    const nile = dashboardTextFor("en", { ...NILE, logoUrl: null, colour: "#0A7C66" });
    expect(frameHead(nile.t("nav.title"), "Yallapp", nile)).toMatchObject({ applicationName: "Nile Apps", title: { absolute: "Dashboard · Nile Apps", template: "%s · Nile Apps" }, robots: { index: false } });
    // Studio's title has the name in it already.
    expect(frameHead(nile.t("studio.title"), "Yallapp Studio", nile).title).toEqual({ absolute: "Nile Apps Studio", template: "%s · Nile Apps" });
    const ours = dashboardTextFor("en");
    expect(frameHead(ours.t("nav.title"), "Yallapp", ours)).toEqual({ title: { default: "Dashboard", template: "%s · Yallapp" }, robots: { index: false } });
    expect(frameHead(ours.t("studio.title"), "Yallapp Studio", ours).title).toEqual({ default: "Yallapp Studio", template: "%s · Yallapp Studio" });
  });

  it("the tab's icon is the agency's first letter on its colour, read on a dark one and a light one, whatever its name starts with", () => {
    const svg = (name: string, colour: string) => decodeURIComponent(agencyTabIcon({ name, colour }).replace("data:image/svg+xml,", ""));
    expect(svg("nile apps", "#0A7C66")).toMatch(/fill="#0A7C66".*fill="#ffffff".*>N<\/text>/);
    expect(svg("نيل", "#F6E27A")).toMatch(/fill="#F6E27A".*fill="#0e0d24".*>ن<\/text>/);
    // Neither a name nor a colour can write anything else into it.
    expect(svg("<script>", '#fff" onload="x')).toMatch(/fill="#5B3FD6".*><\/text><\/svg>$/);
  });

  it("are in the bell too: our announcements in the agency's name, an account's own lines in the dashboard's language", () => {
    const item = (patch: Partial<UpdateItem>) => ({ key: "a", kind: "announcement", topic: null, title: "Yallapp's maintenance", body: "Yallapp stops for an hour. Message us on WhatsApp.", summary: "Yallapp stops", lang: "en", linkUrl: "/dashboard", linkLabel: "About Yallapp", tone: "info", app: null, unread: true, at: new Date(0), ...patch }) as unknown as UpdateItem;
    const brand = (words: WordsBrand): DashBrand => ({ ...words, logoUrl: null, colour: "#0A7C66" });
    expect(itemWords(item({}), bellWords(dashboardTextFor("en", brand(byEmail("Nile Apps")))))).toEqual({ title: "Nile Apps' maintenance", body: "Nile Apps stops for an hour. Message us by email.", summary: "Nile Apps stops", lang: "en", linkLabel: "About Nile Apps" });
    expect(itemWords(item({}), bellWords(dashboardTextFor("en"))).title).toBe("Yallapp's maintenance");
    // One written in Arabic, for a reader of the Arabic dashboard.
    expect(itemWords(item({ lang: "ar", title: "صيانة في Yallapp", linkUrl: null }), bellWords(dashboardTextFor("ar", brand(NILE)))).title).toBe("صيانة في Nile Apps");
    const account = (title: string, lang: Lang) => itemWords(item({ kind: "account", title, body: "", summary: "", linkUrl: null }), bellWords(dashboardTextFor(lang, brand(NILE))));
    expect(account("Your app build is ready", "ar")).toMatchObject({ title: "إصدار تطبيقك جاهز", lang: "ar" });
    // Only the name was put in: it's still an English line.
    expect(account("Yallapp had to stop this build.", "ar")).toMatchObject({ title: "Nile Apps had to stop this build.", lang: "en" });
  });
});

describe("92.14 where the words are taken from", () => {
  const files = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(join(ROOT, dir))) {
      const path = join(dir, name);
      if (statSync(join(ROOT, path)).isDirectory()) files(path, out);
      else if (/\.tsx?$/.test(name)) out.push(path);
    }
    return out;
  };
  const source = (path: string) => readFileSync(join(ROOT, path), "utf8");
  /** The dashboard's keys a file names, with the ones it makes from a part ("overview.stage" + …) left out. */
  const keysIn = (path: string): string[] => [...source(path).matchAll(/["'`]([a-zA-Z]+(?:\.[A-Za-z0-9_]+)+)["'`]/g)].map((m) => m[1]!).filter((key) => texts("en").has(key));

  /** The files that take them from `dashboardText()`, with each text of theirs that a brand would change. */
  function changedIn(...areas: string[]): { read: number; changed: string[] } {
    const paths = areas.flatMap((area) => files(area)).filter((path) => /\bdashboardText\(\)/.test(source(path)));
    const changed = paths.flatMap((path) =>
      keysIn(path)
        .filter((key) => LANGS.some((lang) => texts(lang).get(key) !== texts(lang, byEmail("Acme")).get(key)))
        .map((key) => `${relative("src/app", path)} ${key}`),
    );
    return { read: paths.length, changed };
  }

  it("server actions and downloads, whose words are in our name, use no text that says it", () => {
    const { read, changed } = changedIn("src/app/actions", "src/app/api");
    expect(read).toBeGreaterThan(10);
    expect(changed).toEqual([]);
  });

  it("the agency's own panel and the designers' area name us only in texts that stay ours", () => {
    // Their layouts and the designers' way in use `unbrandedText()`, never an agency's words.
    const { read, changed } = changedIn("src/app/agency", "src/app/designer");
    expect(read).toBeGreaterThan(10);
    expect(changed).toEqual([]);
  });

  it("the parts shared with the admin, which take only a language, have no text that names us", () => {
    for (const path of ["src/components/analytics-report.tsx", "src/components/build-status.tsx", "src/components/dashboard.tsx", "src/lib/publishing/status-lang.ts", "src/app/studio/editor/canvas-words.ts"]) {
      const keys = keysIn(path);
      expect(keys.length, path).toBeGreaterThan(3);
      for (const key of keys) for (const lang of LANGS) expect(texts(lang, byEmail("Acme")).get(key), `${path} ${key}`).toBe(texts(lang).get(key));
    }
  });
});
