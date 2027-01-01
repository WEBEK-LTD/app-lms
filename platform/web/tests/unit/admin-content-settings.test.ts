import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { encryptSetting } from "@/lib/settings/platform";
import { languageName } from "@/lib/i18n/locales";
import { LANGUAGE_CODES } from "@/lib/pages/types";
import type { YallappSubscription } from "@/lib/data/types";
import { KEY } from "./helpers";

/** 326 Every page of the admin's settings in Yallapp Business. */

/** Made up, in the shape Stripe's have. */
const TEST_KEY = ["sk", "test", "0123456789abcdefghijklmn"].join("_");
const LIVE_KEY = ["sk", "live", "0123456789abcdefghijklmn"].join("_");

let team: Team;
let asked: { url: string; body: string }[] = [];
/** What the outside services answer, by a part of their address. */
let answers: [part: string, answer: () => Response][] = [];
const json = (body: unknown, status = 200) => () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

beforeEach(async () => {
  asked = [];
  answers = [];
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    asked.push({ url, body: String(init?.body ?? "") });
    const found = answers.find(([part]) => url.includes(part));
    if (!found) throw new Error(`Nothing answers ${url}`);
    return found[1]();
  });
  team = await teamWith();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const setting = async (key: string) => (await team.store.listPlatformSettings()).find((s) => s.key === key)?.value as Record<string, unknown> | undefined;
/** Everything the phone is sent of a page, to look for what it must never have. */
const everything = async (kind: string, item?: string) => JSON.stringify(item ? await team.item(kind, item) : [await team.form(kind)]);

const PAGES = ["settings", "settings-payments", "settings-payment-accounts", "settings-invoices", "settings-currencies", "settings-email", "settings-sign-in-codes", "settings-contact", "settings-ads", "settings-cards", "settings-card-work", "settings-store-platforms", "settings-app-defaults", "settings-fonts", "settings-maps", "settings-yallapp-courier", "settings-firebase", "settings-server"];

