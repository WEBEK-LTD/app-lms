import { describe, expect, it } from "vitest";
import { linkProblem, lookImageApp, lookImageKey, lookImageNames, staleLookImageKeys, editorOf, checkLook } from "@/lib/custom-apps/editor";
import { courseItem } from "@/lib/hosted/pages/index";
import { imageSize } from "@/lib/images";
import { isSellingUrl, safeDecode, siteLinkProblem } from "@/lib/links/selling";
import { BEDO_REGISTER, BEDO_SITE, bedoRegister, bedoSiteUrl } from "@/lib/studio/bedo-pro";
import { parseStudioScreens, screensConfig, signInServed, type SignInLook } from "@/lib/studio/screens";

/**
 * The Studio review's leftovers: a sign-in's Create account page only on the
 * app's own site and never one to buy, the buy/pay filter's holes closed
 * (`?page_id=`, `?p=`, Arabic and Turkish words), a bad `%` escape never a
 * crash, custom-app logos tied to their app, and the course cards' facts.
 */

const SITE = "https://academy.test";
const APP = "6b0c2f8e-6a57-4c8b-9a4c-2f4f7f2d6e11";
const FILE = "0f9e7d6c-5b4a-4321-8fed-cba987654321";

describe("the buy and pay filter", () => {
  it("pages opened by their number on a WordPress site are refused: the page can't be told", () => {
    for (const link of ["/?page_id=42", "/?p=42", "/index.php?p=7", "/?post_type=product&p=3", "/?add-to-cart=12", "/?wc-ajax=checkout", "/?pmpro_level=2", "/?P=42", "/?%70=42"]) {
      expect(linkProblem(link, SITE), link).toBe("selling");
    }
    expect(linkProblem("/?lang=ar", SITE)).toBeNull();
    expect(linkProblem("/about/?utm_source=app", SITE)).toBeNull();
  });

  it("Arabic and Turkish words for cart, checkout, pay and buy are refused, encoded or not", () => {
    const words = ["/سلة/", "/السلة/", "/الدفع/", "/ar/إتمام-الطلب/", "/شراء-الدورة/", "/المتجر/", "/اشتراك/", "/tr/sepet/", "/tr/sepetim/", "/tr/ödeme/", "/tr/odeme-sayfasi/", "/tr/satın-al/", "/tr/satin-al/", "/tr/mağaza/", "/tr/fiyatlar/", "/tr/SİPARİŞ/"];
    for (const path of words) {
      expect(linkProblem(path, SITE), path).toBe("selling");
      expect(linkProblem(encodeURI(path), SITE), `encoded ${path}`).toBe("selling");
    }
    // Escaped twice, and the English words in capitals (with the Turkish dotless i).
    expect(linkProblem(`/${encodeURIComponent(encodeURIComponent("السلة"))}/`, SITE)).toBe("selling");
    expect(linkProblem("/CHECKOUT/", SITE)).toBe("selling");
    expect(linkProblem("/PRICING/", SITE)).toBe("selling");
  });

  it("the academy's own pages in Arabic and Turkish are not mistaken for one", () => {
    for (const path of ["/ar/تسجيل-الطلاب/", "/ar/dashboard/free_lectures/", "/tr/ogrenci-kaydi/", "/ar/privacy-policy/", "/ar/الدورات/", "/tr/kurslar/", "/tr/ödev/", "/student-registration/"]) {
      expect(linkProblem(encodeURI(path), SITE), path).toBeNull();
    }
  });

  it("a bad % escape is never a crash: it is checked as it is, and what decodes still counts", () => {
    expect(() => linkProblem("/about%zz/", SITE)).not.toThrow();
    expect(linkProblem("/about%zz/", SITE)).toBeNull();
    expect(linkProblem("/%E0%A4%A/", SITE)).toBeNull();
    expect(linkProblem("/c%61rt%zz/", SITE)).toBe("selling");
    expect(linkProblem("/%ff%fe/cart", SITE)).toBe("selling");
    expect(safeDecode("%zz%41%")).toBe("%zzA%");
    expect(safeDecode("%E0%A4")).toBe("%E0%A4");
    const { errors } = checkLook(editorOf("bedo-pro"), { links: { privacy: "/%E0%A4%A/c%61rt" } }, SITE);
    expect(errors).toEqual({ "links.privacy": "selling" });
  });

  it("only https pages on the site itself", () => {
    expect(siteLinkProblem("https://www.academy.test/register/", SITE)).toBeNull();
    expect(siteLinkProblem("https://academy.test:8443/register/", SITE)).toBe("site");
    expect(siteLinkProblem("https://academy.test.evil.example/register/", SITE)).toBe("site");
    expect(siteLinkProblem("/register/", SITE)).toBe("site");
    expect(siteLinkProblem("/register/", SITE, { paths: true })).toBeNull();
    expect(siteLinkProblem("https://academy.test/register/", null)).toBe("site");
    expect(isSellingUrl(new URL("https://academy.test/register/#/cart"))).toBe(true);
  });
});

