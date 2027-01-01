import { PASSWORD, phoneWith, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { knowsContentIcon } from "./content-icons";
import { handOf, openAll, type Hand } from "./owner-content-people-kit";
import { factOf, sectionOf } from "./owner-content-stay-checks";
import { YOUR_PEOPLE } from "@/lib/owner/content/collections/your-people";
import { hashPassword } from "@/lib/auth/password";
import { ensureAuthKey } from "@/lib/hosted/app-auth";
import { DEFAULT_HOSTED_SETTINGS, type App } from "@/lib/data/types";
import { days, KEY, NOW } from "./helpers";

/** 326 App sign-in in Yallapp Business (Dashboard › App sign-in): every choice, the codes' WhatsApp number and email server, and an own API's tokens. */

vi.stubEnv("APP_URL", "https://yallapp.test");
const sent: { url: string; body: string }[] = [];
let answer: (url: string) => Response = () => Response.json({ success: true });
vi.stubGlobal("fetch", async (url: string | URL, init?: RequestInit) => {
  sent.push({ url: String(url), body: String(init?.body ?? "") });
  return answer(String(url));
});
const mailed: string[] = [];
let mailFails: string | null = null;
vi.mock("@/lib/email/app-mail", async (real) => ({
  ...(await real<object>()),
  sendThroughServer: async (target: { host: string }, message: { to: string }) => {
    if (mailFails) throw new Error(mailFails);
    mailed.push(`${message.to} by ${target.host}`);
  },
}));

const SHOP = { appType: "store", connector: { kind: "catalog" }, appName: "Nour" } as const;
let phone: Phone;
let hand: Hand;
const start = async (app: Partial<App> & Pick<App, "appType">) => {
  phone = await phoneWith(app);
  hand = handOf(phone);
};
beforeEach(async () => {
  sent.length = 0;
  mailed.length = 0;
  mailFails = null;
  answer = () => Response.json({ success: true });
  await start(SHOP);
});
const settings = async () => (await hand.app()).hostedSettings!;

describe("326 what the app's people have, on the phone", () => {
  it("has icons the phone knows, and is only in the menu of an app from now on", async () => {
    for (const x of YOUR_PEOPLE) expect(knowsContentIcon(x.icon), `${x.id}: ${x.icon}`).toBe(true);
    expect(YOUR_PEOPLE.every((x) => x.modern)).toBe(true);
    expect(await hand.ids()).toEqual(expect.arrayContaining(["app-sign-in", "push-setup", "auto-notifications", "sent-notifications", "site-campaigns", "chat-settings", "app-analytics"]));
    const old = (await phone.call("GET", `apps/${phone.app.id}/content`)).body.items.map((i: { id: string }) => i.id);
    for (const x of YOUR_PEOPLE) expect(old).not.toContain(x.id);
  });
});

describe("326 App sign-in", () => {
  it("shows each part with its state, and saves how people sign in", async () => {
    const page = await hand.page("app-sign-in");
    expect(page.children.map((c: { label: string; detail?: string; to: { collection: string; as: string } }) => [c.label, c.detail, c.to.collection, c.to.as])).toEqual([
      ["How people sign in", "Phone", "sign-in-methods", "single"],
      ["Sign-in rules", "Sign-ups open", "sign-in-rules", "single"],
      ["WhatsApp number for codes", "Yallapp's number", "sign-in-whatsapp", "single"],
      ["Your app's email", "Yallapp's address", "sign-in-mail", "single"],
    ]);
    expect(await hand.settle("sign-in-methods", { methods: "both" })).toMatchObject({ status: 200, body: { message: "Saved. The app shows it the next time it opens; no new build is needed." } });
    expect((await settings()).signInMethods).toEqual(["phone", "email"]);
    expect((await hand.settle("sign-in-methods", { methods: "fax" })).body).toMatchObject({ errors: { methods: "Choose how people sign in." } });
    expect((await hand.page("app-sign-in")).children[0].detail).toBe("Phone or email");
  });

  it("saves the rules, and says what is wrong beside its field", async () => {
    const saved = await hand.settle("sign-in-rules", { signupAllowed: "", askEmail: "on", defaultCountryCode: "20", deviceLimit: "3", supportWhatsapp: "+905446731942", termsUrl: "https://shop.test/terms", reviewPhone: "+201000000000", reviewCode: "123456" });
    expect(saved).toMatchObject({ status: 200, body: { message: "Saved. The app uses these rules now; no new build is needed." } });
    expect(await settings()).toMatchObject({ signupAllowed: false, signupFields: ["email"], defaultCountryCode: "+20", countryCodeChosen: true, deviceLimit: 3, termsUrl: "https://shop.test/terms", reviewPhone: "+201000000000", reviewCode: "123456" });
    expect((await hand.settle("sign-in-rules", { deviceLimit: "44", termsUrl: "nope" })).body.errors).toEqual({ deviceLimit: "Enter 0 to 10 (0 for no limit).", termsUrl: "Enter an https address, or leave it empty." });
    expect((await hand.form("sign-in-rules")).values).toMatchObject({ signupAllowed: "", askEmail: "on", askCity: "", defaultCountryCode: "20" });
  });

  it("sends the codes from the owner's own WhatsApp number, tests it, and goes back", async () => {
    expect((await hand.form("sign-in-whatsapp")).tools).toBeUndefined();
    expect((await hand.settle("sign-in-whatsapp", { apiKey: "" })).status).toBe(400);
    expect(await hand.settle("sign-in-whatsapp", { apiKey: "wabek-secret-key-9876", instanceId: "12" })).toMatchObject({ status: 200, body: { message: "Saved. Send a test code to check it." } });
    expect((await settings()).whatsappSender).toMatchObject({ keyLast4: "9876", instanceId: "12" });
    const form = await hand.form("sign-in-whatsapp");
    expect(JSON.stringify(form)).not.toContain("wabek-secret-key");
    expect(form.head[0].text).toContain("API key ending 9876, instance 12");
    expect(form.tools.map((t: { id: string }) => t.id)).toEqual(["test", "remove"]);
    expect((await hand.press("sign-in-whatsapp", "test", { values: { phone: "12" } })).body.errors).toEqual({ phone: "Enter a phone number with its country code, like +90 532 123 45 67." });
    expect(await hand.press("sign-in-whatsapp", "test", { values: { phone: "+905321234567" } })).toMatchObject({ status: 200, body: { message: "A test code was sent to +905321234567 from your WhatsApp number. If it arrived, your app's codes go out from it." } });
    expect(sent).toHaveLength(1);
    await world.store.updateApp(phone.app.id, { hostedSettings: { ...(await settings()), whatsappFailedAt: NOW.toISOString() } }, NOW);
    expect(sectionOf(await hand.page("app-sign-in"), "WhatsApp number for codes")).toMatchObject({ tone: "warn" });
    expect((await hand.press("sign-in-whatsapp", "remove")).status).toBe(200);
    expect((await settings()).whatsappSender).toBeNull();
  });

  it("sends the emails from the owner's own server, filled in for each service", async () => {
    const form = await hand.form("sign-in-mail");
    expect(form.values).toMatchObject({ service: "yallapp", host_google: "smtp.gmail.com", port_microsoft: "587", host_custom: "" });
    const wrong = await hand.settle("sign-in-mail", { service: "custom", host_custom: "localhost", port_custom: "99", security_custom: "ssl", username: "shop", password: "pw", fromName: "Nour", fromAddress: "x" });
    expect(Object.keys(wrong.body.errors).sort()).toEqual(["fromAddress", "host_custom", "port_custom"]);
    const saved = await hand.settle("sign-in-mail", { service: "google", username: "hello@shop.test", password: "app-password", fromName: "Nour", fromAddress: "hello@shop.test", replyTo: "" });
    expect(saved).toMatchObject({ status: 200, body: { message: "Saved. Send a test email to check that your server sends it." } });
    expect((await settings()).mailServer).toMatchObject({ preset: "google", host: "smtp.gmail.com", port: 465, security: "ssl", username: "hello@shop.test", fromName: "Nour" });
    const again = await hand.form("sign-in-mail");
    expect(again.values).toMatchObject({ service: "google", password: "" });
    expect(JSON.stringify(again)).not.toContain("app-password");
    expect(again.head[0].text).toContain("Nour <hello@shop.test>, through your email server (smtp.gmail.com)");
    expect((await hand.press("sign-in-mail", "test", { values: { to: "nobody" } })).body.errors).toEqual({ to: "Enter the email address to send the test to." });
    expect((await hand.press("sign-in-mail", "test", { values: { to: "leyla@shop.test" } })).body.message).toContain("A test email was sent to leyla@shop.test from hello@shop.test.");
    expect(mailed).toEqual(["leyla@shop.test by smtp.gmail.com"]);
    mailFails = "The email server didn't accept the email.";
    expect(await hand.press("sign-in-mail", "test", { values: { to: "leyla@shop.test" } })).toMatchObject({ status: 409, body: { message: "The test email wasn't sent. The email server didn't accept the email." } });
    // Its last failure is said on the page, with why.
    await world.store.updateApp(phone.app.id, { hostedSettings: { ...(await settings()), mailFailedAt: NOW.toISOString(), mailFailedReason: "The email server didn't accept the email." } }, NOW);
    expect(sectionOf(await hand.page("app-sign-in"), "Your app's email")).toMatchObject({ tone: "warn", text: expect.stringContaining("The email server didn't accept the email.") });
    // Back to ours.
    expect((await hand.settle("sign-in-mail", { service: "yallapp" })).body.message).toBe("Saved. Yallapp sends your app's emails, from Yallapp's address with your app's name.");
    expect((await settings()).mailServer).toBeNull();
    expect((await hand.form("sign-in-mail")).tools).toBeUndefined();
  });

  it("offers a Studio app codes and passwords, each channel one of them", async () => {
    await start({ ...SHOP, section: "studio" });
    expect((await hand.page("app-sign-in")).children[0]).toMatchObject({ detail: "1 way", to: { collection: "sign-in-ways" } });
    expect((await hand.settle("sign-in-ways", { code_phone: "on", password_phone: "on" })).body.errors.code_phone).toContain("not both");
    expect((await hand.settle("sign-in-ways", { code_phone: "", code_email: "", password_email: "", password_phone: "", password_username: "" })).body.errors).toEqual({ code_phone: "Choose at least one way to sign in." });
    expect((await hand.settle("sign-in-ways", { code_phone: "", password_email: "on", password_username: "on", recovery: "phone" })).status).toBe(200);
    expect((await settings()).passwordSignIn).toMatchObject({ by: ["email", "username"], recovery: "phone" });
    expect((await hand.form("sign-in-ways")).values).toMatchObject({ password_email: "on", password_username: "on", recovery: "phone" });
    await openAll(phone, ["app-sign-in", "sign-in-ways"]);
  });

  it("shows a WordPress app its two kinds of email sign-in and no rules", async () => {
    await start({ appType: "lms", backend: "wordpress", siteUrl: "https://academy.test" });
    const page = await hand.page("app-sign-in");
    expect(page.children.map((c: { to: { collection: string } }) => c.to.collection)).toEqual(["sign-in-methods", "sign-in-whatsapp", "sign-in-mail"]);
    expect((await hand.settle("sign-in-methods", { methods: "email", emailSignIn: "code" })).body.message).toContain("Your website gets it within a minute");
    expect(await settings()).toMatchObject({ signInMethods: ["email"], emailSignIn: "code" });
    expect((await phone.call("GET", `apps/${phone.app.id}/content/sign-in-rules/form`)).status).toBe(404);
    await openAll(phone, ["app-sign-in", "sign-in-methods", "sign-in-whatsapp", "sign-in-mail"], { names: /^(WABEK|SMTP)/ });
  });

  it("gives an own API's developer the keys, a test token, a new key and the notices", async () => {
    await start({ appType: "lms", backend: "custom_api", apiBaseUrl: "https://api.academy.test/v1", hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, apiSignIn: { checkedAt: NOW.toISOString(), baseUrl: "https://api.academy.test/v1", methods: ["phone", "email"], emailSignIn: "password", previewSignIn: true } } });
    const own = await hand.page("app-sign-in");
    expect(sectionOf(own, "What your API offers")!.lines.map((l) => l.title)).toEqual(["Phone number, with a code your API sends", "Email address and password", "The app preview can sign in with your store review number"]);
    answer = () => new Response("nope", { status: 500 });
    const checked = await hand.press("app-sign-in", "check_api", { item: "page" });
    expect(checked.status).toBe(200);
    expect(checked.body.shows[0].lines[0]).toMatchObject({ status: { tone: expect.any(String) } });
    await openAll(phone, ["app-sign-in", "sign-in-provider"], { names: /API/ });

    expect((await hand.settle("sign-in-provider", { signInBy: "yallapp" })).body.message).toContain("Saved. Yallapp signs people in to your app from its next build.");
    expect((await world.store.listAppAuthKeys(phone.app.id))).toHaveLength(1);
    const developer = await hand.page("sign-in-developer");
    expect(factOf(developer, "Audience (aud)")).toBe(phone.app.id);
    expect((await hand.press("sign-in-developer", "token", { item: "page" })).body.message).toContain("Add a store review number");
    await hand.settle("sign-in-rules", { reviewPhone: "+201000000000", reviewCode: "123456" });
    const token = await hand.press("sign-in-developer", "token", { item: "page" });
    expect(token.body.shows[0].facts[0]).toMatchObject({ label: "Test token", kind: "code", value: expect.stringMatching(/^ey/) });
    expect(token.body.shows[0].text).toContain("curl -H");
    expect((await hand.press("sign-in-developer", "key", { item: "page" })).body.message).toContain("Replaced. New tokens are signed with the new key");

    await ensureAuthKey(world.store, phone.app.id, KEY, NOW);
    await world.store.createApiWebhook({ id: "11111111-1111-4111-8111-111111111111", appId: phone.app.id, event: "account.deleted", subject: "77", status: "failed", attempts: 9, nextAttemptAt: null, lastAttemptAt: NOW, lastStatus: 500, lastError: "Your API answered HTTP 500.", createdAt: days(-1), deliveredAt: null, data: null });
    const [notice] = (await hand.get("account-deletions")).items;
    expect(notice).toMatchObject({ title: "User 77", waiting: true, status: { tone: "bad" } });
    const again = await hand.press("account-deletions", "again", { item: notice.id });
    expect([200, 409]).toContain(again.status);
    await openAll(phone, ["app-sign-in", "sign-in-provider", "sign-in-rules", "sign-in-developer", "account-deletions"], { names: /(API|JWKS|iss|aud)/ });
  });

  it("keeps it from someone of the team without the settings, and opens all of it in three languages", async () => {
    const { id: userId } = await world.store.createUser({ email: "mona@shop.test", name: "Mona", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await world.store.saveTeamMember({ clientId: phone.client.id, userId, role: "staff", areas: ["notifications"], appIds: null, addedBy: "leyla@shop.test", createdAt: NOW, updatedAt: NOW });
    const token = (await phone.call("POST", "auth/sign-in", { body: { email: "mona@shop.test", password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.1.0" } } })).body.access_token;
    const at = `apps/${phone.app.id}/content`;
    const ids = (await phone.call("GET", at, { query: { v: "2" }, token })).body.items.map((i: { id: string }) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["push-setup", "auto-notifications", "site-campaigns"]));
    for (const id of ["app-sign-in", "chat-settings", "app-analytics", "store-billing"]) expect(ids).not.toContain(id);
    expect((await phone.call("GET", `${at}/app-sign-in/items/page`, { token })).status).toBe(403);
    // They see how push stands, without the keys' buttons.
    const push = (await phone.call("GET", `${at}/push-setup/items/page`, { token })).body;
    expect(push.sections.flatMap((s: { actions?: unknown[] }) => s.actions ?? [])).toEqual([]);

    await openAll(phone, ["app-sign-in", "sign-in-methods", "sign-in-rules", "sign-in-whatsapp", "sign-in-mail"], { names: /(WABEK|SMTP|Gmail)/ });
  });
});