describe("326 settings from the phone: money", () => {
  it("saves a gateway's keys without ever giving them back, tests and removes them", async () => {
    answers = [["iyzi", json({ status: "success", locale: "tr" })], ["kashier", json({ status: "SUCCESS", response: {} })], ["fawaterk", json({ status: "success", data: [] })]];
    expect((await team.item("settings-payments")).sections[0].facts.map((f: { value: string }) => f.value)).toContain("Yallapp's account isn't set: card payments for plans are off");

    const saved = await team.act("settings-payment-accounts", "kashier", { id: "kashier", values: { merchantId: "MID-1234-567", apiKey: "pay-key-1", secretKey: "secret-key-1", sandbox: "on" } });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect(await setting("kashier")).toMatchObject({ merchantId: "MID-1234-567", sandbox: true });
    expect(saved.body.item.status.label).toBe("Test keys");
    expect(await everything("settings-payment-accounts", "kashier")).not.toMatch(/pay-key-1|secret-key-1|Encrypted/);

    for (const [id, values] of [["iyzico", { apiKey: "a-1", secretKey: "s-1" }], ["fawaterk", { apiKey: "f-1" }]] as const) {
      const r = await team.act("settings-payment-accounts", id, { id, values });
      expect(r.status, `${id} ${JSON.stringify(r.body)}`).toBe(200);
      expect(await setting(id)).toMatchObject({ sandbox: false });
    }
    const tested = await team.act("settings-payment-accounts", "test", { id: "kashier" });
    expect(tested.body.message).toBe("Connected: Kashier accepts the saved test keys.");
    expect((await team.act("settings-payment-accounts", "remove", { id: "kashier" })).body.message).toBe("Keys removed.");
    expect(await setting("kashier")).toBeUndefined();

    const empty = await team.act("settings-payment-accounts", "kashier", { id: "kashier", values: { merchantId: "x" } });
    expect(empty).toMatchObject({ status: 400, body: { errors: { merchantId: expect.any(String), apiKey: "Paste the Payment API key.", secretKey: "Paste the secret key." } } });
  });

  it("saves Stripe and PayPal, keeps the signing secret, and says what is missing there", async () => {
    answers = [
      ["/webhook_endpoints", json({ object: "list", data: [] })],
      ["/oauth2/token", json({ access_token: "t", expires_in: 3600 })],
      ["api.stripe.com", json({ object: "balance", id: "x" })],
      ["/notifications/webhooks/", json({ name: "RESOURCE_NOT_FOUND" }, 404)],
    ];
    team.speak("ar");
    const first = await team.act("settings-payment-accounts", "stripe", { id: "stripe", values: { secretKey: TEST_KEY, webhookSecret: "whsec_0123456789abcdefghijklmnop" } });
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body.message).toContain("تم حفظ حساب Stripe (وضع الاختبار).");
    expect(first.body.message).toContain("لا يوجد في Stripe عنوان webhook");
    expect(first.body.message).not.toMatch(/[a-z]{3,} [a-z]{3,} [a-z]{3,}/);
    team.speak("en");
    const kept = (await setting("stripe"))!.webhookSecretEncrypted;
    await team.act("settings-payment-accounts", "stripe", { id: "stripe", values: { secretKey: TEST_KEY } });
    expect((await setting("stripe"))!.webhookSecretEncrypted).toBe(kept);
    expect(await everything("settings-payment-accounts", "stripe")).not.toMatch(/sk_test_0123|whsec_0123|Encrypted/);

    const paypal = await team.act("settings-payment-accounts", "paypal", { id: "paypal", values: { clientId: "client-id-123456", secret: "paypal-secret-1", webhookId: "8PT597110X687430L", sandbox: "on" } });
    expect(paypal.body.message).toContain("PayPal has no webhook 8PT597110X687430L on this app");
    expect(await setting("paypal")).toMatchObject({ clientId: "client-id-123456", webhookId: "8PT597110X687430L", sandbox: true });
    const page = await team.item("settings-payment-accounts", "paypal");
    expect(page.actions[0].values).toMatchObject({ clientId: "client-id-123456", webhookId: "8PT597110X687430L", sandbox: "on" });
    expect(textsOf(page.sections)).toContain("https://yallapp.test/api/pay/paypal/yallapp");
    expect(JSON.stringify(page)).not.toMatch(/paypal-secret-1|Encrypted/);
  });

  it("refuses keys that don't know the renewals going, unless told to", async () => {
    answers = [["/webhook_endpoints", json({ object: "list", data: [] })], ["api.stripe.com", json({ object: "balance" })]];
    await team.store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", LIVE_KEY, KEY), webhookSecretEncrypted: null, sandbox: false }, "boss@yallapp.test", new Date());
    vi.spyOn(team.store, "listYallappSubscriptions").mockResolvedValue([{ id: "s1", clientId: "c1", provider: "stripe", providerRef: "sub_1", status: "active", sandbox: false } as unknown as YallappSubscription]);
    const page = await team.item("settings-payment-accounts", "stripe");
    expect(page.actions[0].fields.map((f: { name: string }) => f.name)).toContain("anyway");
    expect(page.actions.find((a: { id: string }) => a.id === "remove").confirm).toContain("1 client has an automatic renewal");
    const values = { secretKey: TEST_KEY };
    const no = await team.act("settings-payment-accounts", "stripe", { id: "stripe", values });
    expect(no.status).toBe(400);
    expect(no.body.errors.anyway).toContain("Nothing was saved.");
    expect(await setting("stripe")).toMatchObject({ sandbox: false });
    expect((await team.act("settings-payment-accounts", "stripe", { id: "stripe", values: { ...values, anyway: "on" } })).status).toBe(200);
    expect(await setting("stripe")).toMatchObject({ sandbox: true });
  });

  it("keeps who can pay with test keys, the receipts' lines and the currencies", async () => {
    expect((await team.act("settings-payments", "testers", { id: "page", values: { emails: "one@example.com\ntwo@example.com" } })).body.message).toBe("Saved. These 2 accounts can pay with test keys.");
    expect(await setting("paymentTesters")).toEqual({ emails: ["one@example.com", "two@example.com"] });
    expect((await team.act("settings-payments", "testers", { id: "page", values: { emails: "nobody" } })).body.errors.emails).toContain("isn't an email address");

    expect((await team.save("settings-invoices", { lines: "VAT 123\nTax office 4" }, { single: true })).status).toBe(200);
    expect(await setting("invoice")).toEqual({ lines: ["VAT 123", "Tax office 4"] });
    expect((await team.save("settings-invoices", { lines: "1\n2\n3\n4\n5" }, { single: true })).body.errors.lines).toBe("Use at most 4 lines.");

    const rates = { EGP: 48, TRY: 42, EUR: 0.9, ...Object.fromEntries("AED SAR KWD QAR BHD OMR JOD GBP CHF JPY CNY INR CAD AUD NZD SEK NOK DKK PLN CZK".split(" ").map((code) => [code, 2])) };
    answers = [["er-api", json({ result: "success", base_code: "USD", rates, time_last_update_unix: 1_798_675_200 })]];
    const read = await team.act("settings-currencies", "refresh", { id: "page" });
    expect(read.body.message).toMatch(/^The rates of \d{4}-\d\d-\d\d are in: 24 currencies\.$/);
    expect((await team.act("settings-currencies", "rate", { id: "page", values: { code: "EGP", rate: "50.5" } })).body.message).toBe("Saved: 1 USD = 50.5 EGP, until removed.");
    const page = await team.item("settings-currencies");
    expect(page.sections[1].lines[0]).toMatchObject({ title: "1 USD = 50.5 EGP", detail: "The day's: 48" });
    expect(page.sections[2].table.rows.find((r: { cells: string[] }) => r.cells[1] === "EGP").cells[3]).toBe("50.5 (team)");
    await team.act("settings-currencies", "rate", { id: "page", values: { code: "EGP", rate: "" } });
    expect(await setting("rateOverrides")).toBeUndefined();
    answers = [];
    team.speak("ar");
    const failed = await team.act("settings-currencies", "refresh", { id: "page" });
    expect(failed.status).toBe(409);
    expect(failed.body.message).toMatch(/^تعذّرت قراءة الأسعار: تعذّر الوصول إلى مصدر الأسعار\. تبقى أسعار/);
  });
});