describe("the sign-in's Create account page", () => {
  const band = (extra: Record<string, unknown>) => ({ sign_in: { style: "band", image_url: null, title: {}, subtitle: {}, show_logo: true, ...extra } });

  it("only on the app's own site, never one to buy or pay; the owner is told why", () => {
    const ok = parseStudioScreens(band({ register_url: "https://www.academy.test/student-registration/" }), { siteUrl: SITE });
    expect(ok.problems).toEqual([]);
    expect(ok.screens.sign_in?.register_url).toBe("https://www.academy.test/student-registration/");
    const other = parseStudioScreens(band({ register_url: "https://evil.example/register/" }), { siteUrl: SITE });
    expect(other.problems).toEqual(["The Create account page must be a page on the app's own website (https)."]);
    expect(other.screens.sign_in).not.toHaveProperty("register_url");
    for (const url of ["https://academy.test/checkout/", "https://academy.test/?page_id=12", "https://academy.test/ar/%D8%A7%D9%84%D8%B3%D9%84%D8%A9/", "https://academy.test/tr/sepet/"]) {
      expect(parseStudioScreens(band({ register_url: url }), { siteUrl: SITE }).problems, url).toEqual(["The Create account page can't be a page to buy, pay or order."]);
    }
    // No site known: no Create account page.
    expect(parseStudioScreens(band({ register_url: "https://academy.test/register/" })).problems).toHaveLength(1);
  });

  it("a template's or a design's for another site is left out, the rest kept", () => {
    const parsed = parseStudioScreens(band({ register_url: "https://other.test/register/", note: { en: "Hello" } }), { siteUrl: SITE, dropBadLinks: true });
    expect(parsed.problems).toEqual([]);
    expect(parsed.screens.sign_in).toMatchObject({ style: "band", note: { en: "Hello" } });
    expect(parsed.screens.sign_in).not.toHaveProperty("register_url");
  });

  it("a page per language, each checked; the app's main language's is served", () => {
    const parsed = parseStudioScreens(
      band({ register_url: "https://academy.test/register/", register_urls: { en: "https://academy.test/register/", ar: "https://academy.test/ar/register/", tr: "https://elsewhere.test/kayit/", "bad lang": "https://academy.test/x/" } }),
      { siteUrl: SITE, dropBadLinks: true },
    );
    expect(parsed.screens.sign_in?.register_urls).toEqual({ en: "https://academy.test/register/", ar: "https://academy.test/ar/register/" });
    const look = parsed.screens.sign_in!;
    expect(signInServed(look, SITE, "ar")).toMatchObject({ register_url: "https://academy.test/ar/register/" });
    expect(signInServed(look, SITE, "ar-EG")).toMatchObject({ register_url: "https://academy.test/ar/register/" });
    expect(signInServed(look, SITE, "fr")).toMatchObject({ register_url: "https://academy.test/register/" });
    // Without the address, none per language either.
    expect(parseStudioScreens(band({ register_urls: { ar: "https://academy.test/ar/register/" } }), { siteUrl: SITE }).screens.sign_in).not.toHaveProperty("register_urls");
  });

  it("one saved before the check, or for another site, is never served", () => {
    const look = { style: "band", image_url: null, title: {}, subtitle: {}, show_logo: true, register_url: "https://australiandentalacademy.com/student-registration/" } as SignInLook;
    expect(signInServed(look, SITE, "en")).not.toHaveProperty("register_url");
    expect(signInServed(look, null, "en")).not.toHaveProperty("register_url");
    expect(signInServed({ ...look, register_url: "https://academy.test/cart/" }, SITE, "en")).not.toHaveProperty("register_url");
    const app = { section: "studio" as const, backend: "hosted" as const, siteUrl: SITE, hostedSettings: { studioScreens: { sign_in: { ...look, register_url: "https://academy.test/join/" } } } };
    expect(screensConfig(app as never).screens?.sign_in?.register_url).toBe("https://academy.test/join/");
    expect(screensConfig({ ...app, siteUrl: "https://other.test" } as never).screens?.sign_in).not.toHaveProperty("register_url");
  });

  it("Bedo Pro's: the academy's page in each of its languages on its own app, the LMS's page on another site, none without one", () => {
    expect(bedoRegister(BEDO_SITE)).toEqual({ register_url: BEDO_REGISTER.en, register_urls: BEDO_REGISTER });
    expect(bedoRegister("https://www.australiandentalacademy.com/")).toEqual({ register_url: BEDO_REGISTER.en, register_urls: BEDO_REGISTER });
    expect(decodeURIComponent(BEDO_REGISTER.ar)).toBe(`${BEDO_SITE}/ar/تسجيل-الطلاب/`);
    expect(BEDO_REGISTER.tr).toBe(`${BEDO_SITE}/tr/ogrenci-kaydi/`);
    expect(bedoRegister("https://another.test")).toEqual({ register_url: "https://another.test/student-registration/" });
    expect(bedoRegister(null)).toEqual({});
    for (const url of Object.values(BEDO_REGISTER)) expect(siteLinkProblem(url, BEDO_SITE), url).toBeNull();
    // The exam centre's pages in the template's language.
    expect(bedoSiteUrl("/dashboard/free_lectures/", "ar")).toBe(`${BEDO_SITE}/ar/dashboard/free_lectures/`);
    expect(bedoSiteUrl("/dashboard/free_lectures/", "tr")).toBe(`${BEDO_SITE}/tr/dashboard/free_lectures/`);
    expect(bedoSiteUrl("/mock_exam/", "en")).toBe(`${BEDO_SITE}/mock_exam/`);
  });
});

