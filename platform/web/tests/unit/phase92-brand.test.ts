import { readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { brandForRecipient, clientBrand, clientBrandOf, readAgencyBrand, rebrandMail, whiteLabelOn } from "@/lib/agencies/brand";
import { addAgencyClient } from "@/lib/agencies/service";
import { DEFAULT_AGENCY_TIERS } from "@/lib/agencies/tiers";
import { registerClient } from "@/lib/auth/accounts";
import { getStore } from "@/lib/data";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, AgencyBrand, Client } from "@/lib/data/types";
import { sendMail } from "@/lib/mail";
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
});