describe("326 settings from the phone: messages", () => {
  it("keeps the mail server, its password unseen and kept while empty, and sends a test", async () => {
    const saved = await team.save("settings-email", { host: "mail.example.com", port: "587", secure: "", user: "info", pass: "mail-pass", from: "Yallapp <info@example.com>" }, { single: true });
    expect(saved.body.message).toBe("Email setting saved. Send a test email to check it.");
    const first = await setting("smtp");
    expect(first).toMatchObject({ host: "mail.example.com", port: 587, secure: false, user: "info", passEncrypted: expect.any(String) });
    const form = await team.form("settings-email");
    expect(form.values.pass).toBeUndefined();
    expect(form.fields.find((f: { name: string }) => f.name === "pass").hint).toContain("Saved.");
    expect(await everything("settings-email")).not.toMatch(/mail-pass|Encrypted/);
    await team.save("settings-email", { port: "465", secure: "on" }, { single: true });
    expect(await setting("smtp")).toMatchObject({ port: 465, secure: true, passEncrypted: first!.passEncrypted });
    expect((await team.save("settings-email", { host: "nowhere" }, { single: true })).body.errors.host).toContain("Enter the mail server");

    expect((await team.act("settings-email", "reset")).status).toBe(200);
    expect(await setting("smtp")).toBeUndefined();
    expect((await team.form("settings-email")).tools.map((t: { id: string }) => t.id)).toEqual(["test"]);
    expect((await team.act("settings-email", "test")).body.message).toContain("Test email sent to boss@yallapp.test");
  });

  it("keeps how codes are sent, and tests one from the phone", async () => {
    vi.stubEnv("SESSION_SECRET", "test-session-secret-0123456789abcdef0123456789");
    expect((await team.save("settings-sign-in-codes", { kind: "webhook", url: "https://sms.example.com/yallapp", secret: "short" }, { single: true })).body.errors.secret).toBe("Use at least 16 characters.");
    await team.save("settings-sign-in-codes", { kind: "webhook", url: "https://sms.example.com/yallapp", secret: "gateway-secret-0123" }, { single: true });
    const first = await setting("otp");
    expect(first).toMatchObject({ kind: "webhook", url: "https://sms.example.com/yallapp" });
    await team.save("settings-sign-in-codes", { url: "https://sms.example.com/two" }, { single: true });
    expect(await setting("otp")).toMatchObject({ url: "https://sms.example.com/two", secretEncrypted: first!.secretEncrypted });
    expect(await everything("settings-sign-in-codes")).not.toMatch(/gateway-secret|Encrypted/);

    const tools = async () => (await team.form("settings-sign-in-codes")).tools.map((t: { id: string }) => t.id);
    expect(await tools()).toEqual(["send", "reset"]);
    answers = [["sms.example.com", json({})]];
    expect((await team.act("settings-sign-in-codes", "send", { values: { phone: "12" } })).body.errors.phone).toContain("country code");
    expect((await team.act("settings-sign-in-codes", "send", { values: { phone: "+20 100 123 4567" } })).body.message).toContain("Test code sent to +201001234567");
    const code = /"code":"(\d{6})"/.exec(asked.at(-1)!.body)![1]!;
    expect(await tools()).toEqual(["send", "check", "reset"]);
    expect((await team.act("settings-sign-in-codes", "check", { values: { code: code === "000000" ? "111111" : "000000" } })).body.errors.code).toBe("That code isn't right.");
    expect((await team.act("settings-sign-in-codes", "check", { values: { code } })).body.message).toContain("The code is right");
    expect(await tools()).toEqual(["send", "reset"]);

    await team.save("settings-sign-in-codes", { kind: "off" }, { single: true });
    expect(await setting("otp")).toEqual({ kind: "off" });
    await team.save("settings-sign-in-codes", { kind: "whatsapp", accessToken: "meta-token-1", phoneNumberId: "1234567", template: "yallapp_code", language: "tr" }, { single: true });
    expect(await setting("otp")).toMatchObject({ kind: "whatsapp", phoneNumberId: "1234567", language: "tr" });
    await team.save("settings-sign-in-codes", { kind: "waabek", apiKey: "waabek-key-1", instanceId: "abc" }, { single: true });
    expect(await setting("otp")).toMatchObject({ kind: "waabek", baseUrl: "https://waabek.com", instanceId: "abc" });
  });

  it("keeps the contact details, the publishing email and the pixels", async () => {
    const contact = { whatsapp: "+1 202 555 0123", whatsappTurkiye: "+90 532 123 45 67", whatsappEgypt: "+20 100 123 4567", email: "hello@example.com" };
    expect((await team.act("settings-contact", "contact", { id: "page", values: contact })).status).toBe(200);
    expect(await setting("contact")).toEqual(contact);
    expect((await team.act("settings-contact", "contact", { id: "page", values: { ...contact, whatsapp: "12" } })).body.errors.whatsapp).toContain("country code");
    await team.act("settings-contact", "publishing", { id: "page", values: { teamEmail: "Publish@example.com" } });
    expect(await setting("publishing")).toEqual({ teamEmail: "publish@example.com" });
    await team.act("settings-contact", "publishing-reset", { id: "page" });
    await team.act("settings-contact", "contact-reset", { id: "page" });
    expect([await setting("contact"), await setting("publishing")]).toEqual([undefined, undefined]);

    await team.save("settings-ads", { metaPixelId: "123456789012345", googleTagId: "aw-123456789", googleSignUpLabel: "AW-123456789/AbC-D_efG" }, { single: true });
    expect(await setting("adPixels")).toMatchObject({ metaPixelId: "123456789012345", googleTagId: "AW-123456789", googleSignUpLabel: "AbC-D_efG" });
    team.speak("tr");
    expect((await team.save("settings-ads", { metaPixelId: "abc" }, { single: true })).body.errors.metaPixelId).toContain("Meta pixel kimliği");
    team.speak("en");
    await team.act("settings-ads", "reset");
    expect(await setting("adPixels")).toBeUndefined();
  });

  it("adds a business card with its picture and work, changes, orders, hides and deletes it", async () => {
    const photo = await team.picture();
    const made = await team.save("settings-cards", { "name.en": "Jane Doe", "name.ar": "جين دو", "title.en": "Designer", phone: "+90 555 123 45 67" }, { pictures: { photo: { kept: [], added: [photo] } }, rows: { socials: [{ network: "instagram", url: "https://www.instagram.com/jane" }] } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const id = made.body.id as string;
    const card = async () => ((await setting("cards"))!.cards as Record<string, unknown>[]).find((c) => c.id === id)!;
    expect(await card()).toMatchObject({ slug: "jane-doe", published: true, name: { en: "Jane Doe", ar: "جين دو" }, photo: expect.stringMatching(/^\/api\/site-images\/.+\.png$/), socials: [{ network: "instagram", url: "https://www.instagram.com/jane" }] });

    await team.save("settings-cards", { slug: "jane" }, { item: id });
    expect(await card()).toMatchObject({ slug: "jane", oldSlugs: ["jane-doe"], photo: expect.stringContaining("/api/site-images/") });
    expect((await team.item("settings-cards", id)).link).toBe("https://yallapp.test/card/jane");
    await team.save("settings-cards", { oldSlugs: "[]" }, { item: id, pictures: { photo: { kept: [], added: [] } } });
    expect(await card()).toMatchObject({ oldSlugs: [], photo: null });

    const add = async (title: string) => (await team.save("settings-card-work", { "title.en": title, url: "https://example.com/work" }, { parent: id, pictures: { image: { kept: [], added: [await team.picture()] } } })).body.id as string;
    const one = await add("A shop");
    await add("A school");
    const work = async () => ((await card()).portfolio as { title: { en: string }; image: string }[]).map((w) => w.title.en);
    expect(await work()).toEqual(["A shop", "A school"]);
    await team.save("settings-card-work", { "title.en": "A big shop" }, { parent: id, item: one });
    expect(((await card()).portfolio as { image: string }[])[0]!.image).toContain("/api/site-images/");
    expect((await team.call("POST", `content/settings-card-work/items/${one}/move`, { body: { step: "down", parent: id } })).status).toBe(204);
    expect(await work()).toEqual(["A school", "A big shop"]);
    const wrong = await team.save("settings-card-work", { "title.en": "" }, { parent: id, item: one });
    expect(wrong.body.errors).toEqual({ "title.en": "Fill this in." });
    expect((await team.save("settings-card-work", { "title.en": "No picture" }, { parent: id })).body.errors).toEqual({ image: expect.stringContaining("Upload a PNG") });
    // The card's own form leaves its work as it is.
    await team.save("settings-cards", { email: "jane@example.com" }, { item: id });
    expect(await work()).toEqual(["A school", "A big shop"]);
    await team.remove("settings-card-work", one, { parent: id });
    expect(await work()).toEqual(["A school"]);

    team.speak("ar");
    expect((await team.save("settings-cards", { "name.en": "Other", slug: "jane" })).body.errors.slug).toContain("بطاقة أخرى تستخدم هذا العنوان");
    const social = await team.save("settings-cards", {}, { item: id, rows: { socials: [{ network: "facebook", url: "https://example.com" }] } });
    expect(social.body.errors["socials.0.url"]).toBe("استخدم عنوانًا على موقع الشبكة نفسها.");
    team.speak("en");

    expect((await team.act("settings-cards", "hide", { id })).body.item).toMatchObject({ link: null, status: { label: "Hidden" } });
    await team.act("settings-cards", "publish", { id });
    expect((await team.call("POST", `content/settings-cards/items/${id}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await team.list("settings-cards")).items[0].id).toBe(id);
    expect((await team.item("settings-cards", "yallapp")).can_delete).toBe(false);
    await team.save("settings-cards", { "title.en": "Our own words" }, { item: "yallapp" });
    expect((await team.act("settings-cards", "built-in", { id: "yallapp" })).status).toBe(200);
    expect(((await setting("cards"))!.cards as { id: string }[]).map((c) => c.id)).toEqual([id]);
    expect((await team.remove("settings-cards", id)).status).toBe(204);
  });
});

describe("326 settings from the phone: apps and the server", () => {
  it("keeps the store platforms, the new apps' look, the map and Yallapp Courier", async () => {
    expect((await team.act("settings-store-platforms", "salla", { id: "page", values: { clientId: "client-1" } })).body.errors.clientSecret).toBe("Paste the Client Secret.");
    await team.act("settings-store-platforms", "salla", { id: "page", values: { clientId: "client-1", clientSecret: "salla-secret", webhookSecret: "salla-hook" } });
    const first = await setting("sallaApp");
    await team.act("settings-store-platforms", "salla", { id: "page", values: { clientId: "client-2" } });
    expect(await setting("sallaApp")).toEqual({ ...first, clientId: "client-2" });
    expect(JSON.stringify(await team.item("settings-store-platforms"))).not.toMatch(/salla-secret|salla-hook|Encrypted/);
    await team.act("settings-store-platforms", "salla-remove", { id: "page" });
    expect(await setting("sallaApp")).toBeUndefined();
    await team.act("settings-store-platforms", "zid", { id: "page", values: { clientId: "zid-1", clientSecret: "zid-secret" } });
    expect(await setting("zidApp")).toMatchObject({ clientId: "zid-1" });

    expect((await team.list("settings-fonts", { q: "cairo", filter: "arabic" })).items.map((i: { id: string }) => i.id)).toContain("Cairo");
    const look = await team.save("settings-app-defaults", { template: "bold", font: "Cairo", arabic_font: "Cairo", default_language: "ar", languages: '["ar","tr"]', user_can_change_mode: "" }, { single: true });
    expect(look.body.message).toBe("Defaults saved. New apps start with them.");
    expect(await setting("appDefaults")).toMatchObject({ appearance: { template: "bold", font_family: "Cairo", user_can_change_mode: false }, languages: { default: "ar", available: ["ar", "tr"] } });
    await team.act("settings-app-defaults", "reset");
    expect(await setting("appDefaults")).toBeUndefined();

    expect((await team.save("settings-maps", { tilesUrl: "https://tiles.example.com/map.png" }, { single: true })).body.errors.tilesUrl).toBe("Enter an https address with {z}, {x} and {y}.");
    await team.save("settings-maps", { tilesUrl: "https://tiles.example.com/{z}/{x}/{y}.png", searchUrl: "https://search.example.com" }, { single: true });
    expect(await setting("maps")).toMatchObject({ tilesUrl: "https://tiles.example.com/{z}/{x}/{y}.png", attribution: null, routingUrl: null });
    await team.act("settings-maps", "reset");

    expect((await team.save("settings-yallapp-courier", { reviewPhone: "+20 100 123 4567", reviewCode: "12" }, { single: true })).body.errors.reviewCode).toContain("6-digit");
    await team.save("settings-yallapp-courier", { reviewPhone: "+20 100 123 4567", reviewCode: "123456" }, { single: true });
    expect(await setting("courierHub")).toMatchObject({ reviewPhone: "+201001234567", reviewCode: "123456" });
    await team.act("settings-yallapp-courier", "reset");
    expect([await setting("maps"), await setting("courierHub")]).toEqual([undefined, undefined]);
  });

  it("keeps the Firebase projects and checks the server", async () => {
    const made = await team.save("settings-firebase", { projectId: "yallapp-push-01", projectNumber: "123456789012", apiKeyId: "key-uid-0001" });
    expect(made.body).toMatchObject({ id: "yallapp-push-01", message: "yallapp-push-01 is in the pool. Press Check to sign in to it." });
    await team.save("settings-firebase", { status: "closed", maxApps: "20" }, { item: "yallapp-push-01" });
    expect(await team.store.getFirebaseProject("yallapp-push-01")).toMatchObject({ status: "closed", maxApps: 20 });
    expect((await team.save("settings-firebase", { maxApps: "99" }, { item: "yallapp-push-01" })).body.errors.maxApps).toBe("Enter a number from 1 to 30.");
    expect((await team.act("settings-firebase", "parent", { values: { parent: "organizations/123" } })).body.message).toContain("organizations/123");
    expect(await setting("firebasePool")).toEqual({ parent: "organizations/123" });
    // Without Google's names on the server there is nothing to check.
    expect((await team.act("settings-firebase", "check")).status).toBe(404);

    vi.stubEnv("GOOGLE_WIF_PROVIDER", "projects/123456789012/locations/global/workloadIdentityPools/yallapp-platform/providers/platform");
    vi.stubEnv("GOOGLE_PUSH_SERVICE_ACCOUNT", "push-sender@example-push.iam.gserviceaccount.com");
    vi.stubEnv("GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT", "firebase-apps@example-push.iam.gserviceaccount.com");
    answers = [["googleapis.com", json({ error: "unauthorized_client", error_description: "The pool isn't there." }, 403)]];
    const check = await team.act("settings-firebase", "check");
    expect(check.status, JSON.stringify(check.body)).toBe(200);
    expect(check.body.message).toBe("Some of it needs a look:");
    expect(check.body.shows[0].lines.map((l: { title: string }) => l.title)).toEqual(expect.arrayContaining(["Push sender", "Apps account"]));

    const now = new Date();
    await team.store.saveFirebaseProject({ projectId: "yallapp-push-02", projectNumber: "", apiKeyId: "", maxApps: 28, status: "creating", createdBy: "platform", creation: { step: "create", operation: null, attempts: 1, problem: "Quota exceeded.", failedAt: now.toISOString(), nextTryAt: now.toISOString() }, checkedAt: null, checkProblem: null, createdAt: now, updatedAt: now });
    const page = await team.item("settings-firebase", "yallapp-push-02");
    expect(page).toMatchObject({ can_edit: false, status: { label: "Being made" } });
    expect(textsOf(page.sections).join(" ")).toContain("Google said: Quota exceeded.");
    expect((await team.act("settings-firebase", "retry", { id: "yallapp-push-02" })).status).toBe(200);
    const next = await team.act("settings-firebase", "next");
    expect(next.status).toBe(409);
    expect(next.body.message).toContain("yallapp-push-02");

    expect(textsOf(await team.item("settings-server"))).toContain("Media library");
    const media = await team.act("settings-server", "media", { id: "page" });
    expect(media.body.message).toBeTruthy();
  });

  it("lists every setting with what is set now, each opening its page", async () => {
    const page = await team.item("settings");
    const groups = page.sections.filter((s: { lines: unknown[] }) => s.lines.length).slice(0, 4);
    const lines = groups.flatMap((s: { lines: { title: string; to?: { collection: string }; status: { label: string } }[] }) => s.lines);
    expect(lines).toHaveLength(15);
    expect(lines.filter((l: { to?: unknown }) => !l.to)).toEqual([]);
    expect(lines.find((l: { title: string }) => l.title === "Maps")).toMatchObject({ status: { label: "Check" }, detail: expect.stringContaining("No map:") });
    team.speak("ar");
    for (const s of (await team.item("settings")).sections) for (const l of s.lines) expect(l.detail, l.title).not.toMatch(/Now:|[a-z]{3,} [a-z]{3,} [a-z]{3,}/);
  });

  it("is read by every role, and changed by who may", async () => {
    team = await teamWith("viewer");
    const menu = (await team.menu()).items.filter((i) => i.group === "settings");
    expect(menu.map((i) => i.id)).toEqual(expect.arrayContaining(PAGES.filter((p) => !["settings-payment-accounts", "settings-card-work", "settings-fonts"].includes(p))));
    expect((await team.item("settings-contact")).sections.flatMap((s: { actions?: unknown[] }) => s.actions ?? [])).toEqual([]);
    expect((await team.form("settings-email")).can_save).toBe(false);
    expect((await team.save("settings-email", { host: "mail.example.com" }, { single: true })).status).toBe(403);
    expect((await team.act("settings-payment-accounts", "kashier", { id: "kashier", values: {} })).status).toBe(403);
    team = await teamWith("support");
    expect((await team.act("settings-cards", "hide", { id: "yallapp" })).status).toBe(403);
  });

  it("opens in three languages", async () => {
    const store = team.store;
    await team.save("settings-firebase", { projectId: "yallapp-push-01", projectNumber: "123456789012", apiKeyId: "key-uid-0001" });
    await team.save("settings-cards", { "name.en": "Jane Doe", "title.en": "Designer" });
    await team.act("settings-store-platforms", "salla", { id: "page", values: { clientId: "client-1", clientSecret: "salla-secret" } });
    await store.setPlatformSetting("paypal", { clientId: "client-id-123456", secretEncrypted: encryptSetting("paypal", "s", KEY), sandbox: true, webhookId: null }, "boss@yallapp.test", new Date());
    await store.setPlatformSetting("exchangeRates", { rates: { EGP: 48, USD: 1 }, date: "2026-12-31", fetchedAt: "2026-12-31T03:00:00Z", source: "ExchangeRate-API", failedAt: "2027-01-01T03:00:00Z", failure: "The rates' source can't be reached." }, "daily job", new Date());
    const networks = /^(Instagram|Facebook|LinkedIn|TikTok|YouTube|Behance|Dribbble|GitHub)$/;
    await walk(team, PAGES, {
      names: [networks, /^Yallapp Courier$/, /^WhatsApp$/, /^WABEK$/, /^Client (ID|Secret)$/, /^Webhook Secret$/, /^(English|Türkçe)$/, /^Payment API/, /^(Stripe|PayPal|iyzico|Kashier|Fawaterk)$/, /^1 USD =$/, /^https:\/\/$/, /^Yallapp Studio$/, / · VED$/, ...LANGUAGE_CODES.map(languageName)],
      parent: { "settings-card-work": "yallapp" },
      items: { "settings-cards": ["yallapp"], "settings-payment-accounts": ["stripe", "paypal", "iyzico", "kashier", "fawaterk"], "settings-fonts": [] },
    });
  });
});