describe("custom-app logos: tied to their app", () => {
  it("named for their app and kept in its folder; one from before at the top", () => {
    const name = `${APP}_${FILE}.png`;
    expect(lookImageApp(name)).toBe(APP);
    expect(lookImageKey(name)).toBe(`custom-app-look/${APP}/${FILE}.png`);
    expect(lookImageApp(`${FILE}.png`)).toBeNull();
    expect(lookImageKey(`${FILE}.png`)).toBe(`custom-app-look/${FILE}.png`);
  });

  it("only another app's logo or a made-up one is refused", () => {
    const bedo = editorOf("bedo-pro");
    const own = `/api/custom-apps/look/${APP}_${FILE}.png`;
    expect(checkLook(bedo, { logo: own }, SITE, { appId: APP }).errors).toEqual({});
    expect(checkLook(bedo, { logo: own }, SITE, { appId: "11111111-2222-4333-8444-555555555555" }).errors).toEqual({ logo: "invalid" });
    expect(checkLook(bedo, { logo: `/api/custom-apps/look/${FILE}.png` }, SITE, { appId: APP }).errors).toEqual({ logo: "invalid" });
    expect(checkLook(bedo, { logo: `/api/custom-apps/look/${FILE}.png` }, SITE, { appId: APP, saved: { logo: `/api/custom-apps/look/${FILE}.png` } }).errors).toEqual({});
  });

  it("the stale ones: the app's that its look no longer shows, never another app's or one from before", () => {
    const bedo = editorOf("bedo-pro");
    const shown = lookImageNames(bedo, { logo: `/api/custom-apps/look/${APP}_${FILE}.png`, red: "#000000" });
    expect(shown).toEqual([`${APP}_${FILE}.png`]);
    const keys = [`custom-app-look/${APP}/${FILE}.png`, `custom-app-look/${APP}/aaaaaaaa-0000-4000-8000-000000000000.png`, `custom-app-look/${FILE}.png`];
    expect(staleLookImageKeys(APP, keys, shown)).toEqual([`custom-app-look/${APP}/aaaaaaaa-0000-4000-8000-000000000000.png`]);
    expect(staleLookImageKeys(APP, keys, [])).toHaveLength(2);
  });

  it("an image's size from its header (PNG and JPEG)", () => {
    const png = Buffer.alloc(33);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png);
    png.write("IHDR", 12, "ascii");
    png.writeUInt32BE(640, 16);
    png.writeUInt32BE(480, 20);
    expect(imageSize(png)).toEqual({ width: 640, height: 480 });
    // SOI, an APP0 segment, then SOF0 with 300 high and 500 wide.
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x2c, 0x01, 0xf4, 0x03, 0x01, 0x22, 0x00]);
    expect(imageSize(jpeg)).toEqual({ width: 500, height: 300 });
    expect(imageSize(Buffer.from([0xff, 0xd8, 0xff, 0x00]))).toBeNull();
    expect(imageSize(Buffer.from("not an image"))).toBeNull();
  });
});

describe("258 B a course card's tag, enrolled and line, as the plugin sends them", () => {
  it("the first category, whether enrolled and the short line", () => {
    const item = courseItem({ id: 3, title: "ADC Part 2", instructor: { name: "Dr Bedo" }, categories: [{ id: 1, name: "Part 2" }, { id: 2, name: "OSCE" }], enrolled: true, subtitle: "Onsite · 1.5 days" }, "en");
    expect(item).toMatchObject({ subtitle: "Dr Bedo", tag: "Part 2", enrolled: true, line: "Onsite · 1.5 days" });
    const bare = courseItem({ id: 4, title: "Free lecture", categories: [], subtitle: null }, "en")!;
    expect(bare.enrolled).toBe(false);
    expect(bare).not.toHaveProperty("tag");
    expect(bare).not.toHaveProperty("line");
  });
});
