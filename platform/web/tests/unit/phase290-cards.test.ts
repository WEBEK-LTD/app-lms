import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { LANGS } from "@/i18n/config";
import { dashboardMessages } from "@/i18n/dashboard";
import { flattenMessages } from "@/i18n/format";
import { pixelsOnPath } from "@/lib/ads/pixels";
import { cardPath, pickCardLang, textIn } from "@/lib/cards/lang";
import { cardAt, cardImage, cardPhone, checkCard, httpsUrl, inOrder, moved, onNetwork, RESERVED_CARD_SLUGS, slugFrom, slugProblem, storedCards, YALLAPP_CARD_ID } from "@/lib/cards/rules";
import { withBuiltIn } from "@/lib/cards/store";
import { CARD_LIMITS, type BusinessCard } from "@/lib/cards/types";
import { buildVcard, escapeVcardText, foldVcardLine, vcardFileName, vcardPhotoType, type VcardInput } from "@/lib/cards/vcard";
import { builtInYallappCard, YALLAPP_PROFILES, YALLAPP_WORK } from "@/lib/cards/yallapp";
import { COMPANY } from "@/lib/company";
import { RESERVED_SLUGS } from "@/lib/site-editor/addresses";
import { CARD_WORDS } from "@/site/card/text";

const ROOT = path.join(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
const filesUnder = (dir: string): string[] =>
  readdirSync(path.join(ROOT, dir)).flatMap((name) => {
    const rel = path.join(dir, name);
    return statSync(path.join(ROOT, rel)).isDirectory() ? filesUnder(rel) : [rel];
  });

/** A card the way the editor sends it. */
const input = (over: Record<string, unknown> = {}) => ({
  kind: "person",
  slug: "jane-doe",
  published: true,
  name: { en: "Jane Doe", ar: "جين دو", tr: "" },
  title: { en: "Designer" },
  bio: { en: "" },
  location: { en: "Istanbul" },
  photo: "",
  phone: "+90 555 123 45 67",
  whatsapp: "+90 555 765 43 21",
  email: "jane@example.com",
  website: "https://example.com",
  bookingUrl: "",
  socials: [{ network: "instagram", url: "https://www.instagram.com/jane" }],
  portfolio: [{ title: { en: "A shop app" }, line: { en: "For a shop" }, image: "/api/site-images/0f8fad5b-d9cb-469f-a165-70867728950e.jpg", url: "https://example.com/work" }],
  ...over,
});

const saved = (over: Record<string, unknown> = {}, others: BusinessCard[] = [], previous: BusinessCard | null = null): BusinessCard => {
  const check = checkCard(input(over), others, previous);
  if (!check.ok) throw new Error(JSON.stringify(check.errors));
  return check.card;
};

describe("290 the cards' addresses", () => {
  it("are small Latin letters, digits and single hyphens, 2 to 40 long", () => {
    for (const ok of ["jo", "jane-doe", "a1", "studio-2027", "x".repeat(40)]) expect(slugProblem(ok, "id-1", []), ok).toBeNull();
    for (const bad of ["", "j", "x".repeat(41), "Jane", "jane_doe", "-jane", "jane-", "jane--doe", "jané", "jane doe", "جين"]) expect(slugProblem(bad, "id-1", []), bad).toBe("slugFormat");
  });

  it("keep the site's words and Yallapp's own address for the site", () => {
    for (const word of ["card", "new", "admin", "api", "en", "ar", "tr", "contact", "opengraph-image"]) {
      expect(RESERVED_CARD_SLUGS.has(word), word).toBe(true);
      expect(slugProblem(word, "id-1", []), word).toBe("slugReserved");
    }
    expect(slugProblem("yallapp", "id-1", [])).toBe("slugReserved");
    expect(slugProblem("yallapp", YALLAPP_CARD_ID, [])).toBeNull();
  });

  it("are each one card's, now or before", () => {
    const jane = saved();
    expect(slugProblem("jane-doe", "other", [jane])).toBe("slugTaken");
    expect(slugProblem("jane-doe", jane.id, [jane])).toBeNull();
    const renamed = saved({ slug: "jane" }, [], jane);
    expect(slugProblem("jane-doe", "other", [renamed])).toBe("slugTaken");
  });

  it("are suggested from a name", () => {
    expect(slugFrom("Jane Doe")).toBe("jane-doe");
    expect(slugFrom("  Ömer Çağlar Şen ")).toBe("omer-caglar-sen");
    expect(slugFrom("İlkay Işık")).toBe("ilkay-isik");
    expect(slugFrom("O'Brien & Co.")).toBe("o-brien-co");
    expect(slugProblem(slugFrom("A"), "x", [])).toBe("slugFormat");
  });

  it("are /card, /ar/card and /tr/card…", () => {
    expect(cardPath(null)).toBe("/card");
    expect(cardPath("en", "jane")).toBe("/card/jane");
    expect(cardPath("ar")).toBe("/ar/card");
    expect(cardPath("tr", "jane")).toBe("/tr/card/jane");
  });

  it("aren't the site editor's to take, and stay out of the sitemap with no pixels", () => {
    expect(RESERVED_SLUGS.has("card")).toBe(true);
    for (const p of ["/card", "/card/jane", "/ar/card", "/tr/card/jane"]) expect(pixelsOnPath(p), p).toBe(false);
    expect(pixelsOnPath("/cards-explained")).toBe(true);
    expect(read("src/lib/sitemap.ts")).not.toMatch(/["'`]\/card/);
  });
});

describe("290 an old address", () => {
  it("is kept when the address changes, and opens the card from there", () => {
    const jane = saved();
    const renamed = saved({ slug: "jane-d" }, [], jane);
    expect(renamed.id).toBe(jane.id);
    expect(renamed.oldSlugs).toEqual(["jane-doe"]);
    const cards = [renamed];
    expect(cardAt(cards, "jane-d")).toEqual({ card: renamed, moved: false });
    expect(cardAt(cards, "jane-doe")).toEqual({ card: renamed, moved: true });
    expect(cardAt(cards, "someone")).toBeNull();
  });

  it("piles up, can be dropped but never typed in, and going back to it takes it off the list", () => {
    const first = saved();
    const second = saved({ slug: "jane-d" }, [], first);
    const third = saved({ slug: "jd" }, [], second);
    expect(third.oldSlugs).toEqual(["jane-doe", "jane-d"]);
    expect(saved({ slug: "jd", oldSlugs: ["jane-d", "someone-else"] }, [], third).oldSlugs).toEqual(["jane-d"]);
    expect(saved({ slug: "jane-doe" }, [], third).oldSlugs).toEqual(["jane-d", "jd"]);
  });

  it("redirects the pages and the contact file", () => {
    expect(read("src/site/card/pages.tsx")).toMatch(/if \(found\.moved\) permanentRedirect\(/);
    expect(read("src/app/card/[slug]/contact.vcf/route.ts")).toMatch(/status: 308/);
  });
});

describe("290 the language", () => {
  it("is the one chosen, else the browser's first the site has, else English", () => {
    expect(pickCardLang("ar-EG,ar;q=0.9,en;q=0.8", null)).toBe("ar");
    expect(pickCardLang("tr-TR,tr;q=0.9", undefined)).toBe("tr");
    expect(pickCardLang("de-DE,de;q=0.9,tr;q=0.8,ar;q=0.7", null)).toBe("tr");
    expect(pickCardLang("en;q=0.5,ar;q=0.9", null)).toBe("ar");
    expect(pickCardLang("fr-FR,de", null)).toBe("en");
    expect(pickCardLang("ar;q=0", null)).toBe("en");
    expect(pickCardLang("", null)).toBe("en");
    expect(pickCardLang(null, null)).toBe("en");
    expect(pickCardLang("ar", "tr")).toBe("tr");
    expect(pickCardLang("ar", "en")).toBe("en");
    expect(pickCardLang("ar", "xx")).toBe("ar");
  });

  it("shows English where a text has none in it", () => {
    expect(textIn("ar", { en: "Designer", ar: "مصممة" })).toBe("مصممة");
    expect(textIn("tr", { en: "Designer", ar: "مصممة" })).toBe("Designer");
    expect(textIn("tr", { en: "Designer", tr: "  " })).toBe("Designer");
    expect(textIn("en", undefined)).toBe("");
  });

  it("has every word of the pages in Arabic and Turkish, with the same placeholders", () => {
    const keys = Object.keys(CARD_WORDS.en).sort();
    for (const lang of LANGS) {
      expect(Object.keys(CARD_WORDS[lang]).sort(), lang).toEqual(keys);
      for (const [key, text] of Object.entries(CARD_WORDS[lang])) {
        expect(text.trim(), `${lang} ${key}`).not.toBe("");
        expect(text.match(/\{\w+\}/g)?.sort(), `${lang} ${key}`).toEqual((CARD_WORDS.en as Record<string, string>)[key]!.match(/\{\w+\}/g)?.sort());
      }
    }
    for (const text of Object.values(CARD_WORDS.ar)) expect(text).not.toMatch(/يالاب|ياللاب|جوجل بلاي|واتساب/);
    for (const text of Object.values(CARD_WORDS.tr)) expect(text).not.toMatch(/[؀-ۿ]/);
  });

  it("has its own pages for /ar/card and /tr/card, with the visitor's language at /card", () => {
    expect(read("src/app/card/page.tsx")).toMatch(/visitorCardLang\(\)/);
    expect(read("src/app/[lang]/card/page.tsx")).toMatch(/routeLang\(params\)/);
    expect(read("src/app/[lang]/card/[slug]/page.tsx")).toMatch(/routeLang\(params\)/);
    expect(read("src/site/card/pages.tsx")).toMatch(/dir=\{LANG_INFO\[lang\]\.dir\}/);
  });
});

describe("290 checking a card", () => {
  it("takes a whole card", () => {
    const card = saved();
    expect(card).toMatchObject({ slug: "jane-doe", kind: "person", published: true, name: { en: "Jane Doe", ar: "جين دو" }, phone: "+90 555 123 45 67", website: "https://example.com/" });
    expect(card.name).not.toHaveProperty("tr");
    expect(card.portfolio[0]!.id).toMatch(/^[a-z0-9-]{3,}$/);
  });

  it("names every problem by its field", () => {
    const check = checkCard(
      input({
        slug: "Bad Slug",
        name: { en: "", ar: "جين" },
        title: { en: "x".repeat(CARD_LIMITS.title + 1) },
        phone: "0555 123 45 67",
        whatsapp: "+0123",
        email: "jane@",
        website: "http://example.com",
        bookingUrl: "javascript:alert(1)",
        socials: [
          { network: "instagram", url: "https://evil.example/jane" },
          { network: "instagram", url: "https://instagram.com/jane" },
          { network: "myspace", url: "https://myspace.com/jane" },
        ],
        portfolio: [{ title: { en: "" }, image: "javascript:x", url: "ftp://x" }],
      }),
      [],
      null,
    );
    expect(check.ok).toBe(false);
    if (check.ok) return;
    expect(check.errors).toEqual({
      slug: "slugFormat",
      "name.en": "englishFirst",
      "title.en": "tooLong",
      phone: "phone",
      whatsapp: "phone",
      email: "email",
      website: "https",
      bookingUrl: "https",
      "socials.0.url": "socialHost",
      "socials.1.network": "duplicateNetwork",
      "socials.2.network": "required",
      "portfolio.0.title.en": "required",
      "portfolio.0.image": "image",
      "portfolio.0.url": "https",
    });
    const empty = checkCard(input({ name: {} }), [], null);
    expect(empty.ok ? null : empty.errors["name.en"]).toBe("required");
  });

  it("takes only https addresses, social links on the network's own site, and pictures of the site", () => {
    expect(httpsUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    for (const bad of ["http://example.com", "javascript:alert(1)", "data:text/html,x", "https://", "example.com", "https://user:pass@example.com"]) expect(httpsUrl(bad), bad).toBeNull();
    expect(onNetwork("instagram", "https://www.instagram.com/x")).toBe(true);
    expect(onNetwork("x", "https://twitter.com/x")).toBe(true);
    expect(onNetwork("instagram", "https://instagram.com.evil.example/x")).toBe(false);
    expect(onNetwork("github", "https://evilgithub.com/x")).toBe(false);
    expect(cardImage("/api/site-images/0f8fad5b-d9cb-469f-a165-70867728950e.png")).not.toBeNull();
    expect(cardImage("/stories/clothes/clothes-hero.jpg")).not.toBeNull();
    for (const bad of ["/api/admin/x.png", "//evil.example/x.png", "/../secret.png", "javascript:x", "http://example.com/x.png"]) expect(cardImage(bad), bad).toBeNull();
    expect(cardPhone("+90 (555) 123-45-67")).toBe("+90 (555) 123-45-67");
    for (const bad of ["555 123 45 67", "+0 555 123", "+90 5", "+90 555 abc"]) expect(cardPhone(bad), bad).toBeNull();
  });

  it("caps the lists", () => {
    const many = Array.from({ length: CARD_LIMITS.portfolio + 1 }, () => ({ title: { en: "W" }, image: "/stories/clothes/clothes-hero.jpg" }));
    const check = checkCard(input({ portfolio: many }), [], null);
    expect(check.ok ? null : check.errors.portfolio).toBe("tooMany");
  });

  it("orders, moves and reads back the saved list with care", () => {
    const a = { ...saved({ slug: "a-a" }), position: 2 };
    const b = { ...saved({ slug: "b-b" }), position: 1 };
    expect(inOrder([a, b]).map((c) => c.slug)).toEqual(["b-b", "a-a"]);
    expect(moved([a, b], a.id, "up").map((c) => [c.slug, c.position])).toEqual([
      ["a-a", 0],
      ["b-b", 1],
    ]);
    expect(storedCards({ cards: [a, { ...b, slug: "a-a" }, { id: "x", slug: "Bad", name: { en: "X" } }, null, "junk"] }).map((c) => c.slug)).toEqual(["a-a"]);
    expect(storedCards(null)).toEqual([]);
  });
});

describe("290 Yallapp's built-in card", () => {
  it("comes first until the team saves its own, and is replaced by it", () => {
    const jane = { ...saved(), position: 1 };
    expect(withBuiltIn([jane]).map((c) => c.id)).toEqual([YALLAPP_CARD_ID, jane.id]);
    const own = { ...builtInYallappCard(), title: { en: "Ours" }, position: 5 };
    expect(withBuiltIn([jane, own]).map((c) => c.id)).toEqual([jane.id, YALLAPP_CARD_ID]);
    expect(withBuiltIn([jane, own]).find((c) => c.id === YALLAPP_CARD_ID)!.title.en).toBe("Ours");
  });

  it("294 shows the site's number on Yallapp's card when it was saved with the one that the three replaced, and leaves a person's card alone", () => {
    const old = "+90 544 673 19 42";
    const jane = { ...saved(), phone: old, whatsapp: old };
    const cards = withBuiltIn([{ ...builtInYallappCard(), phone: old, whatsapp: "905446731942" }, jane]);
    expect(cards.find((c) => c.id === YALLAPP_CARD_ID)).toMatchObject({ phone: null, whatsapp: null });
    expect(cards.find((c) => c.id === jane.id)).toMatchObject({ phone: old, whatsapp: old });
    expect(withBuiltIn([{ ...builtInYallappCard(), whatsapp: "+1 623 887 5265" }])[0]).toMatchObject({ phone: null, whatsapp: "+1 623 887 5265" });
  });

  it("holds only what the site says already: its texts, its story pages and its official profiles", () => {
    const card = builtInYallappCard();
    expect(card).toMatchObject({ id: "yallapp", slug: "yallapp", kind: "company", published: true, name: { en: "Yallapp" }, website: "https://yallapp.com.tr", whatsapp: null, email: null, phone: null, bookingUrl: null });
    expect(checkCard(card, [], card).ok).toBe(true);
    for (const lang of LANGS) {
      const m = messagesFor(lang);
      expect(textIn(lang, card.title), lang).toBe(m.og.siteTitle);
      expect(textIn(lang, card.bio), lang).toBe(m.og.siteText);
      for (const work of YALLAPP_WORK) {
        const nav = m.nav as unknown as Record<string, string>;
        expect(work.title[lang], `${lang} ${work.story}`).toBe(nav[work.nav]);
        expect(work.line[lang], `${lang} ${work.story}`).toBe(nav[`${work.nav}Text`]);
      }
    }
    for (const work of YALLAPP_WORK) expect(existsSync(path.join(ROOT, "public", work.image)), work.image).toBe(true);
    expect(card.portfolio.map((w) => w.url)).toEqual(YALLAPP_WORK.map((w) => `https://yallapp.com.tr/yallapp-studio/${w.story}`));
    expect(existsSync(path.join(ROOT, "public", card.photo!))).toBe(true);
    const official = COMPANY.profiles as readonly string[];
    for (const profile of YALLAPP_PROFILES) expect(official, profile.url).toContain(profile.url);
    expect(card.socials).toEqual(YALLAPP_PROFILES.map((p) => ({ network: p.network, url: p.url })));
  });

  it("uses no company registration details, no personal details and no other word for the shop of templates", () => {
    const files = [...filesUnder("src/lib/cards"), ...filesUnder("src/site/card"), ...filesUnder("src/app/card"), ...filesUnder("src/app/[lang]/card")];
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      const source = read(file);
      expect(source, file).not.toMatch(/lib\/company|\bCOMPANY\.\w|siteOrganization|taxNumber|mersis/);
      expect(source, file).not.toMatch(/marketplace/i);
    }
    for (const lang of LANGS) expect(Object.values(CARD_WORDS[lang]).join(" "), lang).not.toMatch(/marketplace/i);
  });
});

describe("290 the contact file", () => {
  const base: VcardInput = {
    kind: "person",
    name: "Jane Doe",
    title: "Designer, writer; teacher",
    phone: "+90 555 123 45 67",
    whatsapp: "+90 555 765 43 21",
    email: "jane@example.com",
    website: "https://example.com",
    cardUrl: "https://yallapp.com.tr/card/jane-doe",
    location: "Kadıköy, Istanbul",
    note: "Line one\nLine two",
    socials: [{ network: "instagram", url: "https://www.instagram.com/jane" }],
    photo: null,
  };

  it("escapes backslashes, commas, semicolons and line breaks", () => {
    expect(escapeVcardText("a\\b, c; d\r\ne\nf\rg")).toBe("a\\\\b\\, c\\; d\\ne\\nf\\ng");
  });

  it("folds long lines at 75 octets without cutting a letter in two", () => {
    const line = `NOTE:${"ş".repeat(60)}`;
    const folded = foldVcardLine(line);
    const parts = folded.split("\r\n");
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(parts.slice(1).every((p) => p.startsWith(" "))).toBe(true);
    expect(parts.map((p, i) => (i ? p.slice(1) : p)).join("")).toBe(line);
    expect(foldVcardLine("FN:Jane")).toBe("FN:Jane");
  });

  it("is a vCard 3.0 with the card's details, CRLF line endings", () => {
    const text = buildVcard(base);
    expect(text.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
    expect(text.endsWith("END:VCARD\r\n")).toBe(true);
    expect(text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const lines = text.split("\r\n");
    expect(lines).toContain("N:Doe;Jane;;;");
    expect(lines).toContain("FN:Jane Doe");
    expect(lines).toContain("TITLE:Designer\\, writer\\; teacher");
    expect(lines).toContain("TEL;TYPE=CELL,VOICE:+905551234567");
    expect(lines).toContain("item1.TEL;TYPE=CELL:+905557654321");
    expect(lines).toContain("item1.X-ABLabel:WhatsApp");
    expect(lines).toContain("EMAIL;TYPE=INTERNET:jane@example.com");
    expect(lines).toContain("URL:https://example.com");
    expect(lines).toContain("item2.URL:https://yallapp.com.tr/card/jane-doe");
    expect(lines).toContain("ADR;TYPE=WORK:;;Kadıköy\\, Istanbul;;;;");
    expect(lines).toContain("NOTE:Line one\\nLine two");
    expect(lines).toContain("X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/jane");
  });

  it("lists a company as one, and WhatsApp once when it's the phone number too", () => {
    const lines = buildVcard({ ...base, kind: "company", name: "Yallapp", whatsapp: base.phone }).split("\r\n");
    expect(lines).toEqual(expect.arrayContaining(["N:Yallapp;;;;", "FN:Yallapp", "ORG:Yallapp", "X-ABShowAs:COMPANY"]));
    expect(lines.filter((l) => l.includes("TEL"))).toHaveLength(1);
  });

  it("carries a JPEG or PNG photo inline, folded", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...Array.from({ length: 200 }, (_, i) => i % 256)]);
    expect(vcardPhotoType(jpeg)).toBe("JPEG");
    expect(vcardPhotoType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("PNG");
    expect(vcardPhotoType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBeNull();
    const text = buildVcard({ ...base, photo: { data: jpeg, type: "JPEG" } });
    const unfolded = text.replace(/\r\n /g, "");
    expect(unfolded).toContain(`PHOTO;ENCODING=b;TYPE=JPEG:${Buffer.from(jpeg).toString("base64")}\r\n`);
    for (const line of text.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it("is sent as text/vcard, as a file named after the card", () => {
    expect(vcardFileName("jane-doe")).toBe("jane-doe.vcf");
    const route = read("src/app/card/[slug]/contact.vcf/route.ts");
    expect(route).toContain('"Content-Type": "text/vcard; charset=utf-8"');
    expect(route).toContain("`attachment; filename=\"${vcardFileName(card.slug)}\"`");
  });
});

describe("290 Admin › Settings › Business cards", () => {
  it("checks the role on every change", () => {
    const actions = read("src/app/actions/admin-cards.ts");
    const exported = actions.match(/export async function \w+/g) ?? [];
    expect(exported.length).toBeGreaterThanOrEqual(6);
    expect(actions.match(/await requireAdmin\("settings\.edit"\)/g)).toHaveLength(exported.length);
    expect(read("src/app/admin/settings/cards/page.tsx")).toMatch(/<ReadOnly when=\{!editable\}/);
  });

  it("has its words in English, Arabic and Turkish", () => {
    const en = flattenMessages(dashboardMessages("en").cards as never);
    for (const lang of ["ar", "tr"] as const) {
      const other = flattenMessages(dashboardMessages(lang).cards as never);
      expect([...other.keys()].sort(), lang).toEqual([...en.keys()].sort());
    }
    // Every error the checks give has its words.
    for (const code of ["required", "englishFirst", "tooLong", "slugFormat", "slugReserved", "slugTaken", "https", "socialHost", "duplicateNetwork", "phone", "email", "image", "tooMany", "gone", "failed"]) {
      expect(en.has(`errors.${code}`), code).toBe(true);
    }
  });
});
