import { phoneWith, PASSWORD, textsOf, world, type Phone } from "./owner-content-kit";
import { buttonOf, handed, lineOf, pngOf, readyShop, saysOf, type Handed } from "./owner-content-your-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword } from "@/lib/auth/password";
import { clearPlatformSettingsCache, encryptSetting } from "@/lib/settings/platform";
import { shopifyToken } from "@/lib/hosted/connectors";
import { platformValues } from "@/lib/hosted/connectors/platforms";
import { days, KEY, NOW } from "./helpers";

/** 326 App setup on the phone: where the content comes from (each kind of it), and the app's name, icon, logo, colours and design. */

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let phone: Phone;
let hand: Handed;
const shop = async (more: Parameters<typeof readyShop>[0] = {}, language: "en" | "ar" | "tr" = "en") => void ({ phone, hand } = await readyShop(more, language));
const app = async () => (await world.store.getAppById(phone.app.id))!;
const field = (form: Json, name: string) => form.fields.find((f: Json) => f.name === name);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

beforeEach(async () => {
  vi.stubEnv("APP_URL", "https://yallapp.test");
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("hex"));
  vi.stubEnv("SESSION_SECRET", "test-session-secret-0123456789abcdef0123456789");
  clearPlatformSettingsCache();
  await shop();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("326 Where the app's content comes from", () => {
  it("shows the setup's steps, and every choice with what it needs", async () => {
    const form = await hand.form("app-source");
    expect(lineOf(form, "Website")).toMatchObject({ status: { tone: "good" }, to: { collection: "app-source" } });
    expect(form.head[0].lines.map((l: Json) => l.to.collection)).toEqual(["app-source", "app-identity", "store-listing", "store-accounts"]);
    const choices = field(form, "choice").options.map((o: Json) => o.value);
    expect(choices).toEqual(expect.arrayContaining(["wordpress", "shopify", "platform:ikas", "platform:wix", "catalog", "custom_api", "setup_requested"]));
    expect(form.values.choice).toBe("catalog");
    for (const [name, choice] of [["storefrontToken", "shopify"], ["apiBaseUrl", "custom_api"], ["p_ikas_clientSecret", "platform:ikas"], ["setupNote", "setup_requested"]]) expect(field(form, name!).when, name).toEqual({ field: "choice", is: [choice] });
    expect(field(form, "siteUrl").when.is).toEqual(["wordpress", "shopify", "custom_api"]);
  });

  it("saves a WordPress site, shows its plugin, and releases its license", async () => {
    const wrong = await hand.settle("app-source", { choice: "wordpress", siteUrl: "http://" });
    expect([wrong.status, Object.keys(wrong.body.errors)]).toEqual([400, ["siteUrl"]]);
    expect((await hand.settle("app-source", { choice: "wordpress", siteUrl: "https://atlas.test" })).status).toBe(200);
    expect(await app()).toMatchObject({ backend: "wordpress", siteUrl: "https://atlas.test", connector: null });
    expect(buttonOf(await hand.form("app-source"), "release")).toBeUndefined();
    const license = await world.store.getLicenseForApp(phone.client.id, phone.app.id);
    await world.store.claimActivation({ licenseId: license!.id, siteUrl: "atlas.test", siteUrlRaw: "https://atlas.test", pluginVersion: "3.2.1", wpVersion: "6.8", lms: null, store: "woocommerce", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    const form = await hand.form("app-source");
    expect(saysOf(form)).toContain("3.2.1");
    expect(buttonOf(form, "release").confirm).toBeTruthy();
    expect((await hand.press("app-source", "release")).status).toBe(200);
    expect(await world.store.getActivation(license!.id)).toBeNull();
  });

  it("connects a Shopify store with its tokens, which never come back to the phone", async () => {
    const asked: Record<string, string>[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      asked.push(Object.fromEntries(new Headers(init.headers)));
      return new Headers(init.headers).get("x-shopify-storefront-access-token") === "good-token" ? json({ data: { shop: { name: "Atlas", moneyFormat: "", primaryDomain: { url: "https://atlas.test" } }, products: { nodes: [] } } }) : json({ errors: "no" }, 401);
    });
    const values = { choice: "shopify", siteUrl: "https://atlas.test", shopDomain: "atlas.myshopify.com" };
    const wrong = await hand.settle("app-source", { ...values, storefrontToken: "bad-token" });
    expect([wrong.status, Object.keys(wrong.body.errors)]).toEqual([400, ["storefrontToken"]]);
    expect((await hand.settle("app-source", { ...values, storefrontToken: "good-token" })).status).toBe(200);
    const saved = await app();
    expect(saved.connector).toMatchObject({ kind: "shopify", shopDomain: "atlas.myshopify.com" });
    expect(shopifyToken(saved, KEY)).toBe("good-token");
    const form = await hand.form("app-source");
    expect(form.values.choice).toBe("shopify");
    expect(textsOf(form).join(" ")).not.toContain("good-token");
    expect(field(form, "storefrontToken")).toMatchObject({ required: false, hint: expect.stringContaining("Saved") });
    // Left empty, the saved one stays.
    expect((await hand.settle("app-source", { siteUrl: "https://www.atlas.test" })).status).toBe(200);
    expect(shopifyToken(await app(), KEY)).toBe("good-token");
    expect(asked.length).toBeGreaterThan(1);
  });

  it("connects a platform with its own fields, its errors beside them", async () => {
    vi.stubGlobal("fetch", async (url: string) => (String(url).includes("/oauth/token") ? json({ access_token: "t", expires_in: 3600 }) : json({ data: { getMerchant: { merchantName: "Atlas", storeName: "atlas" }, listProduct: { data: [] }, listOrder: { data: [] }, listCustomer: { data: [] } } })));
    const wrong = await hand.settle("app-source", { choice: "platform:ikas", p_ikas_store: "atlas" });
    expect([wrong.status, Object.keys(wrong.body.errors).sort()]).toEqual([400, ["p_ikas_clientId", "p_ikas_clientSecret"]]);
    const done = await hand.settle("app-source", { choice: "platform:ikas", p_ikas_store: "atlas", p_ikas_clientId: "id-1", p_ikas_clientSecret: "hush-hush" });
    expect(done.status, JSON.stringify(done.body)).toBe(200);
    const saved = await app();
    expect(saved.connector).toMatchObject({ kind: "platform", platform: "ikas" });
    expect(platformValues(saved, KEY)).toMatchObject({ store: "atlas", clientId: "id-1", clientSecret: "hush-hush" });
    const form = await hand.form("app-source");
    expect(form.values).toMatchObject({ choice: "platform:ikas", p_ikas_store: "atlas", p_ikas_clientId: "id-1" });
    expect(textsOf(form).join(" ")).not.toContain("hush-hush");
  });

  it("saves and checks the owner's own API", async () => {
    vi.stubGlobal("fetch", async () => new Response("no", { status: 500 }));
    const values = { choice: "custom_api", siteUrl: "https://atlas.test", apiBaseUrl: "https://10.0.0.1/v1" };
    const checked = await hand.press("app-source", "check-api", { values: { ...(await hand.form("app-source")).values, ...values } });
    expect(checked.status, JSON.stringify(checked.body)).toBe(200);
    expect(checked.body.shows?.[0].lines.length).toBeGreaterThan(0);
    const bad = await hand.press("app-source", "check-api", { values: { ...values, apiBaseUrl: "" } });
    expect([bad.status, Object.keys(bad.body.errors ?? {})]).toEqual([400, ["apiBaseUrl"]]);
    const saved = await hand.settle("app-source", values);
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect(saved.body.message).toContain("•");
    expect(await app()).toMatchObject({ backend: "custom_api", apiBaseUrl: "https://10.0.0.1/v1" });
  });

  it("asks our team to set up a site, with what the owner wrote", async () => {
    const done = await hand.settle("app-source", { choice: "setup_requested", currentUrl: "https://old.atlas.test", setupNote: "Two languages please" });
    expect(done.status, JSON.stringify(done.body)).toBe(200);
    expect(await app()).toMatchObject({ backend: "setup_requested", siteUrl: "https://old.atlas.test", setupNote: "Two languages please" });
    const wrong = await hand.settle("app-source", { currentUrl: "http://" });
    expect([wrong.status, Object.keys(wrong.body.errors ?? {})]).toEqual([400, ["currentUrl"]]);
  });

  it("starts connecting a Salla store on Salla's own page, and disconnects it", async () => {
    expect(buttonOf(await hand.form("app-source"), "connect-salla")).toBeUndefined();
    await world.store.setPlatformSetting("sallaApp", { clientId: "salla-client", clientSecretEncrypted: encryptSetting("sallaApp", "salla-secret", KEY), webhookSecretEncrypted: null }, "team@yallapp.test", NOW);
    clearPlatformSettingsCache();
    const form = await hand.form("app-source");
    expect(buttonOf(form, "connect-salla")).toMatchObject({ with_form: true });
    const started = await hand.press("app-source", "connect-salla", { values: form.values });
    expect(started.status, JSON.stringify(started.body)).toBe(200);
    const link = started.body.shows[0].facts[0];
    expect(link).toMatchObject({ kind: "link", value: expect.stringMatching(/^https:\/\/accounts\.salla\.sa\/.*client_id=salla-client/) });
    expect(textsOf(started.body).join(" ")).not.toContain("salla-secret");
    await world.store.updateApp(phone.app.id, { connector: { kind: "platform", platform: "salla", settings: {}, secretsEncrypted: "" } as never }, NOW);
    expect(buttonOf(await hand.form("app-source"), "disconnect-salla").confirm).toContain("Salla");
    const gone = await hand.press("app-source", "disconnect-salla");
    expect(gone.status, JSON.stringify(gone.body)).toBe(200);
    expect((await app()).connector).not.toMatchObject({ platform: "salla" });
  });

  it("warns before people who sign in by email only are left out", async () => {
    await world.store.createHostedUser({ appId: phone.app.id, phone: null, name: "Sara", email: "sara@people.test", city: null, now: NOW });
    const form = await hand.form("app-source");
    expect(field(form, "confirmEmailOff").when.is).toContain("shopify");
    const refused = await hand.settle("app-source", { choice: "shopify", siteUrl: "https://atlas.test", shopDomain: "atlas.myshopify.com", storefrontToken: "x" });
    expect(Object.keys(refused.body.errors)).toEqual(["confirmEmailOff"]);
  });

  it("moves a school's staff to an app of their own", async () => {
    phone = await phoneWith({ appName: "Hilal School", shortName: "Hilal", appType: "school", section: "studio" });
    hand = handed(phone);
    const form = await hand.form("app-source");
    const button = buttonOf(form, "staff-app");
    expect(button.fields[0].options.map((o: Json) => o.value)).toEqual(["bundle", "same"]);
    const to = button.values.staffApp === "same" ? "bundle" : "same";
    const moved = await hand.press("app-source", "staff-app", { values: { staffApp: to } });
    expect(moved.status, JSON.stringify(moved.body)).toBe(200);
    expect(buttonOf(await hand.form("app-source"), "staff-app").values.staffApp).toBe(to);
  });

  it("changes what a regular app is made for, as the App type step does", async () => {
    const button = buttonOf(await hand.form("app-source"), "app-type");
    expect(button.values.kind).toBe("store");
    expect(button.fields[0].options.map((o: Json) => o.value)).not.toContain("school");
    const moved = await hand.press("app-source", "app-type", { values: { kind: "events" } });
    expect(moved.status, JSON.stringify(moved.body)).toBe(200);
    expect(await app()).toMatchObject({ appType: "events", websiteDoneAt: null });
    expect((await hand.form("app-source")).fields[0].options.map((o: Json) => o.value)).not.toContain("shopify");
    await shop({ section: "studio" });
    expect(buttonOf(await hand.form("app-source"), "app-type")).toBeUndefined();
  });

  it("is only shown, not changed, by someone of the team", async () => {
    const { id: userId } = await world.store.createUser({ email: "mona@shop.test", name: "Mona", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await world.store.saveTeamMember({ clientId: phone.client.id, userId, role: "manager", areas: [], appIds: null, addedBy: "leyla@shop.test", createdAt: NOW, updatedAt: NOW });
    const token = (await phone.call("POST", "auth/sign-in", { body: { email: "mona@shop.test", password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.1.0" } } })).body.access_token;
    const form = (await phone.call("GET", `${hand.at}/app-source/form`, { token })).body;
    expect(form.fields.map((f: Json) => f.type)).toEqual(["info"]);
    expect(buttonOf(form, "check-api")).toBeUndefined();
    const sent = await phone.call("PUT", `${hand.at}/app-source`, { token, body: { values: { choice: "wordpress", siteUrl: "https://other.test" } } });
    expect(sent.status).toBe(403);
    expect((await app()).backend).toBe("hosted");
    // The name and the look are theirs to change.
    expect((await phone.call("GET", `${hand.at}/app-identity/form`, { token })).body.fields.length).toBeGreaterThan(5);
  });
});

describe("326 The app's name, icon, logo, colours and design", () => {
  it("saves every field, uploads the icon and the logo, and says what is wrong beside it", async () => {
    const before = await app();
    const form = await hand.form("app-identity");
    expect(form.values).toMatchObject({ appName: "Atlas Shop", shortName: "Atlas", primaryColor: before.primaryColor, template: before.template, font: before.font });
    const small = await hand.settle("app-identity", { icon: await hand.send("icon.png", pngOf(512, 512)) });
    expect(small.body.errors.icon).toContain("512");
    const clear = await hand.settle("app-identity", { icon: await hand.send("icon.png", pngOf(1024, 1024, 6)) });
    expect(clear.body.errors.icon).toContain("transparency");
    const done = await hand.settle("app-identity", { appName: "Atlas Maps", shortName: "Maps", primaryColor: "#123456", splashColor: "#FEFEFE", template: "bold", font: "Cairo", icon: await hand.send("icon.png", pngOf(1024, 1024)), logo: await hand.send("logo.svg", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')) });
    expect(done.status, JSON.stringify(done.body)).toBe(200);
    const saved = await app();
    expect(saved).toMatchObject({ appName: "Atlas Maps", shortName: "Maps", primaryColor: "#123456", splashColor: "#FEFEFE", template: "bold", font: "Cairo" });
    expect(saved.iconAssetId).not.toBe(before.iconAssetId);
    expect((await world.store.getAsset(saved.logoAssetId!))!.contentType).toBe("image/svg+xml");
    const wrong = await hand.settle("app-identity", { appName: "", primaryColor: "red" });
    expect(Object.keys(wrong.body.errors).sort()).toEqual(["appName", "primaryColor"]);
  });

  it("takes a ready-made design: all of it, or its look only", async () => {
    const form = await hand.form("app-identity");
    const designs = field(form, "design").options.map((o: Json) => o.value).filter(Boolean);
    expect(designs.length).toBeGreaterThan(1);
    const [first, second] = designs as [string, string];
    const taken = await hand.settle("app-identity", { design: first });
    expect(taken.status, JSON.stringify(taken.body)).toBe(200);
    expect((await app()).design).toBe(first);
    const pages = (await world.store.getAppLayout(phone.app.id))!.draft.pages.map((p) => p.slug);
    // Its own pages would be replaced: it asks.
    expect(field(await hand.form("app-identity"), "designMode").when.is).toContain(second);
    const undecided = await hand.settle("app-identity", { design: second });
    expect(Object.keys(undecided.body.errors)).toEqual(["designMode"]);
    expect((await hand.settle("app-identity", { design: second, designMode: "look" })).status).toBe(200);
    expect((await world.store.getAppLayout(phone.app.id))!.draft.pages.map((p) => p.slug)).toEqual(pages);
  });

  it("is said whole in Arabic and Turkish, for a WordPress site and a Studio project too", async () => {
    for (const language of ["ar", "tr"] as const) {
      for (const more of [{}, { backend: "wordpress", connector: null, siteUrl: "https://atlas.test" }, { appType: "school", section: "studio" }, { appType: "lms", backend: "setup_requested", setupRequestedAt: days(-1), connector: null }] as never[]) {
        await shop(more, language);
        for (const id of ["app-source", "app-identity"]) {
          const body = await hand.form(id);
          expect(textsOf(body).filter((x) => /^(setup|studio|phoneLook|common|builds|pages|phoneShop|license|team)\.[\w.]+$/.test(x)), `${id} ${language}`).toEqual([]);
          if (language === "ar") for (const f of body.fields) expect(f.label, `${id}.${f.name}`).toMatch(/[\u0600-\u06ff]/);
          if (language === "ar") expect(body.head.flatMap((x: Json) => [x.title, x.text, ...(x.lines ?? []).flatMap((l: Json) => [l.title, l.detail]), ...(x.facts ?? []).map((l: Json) => l.label)]).join("\n").split("\n").filter((x: string) => !/[\u0600-\u06ff]/.test(x) && /[a-z]{3}/.test(x) && !/atlas/i.test(x)), id).toEqual([]);
        }
      }
    }
  });
});
