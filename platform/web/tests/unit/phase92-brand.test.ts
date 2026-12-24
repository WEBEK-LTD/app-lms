import { readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDashT } from "@/i18n/dashboard";
import { agencyMailWords, brandForRecipient, clientBrand, clientBrandOf, readAgencyBrand, rebrandMail, whiteLabelOn } from "@/lib/agencies/brand";
import { addAgencyClient } from "@/lib/agencies/service";
import { DEFAULT_AGENCY_TIERS } from "@/lib/agencies/tiers";
import { registerClient } from "@/lib/auth/accounts";
import { LEGAL_COMPANY } from "@/lib/company";
import { getStore } from "@/lib/data";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, AgencyBrand, Client } from "@/lib/data/types";
import { sendTemplate } from "@/lib/email/send";
import { EMAIL_TEMPLATES } from "@/lib/email/templates";
import { localizedDefault } from "@/lib/email/templates-lang";
import { appUrl } from "@/lib/env";
import { sendMail } from "@/lib/mail";
import { inviteMember, type TeamDeps } from "@/lib/team/service";
import { NOW } from "./helpers";

/** 92.8 White label: an agency's clients see its name, logo, colour and help, in the dashboard and in their emails. */

const BRAND: AgencyBrand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: "help@nile.test" };
const form = (values: Record<string, string>) => (name: string) => values[name] ?? "";

describe("92.8 white label", () => {
  let store: MemoryStore;
  let agency: Agency;
  let cafe: Client;
  let stranger: Client;

  beforeEach(async () => {
    store = new MemoryStore();
    const { client: own } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    ({ client: cafe } = await addAgencyClient(store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW));
    ({ client: stranger } = await registerClient(store, { name: "Else", email: "x@else.test", whatsapp: "+201001234599", siteUrl: "", password: null }, NOW));
  });

  it("is on for an active agency whose tier includes it, or that the team turned it on for", () => {
    const tiers = DEFAULT_AGENCY_TIERS;
    expect(tiers.find((t) => t.key === "tier_2")?.whiteLabel).toBe("included");
    expect(whiteLabelOn({ status: "active", tier: "tier_2", whiteLabelOn: false }, tiers)).toBe(true);
    expect(whiteLabelOn({ status: "active", tier: "tier_1", whiteLabelOn: false }, tiers)).toBe(false);
    expect(whiteLabelOn({ status: "active", tier: "tier_1", whiteLabelOn: true }, tiers)).toBe(true);
    expect(whiteLabelOn({ status: "suspended", tier: "tier_2", whiteLabelOn: true }, tiers)).toBe(false);
    expect(whiteLabelOn({ status: "ended", tier: "tier_3", whiteLabelOn: true }, tiers)).toBe(false);
  });

  it("reads the brand's form, and says what is wrong field by field", () => {
    const ok = readAgencyBrand(form({ name: "  Nile   Apps ", colour: "#0a7c66", supportWhatsapp: "+20 100 111 2222", supportEmail: "Help@Nile.test" }), "logo1");
    expect(ok).toEqual({ ok: true, brand: { name: "Nile Apps", logoAssetId: "logo1", colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: "help@nile.test" } });
    expect(readAgencyBrand(form({ name: "N", colour: "red", supportWhatsapp: "12", supportEmail: "nope" }), null)).toEqual({ ok: false, errors: { name: "name", colour: "colour", supportWhatsapp: "whatsapp", supportEmail: "email" } });
    expect(readAgencyBrand(form({ name: "Nile Apps", colour: "#000000" }), null)).toEqual({ ok: false, errors: { supportWhatsapp: "contact" } });
    expect(readAgencyBrand(form({ name: "Nile Apps", colour: "#000000", supportEmail: "a@b.test" }), null)).toMatchObject({ ok: true, brand: { supportWhatsapp: null, supportEmail: "a@b.test" } });
  });

  it("shows a client its agency's brand only when white label is on and the brand is set", async () => {
    expect(await clientBrand(store, cafe)).toBeNull();
    await store.updateAgency(agency.id, { brand: BRAND }, NOW);
    expect(await clientBrand(store, await store.getClientById(cafe.id))).toMatchObject({ agencyId: agency.id, name: "Nile Apps", colour: "#0A7C66", supportUrl: "https://wa.me/201001112222", logoUrl: null });
    expect(await clientBrand(store, stranger)).toBeNull();
    expect(await clientBrand(store, null)).toBeNull();
    // A tier where it's paid for: off until the team turns it on.
    await store.updateAgency(agency.id, { tier: "tier_1" }, NOW);
    expect(await clientBrand(store, cafe)).toBeNull();
    await store.updateAgency(agency.id, { whiteLabelOn: true }, NOW);
    expect((await clientBrand(store, cafe))?.name).toBe("Nile Apps");
    // Paused: Yallapp's again.
    await store.updateAgency(agency.id, { status: "suspended" }, NOW);
    expect(await clientBrand(store, cafe)).toBeNull();
    // Email only: help is a mailto link.
    expect(clientBrandOf({ id: "a", brand: { ...BRAND, supportWhatsapp: null } })?.supportUrl).toBe("mailto:help@nile.test");
  });

  it("finds the brand of an email's recipient: the owner of a client account", async () => {
    await store.updateAgency(agency.id, { brand: BRAND }, NOW);
    expect((await brandForRecipient(store, " CAFE@cairo.test "))?.name).toBe("Nile Apps");
    expect(await brandForRecipient(store, "x@else.test")).toBeNull();
    expect(await brandForRecipient(store, "nobody@nowhere.test")).toBeNull();
    expect(await brandForRecipient(store, "cafe@cairo.test, x@else.test")).toBeNull();
  });

  it("297.4 finds it for a colleague of its clients too, who has no account of their own; on a team of ours as well, they know Yallapp", async () => {
    await store.updateAgency(agency.id, { brand: BRAND }, NOW);
    const leyla = await store.createUser({ email: "leyla@cairo.test", name: "Leyla", passwordHash: "x", now: NOW });
    const joins = (client: Client, userId: string) => store.saveTeamMember({ clientId: client.id, userId, role: "staff", areas: ["orders"], appIds: null, addedBy: "cafe@cairo.test", createdAt: NOW, updatedAt: NOW });
    const brand = async () => (await brandForRecipient(store, "Leyla@cairo.test"))?.name ?? null;
    expect(await brand()).toBeNull();
    await joins(cafe, leyla.id);
    expect(await brand()).toBe("Nile Apps");
    const { client: bakery } = await addAgencyClient(store, agency, { name: "Bakery", email: "bakery@cairo.test", whatsapp: "+201001234568", siteUrl: "" }, NOW);
    await joins(bakery, leyla.id);
    expect(await brand()).toBe("Nile Apps");
    // The owner of an account is told in its name, whatever teams they are on.
    await joins(cafe, stranger.userId);
    expect(await brandForRecipient(store, "x@else.test")).toBeNull();
    await joins(stranger, leyla.id);
    expect(await brand()).toBeNull();
  });

  it("rewords an email in the agency's name and swaps Yallapp's logo, leaving addresses alone", () => {
    const brand = clientBrandOf({ id: agency.id, brand: BRAND })!;
    const mail = rebrandMail(
      {
        subject: "Welcome to Yallapp",
        text: "Your Yallapp account is ready: https://yallapp.com/dashboard",
        html: '<img src="https://yallapp.com/email/yallapp-logo.png" alt="Yallapp"><p>Your Yallapp account. <a href="https://yallapp.com/Yallapp">Open</a></p><img src="https://cdn.test/other.png">',
      },
      brand,
      "https://yallapp.com/",
    );
    expect(mail.subject).toBe("Welcome to Nile Apps");
    expect(mail.text).toBe("Your Nile Apps account is ready: https://yallapp.com/dashboard");
    expect(mail.html).not.toContain("yallapp-logo.png");
    expect(mail.html).toContain('<span style="font-weight:700;font-size:20px;color:#0A7C66">Nile Apps</span>');
    expect(mail.html).toContain("<p>Your Nile Apps account. ");
    expect(mail.html).toContain('href="https://yallapp.com/Yallapp"');
    expect(mail.html).toContain('<img src="https://cdn.test/other.png">');
    const withLogo = rebrandMail({ subject: "s", text: "t", html: '<img src="https://yallapp.com/email/yallapp-logo-reversed.png" alt="">' }, { ...brand, logoUrl: "https://yallapp.com/api/v1/assets/L1" }, "https://yallapp.com");
    expect(withLogo.html).toBe('<img src="https://yallapp.com/api/v1/assets/L1" alt="">');
    // Names with HTML characters are escaped in the HTML.
    expect(rebrandMail({ subject: "Yallapp", text: "", html: "<p>Yallapp</p>" }, { ...brand, name: "A&B <Apps>" }, "https://yallapp.com").html).toBe("<p>A&amp;B &lt;Apps&gt;</p>");
  });
});

describe("92.8 emails to a white-labelled agency's clients", () => {
  it("go out in the agency's name, with its help and its reply address; others stay Yallapp's", async () => {
    const dir = path.join(tmpdir(), `yallapp-928-mail-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    process.env.YALLAPP_MAIL_DIR = dir;
    try {
      const store = await getStore();
      const tag = Math.random().toString(36).slice(2, 8);
      const { client: own } = await registerClient(store, { name: "Nile Studio", email: `boss-${tag}@studio.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
      const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
      await store.updateAgency(agency.id, { brand: BRAND }, NOW);
      await addAgencyClient(store, agency, { name: "Cairo Café", email: `cafe-${tag}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);

      await sendMail({ to: `cafe-${tag}@cairo.test`, subject: "Your Yallapp plan", text: "Your Yallapp plan is active." });
      await sendMail({ to: `boss-${tag}@studio.test`, subject: "Your Yallapp plan", text: "Your Yallapp plan is active." });
      const files = await readdir(dir);
      const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { to: string; subject: string; text: string; html: string; replyTo?: string }));
      const client = mails.find((m) => m.to.startsWith("cafe-"))!;
      expect(client.subject).toBe("Your Nile Apps plan");
      expect(client.text).toBe("Your Nile Apps plan is active.");
      expect(client.replyTo).toBe("help@nile.test");
      expect(client.html).toContain("Nile Apps");
      expect(client.html).not.toMatch(/>[^<]*\bYallapp\b[^<]*</);
      expect(client.html).not.toContain("yallapp-logo");
      const own_ = mails.find((m) => m.to.startsWith("boss-"))!;
      expect(own_.subject).toBe("Your Yallapp plan");
      expect(own_.replyTo).toBeUndefined();
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("292.9 end with the agency's own signature and give its help, never Yallapp's site, numbers, email or company", async () => {
    const dir = path.join(tmpdir(), `yallapp-2929-mail-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    process.env.YALLAPP_MAIL_DIR = dir;
    try {
      const store = await getStore();
      const tag = Math.random().toString(36).slice(2, 8);
      const { client: own } = await registerClient(store, { name: "Nile Studio", email: `boss-${tag}@studio.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
      const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
      await store.updateAgency(agency.id, { brand: BRAND }, NOW);
      await addAgencyClient(store, agency, { name: "Cairo Café", email: `cafe-${tag}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);
      const values = { name: "Mona", date: "24 Dec 2026", account_url: "https://yallapp.test/dashboard/account" };
      for (const lang of ["en", "ar", "tr"] as const) await sendTemplate("two_step_on", `cafe-${tag}@cairo.test`, values, { lang });
      await sendTemplate("two_step_on", `boss-${tag}@studio.test`, values);
      const mails = await Promise.all((await readdir(dir)).map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { to: string; text: string; html: string }));
      const ours = /YALLAPP|yallapp\.com\.tr|104 256 0010|847 79 76|887 5265/;
      const clients = mails.filter((m) => m.to.startsWith("cafe-"));
      expect(clients).toHaveLength(3);
      for (const m of clients) {
        expect(m.text).toMatch(/\n\nNile Apps\nWhatsApp \+201001112222 · help@nile\.test$/);
        expect(m.html).toMatch(/Nile Apps<br>\nWhatsApp \+201001112222 · help@nile\.test/);
        expect(m.text).not.toMatch(ours);
        expect(m.html).not.toMatch(ours);
      }
      // The agency itself is Yallapp's client.
      const boss = mails.find((m) => m.to.startsWith("boss-"))!;
      expect(boss.text).toContain("write to us at info@yallapp.com.tr");
      expect(boss.text).toContain(`${LEGAL_COMPANY.name} · Registered in England and Wales`);
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("292.9 find our signature in every template that has it, in each language, and in one the team saved before", () => {
    const brand = clientBrandOf({ id: "a1", brand: { ...BRAND, supportEmail: null }, domain: "apps.nile.test", domainLive: true })!;
    for (const template of EMAIL_TEMPLATES) {
      for (const lang of ["en", "ar", "tr"] as const) {
        const body = localizedDefault(template.key, lang)?.body ?? template.body;
        const { body: words, values } = agencyMailWords(body, brand, lang);
        expect(words.includes("{{agency_signature}}"), `${template.key} ${lang}`).toBe(body.includes("{{yallapp_whatsapp}}"));
        // 297.4 And none names our website.
        expect(words, `${template.key} ${lang}`).not.toMatch(/\{\{yallapp_whatsapp\}\}|YALLAPP LTD|yallapp\.com\.tr/);
        expect(values.agency_signature).toBe("Nile Apps\nhttps://apps.nile.test · WhatsApp +201001112222");
        expect(values.yallapp_email).toBe("+201001112222");
      }
    }
    const saved = "Hi {{name}}\n\nYallapp\nhttps://yallapp.com.tr · WhatsApp {{yallapp_whatsapp}}\nYallapp · Cairo, Egypt\n\nP.S. Soon.";
    expect(agencyMailWords(saved, brand).body).toBe("Hi {{name}}\n\n{{agency_signature}}\n\nP.S. Soon.");
  });

  const TWO_STEP = {
    en: (where: string) => `From now on, signing in to ${where} and Yallapp Business asks for a code`,
    ar: (where: string) => `يطلب تسجيل الدخول إلى ${where} وYallapp Business رمزًا`,
    tr: (where: string) => `Artık ${where} ve Yallapp Business'a girişte`,
  };
  /** The line an inbox shows beside the subject: the start of the words, hidden in the email itself. */
  const inboxLine = (html: string) => /<div style="display:none[^>]*>([^<]*)</.exec(html)![1]!;

  it("297.4 name the agency's address where they named our website, whole or cut short in the inbox's line; everyone else's are as they were", async () => {
    const dir = path.join(tmpdir(), `yallapp-2974-mail-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    process.env.YALLAPP_MAIL_DIR = dir;
    vi.stubEnv("APP_URL", "https://yallapp.com.tr");
    try {
      const store = await getStore();
      const tag = Math.random().toString(36).slice(2, 8);
      const address = `apps-${tag}.nile.test`;
      const { client: own } = await registerClient(store, { name: "Nile Studio", email: `boss-${tag}@studio.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
      const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
      await store.updateAgency(agency.id, { brand: BRAND }, NOW);
      await store.setAgencyAddress(agency.id, { domain: address }, NOW);
      await store.updateAgency(agency.id, { domainLive: true }, NOW);
      await addAgencyClient(store, agency, { name: "Cairo Café", email: `cafe-${tag}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);
      const twoStep = { name: "Mona", date: "24 Dec 2026", account_url: "https://yallapp.com.tr/dashboard/account" };
      const password = { name: "Mona", link: "https://yallapp.com.tr/reset-password?token=3f0d5a526f0b4a8e9a432f6b8f1f0a11" };
      const langs = ["en", "ar", "tr"] as const;
      for (const to of [`cafe-${tag}@cairo.test`, `boss-${tag}@studio.test`]) {
        for (const lang of langs) {
          await sendTemplate("two_step_on", to, twoStep, { lang });
          await sendTemplate("password_set", to, password, { lang });
        }
      }
      const mails = await Promise.all((await readdir(dir)).map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { to: string; text: string; html: string }));
      const texts = (who: string) => mails.filter((m) => m.to.startsWith(who));
      for (const lang of langs) {
        expect(texts("cafe-").filter((m) => m.text.includes(TWO_STEP[lang](lang === "tr" ? `${address} adresine` : address))), lang).toHaveLength(1);
        expect(texts("boss-").filter((m) => m.text.includes(TWO_STEP[lang](lang === "tr" ? "yallapp.com.tr'ye" : "yallapp.com.tr"))), lang).toHaveLength(1);
      }
      expect(texts("cafe-")).toHaveLength(6);
      for (const m of texts("cafe-")) {
        // Our apps in the phones' stores keep the name they have there; nothing else is ours.
        expect(m.text.replaceAll("Yallapp Business", "")).not.toMatch(/yallapp/i);
        expect(m.html.replaceAll("Yallapp Business", "")).not.toMatch(/yallapp/i);
        expect(m.html).toContain(`https://${address}/`);
      }
      // A link cut in the middle is the agency's too.
      expect(texts("cafe-").map((m) => inboxLine(m.html)).filter((line) => /https:\/\/\S*$/.test(line) && line.includes(`https://${address.slice(0, 6)}`)).length).toBeGreaterThan(0);
      for (const m of texts("boss-")) expect(m.text).toMatch(/https:\/\/yallapp\.com\.tr\/(?:dashboard\/account|reset-password\?token=)/);
    } finally {
      vi.unstubAllEnvs();
      delete process.env.YALLAPP_MAIL_DIR;
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("297.4 the invitation to a client's team is in the agency's name and opens at its address; one to a team of ours is as it was", async () => {
    const dir = path.join(tmpdir(), `yallapp-2974-invited-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    process.env.YALLAPP_MAIL_DIR = dir;
    try {
      const store = await getStore();
      const tag = Math.random().toString(36).slice(2, 8);
      const { client: own } = await registerClient(store, { name: "Nile Studio", email: `boss-${tag}@studio.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
      const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
      await store.setAgencyAddress(agency.id, { domain: `apps-${tag}.nile.test` }, NOW);
      await store.updateAgency(agency.id, { brand: BRAND, domainLive: true }, NOW);
      const { client: cafe } = await addAgencyClient(store, agency, { name: "Cairo Café", email: `cafe-${tag}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);
      const { client: stranger } = await registerClient(store, { name: "Omar Said", email: `omar-${tag}@else.test`, whatsapp: "+201001234599", siteUrl: "", password: null }, NOW);
      const deps: TeamDeps = {
        store,
        now: NOW,
        baseUrl: appUrl(),
        mail: (to, values, lang, brand) => sendTemplate("team_invitation", to, values, { lang, brand }),
        words: (lang) => ({ role: (role) => getDashT(lang)(`team.roles.${role}`), date: (date) => date.toISOString().slice(0, 10) }),
      };
      const invite = async (client: Client, email: string, lang: "en" | "ar" | "tr" = "en") => {
        const owner = (await store.getUserById(client.userId))!;
        const values = { name: "Leyla", email, role: "staff", areas: ["orders"], appIds: null };
        expect((await inviteMember(deps, { client, owner, apps: [], inviter: owner, lang, values, parse: (v) => ({ ok: true, name: String(v.name), email: String(v.email) }) })).ok).toBe(true);
      };
      for (const lang of ["en", "ar", "tr"] as const) await invite(cafe, `leyla-${lang}-${tag}@new.test`, lang);
      await invite(stranger, `kerem-${tag}@new.test`);
      const mails = await Promise.all((await readdir(dir)).map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { to: string; subject: string; text: string; html: string; replyTo?: string }));
      const theirs = mails.filter((m) => m.to.startsWith("leyla-"));
      expect(theirs).toHaveLength(3);
      for (const m of theirs) {
        expect(m.subject).toContain("Nile Apps");
        expect(m.text).toContain(`https://apps-${tag}.nile.test/team/join?token=`);
        expect(`${m.subject}${m.text}${m.html}`).not.toMatch(/yallapp/i);
        expect(m.replyTo).toBe("help@nile.test");
      }
      const kerem = mails.find((m) => m.to.startsWith("kerem-"))!;
      expect(kerem.subject).toBe("Omar Said invited you to Omar Said on Yallapp");
      expect(kerem.text).toContain(`${appUrl()}/team/join?token=`);
      expect(kerem.replyTo).toBeUndefined();
    } finally {
      delete process.env.YALLAPP_MAIL_DIR;
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("297.4 say the dashboard for an agency without an address, and leave links and email addresses of ours in a template the team saved", () => {
    const brand = clientBrandOf({ id: "a1", brand: BRAND })!;
    expect(brand.address).toBeNull();
    const words = (lang: "en" | "ar" | "tr") => agencyMailWords(localizedDefault("two_step_on", lang)?.body ?? EMAIL_TEMPLATES.find((t) => t.key === "two_step_on")!.body, brand, lang).body;
    expect(words("en")).toContain(TWO_STEP.en("the dashboard"));
    expect(words("ar")).toContain(TWO_STEP.ar("لوحة التحكم"));
    expect(words("tr")).toContain(TWO_STEP.tr("panele"));
    const saved = "Sign in to yallapp.com.tr. See https://yallapp.com.tr/docs, www.yallapp.com.tr or info@yallapp.com.tr.";
    expect(agencyMailWords(saved, { ...brand, address: "apps.nile.test" }).body).toBe("Sign in to apps.nile.test. See https://yallapp.com.tr/docs, www.yallapp.com.tr or info@yallapp.com.tr.");
    // The agency's name in a designed email; our apps by their own.
    const mail = rebrandMail({ subject: "Yallapp", text: "Yallapp and Yallapp Business", html: "<p>Yallapp, Yallapp Courier</p>" }, { ...brand, name: "A $& B" }, "https://yallapp.com.tr");
    expect(mail).toEqual({ subject: "A $& B", text: "A $& B and Yallapp Business", html: "<p>A $&amp; B, Yallapp Courier</p>" });
  });
});
