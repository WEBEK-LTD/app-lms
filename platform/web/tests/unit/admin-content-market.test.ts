import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { kindById } from "@/lib/app/kinds";
import { registerClient } from "@/lib/auth/accounts";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import type { App, MarketTemplate, TemplateDesigner, TemplateOrder } from "@/lib/data/types";
import { demoClient } from "@/lib/demo/apps";
import { loadLayout, saveDraft } from "@/lib/pages/layout";
import type { StudioNode } from "@/lib/pages/types";
import { en as appEn } from "@/lib/studio/app-words";
import { makeStudioProject } from "@/lib/studio/new-project";
import { TEMPLATES, type SectionWord } from "@/lib/studio/sections";
import { joinAsDesigner } from "@/lib/studio-market/designers";
import { readPayoutDetails, savePayoutDetails } from "@/lib/studio-market/payout-details";
import { sendForReview, startTemplate } from "@/lib/studio-market/templates";
import { KEY } from "./helpers";

/** 326 Admin › Studio Market in Yallapp Business: the review queue, the designers, the sales, the payouts and their checks. */

const BASE = "https://yallapp.test";
const DAY = 86_400_000;
const BLANK = TEMPLATES.find((t) => t.id === "blank")!;
const words = (name: string) => (word: SectionWord) => String(appEn[word]).replaceAll("{app}", name);
const now = new Date();
const ago = (days: number) => new Date(now.getTime() - days * DAY);
const PDF = Buffer.from("%PDF-1.4 a passport");

let team: Team;
let n = 0;
beforeEach(async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 200 }));
  team = await teamWith();
});

async function account(name: string): Promise<string> {
  n += 1;
  return (await registerClient(team.store, { name, email: `${name.toLowerCase().replace(/\W+/g, "-")}-${n}@market.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, now)).client.id;
}

async function designerOf(name: string, bio = ""): Promise<{ designer: TemplateDesigner; app: App }> {
  const clientId = await account(name);
  const joined = await joinAsDesigner(team.store, { id: clientId }, { name, slug: "", country: "TR", bio, terms: true }, now);
  if (!joined.ok) throw new Error(JSON.stringify(joined.errors));
  return { designer: joined.designer, app: await makeStudioProject(team.store, { clientId, name: `${name} project`, kind: kindById("store")!, source: "catalog", template: BLANK, words: words(name), lang: "en" }, now) };
}

/** A template of theirs waiting for the team, with a text in two languages, a picture and a button. */
async function sent(designer: TemplateDesigner, app: App, title = "Rose Atelier", at = ago(2)): Promise<MarketTemplate> {
  const record = await loadLayout(team.store, app, now);
  const first = record.draft.pages.findIndex((p) => p.studio);
  const children: StudioNode[] = [
    { id: "t1", type: "text", text: "Fresh flowers today", color: "#112233", dark_color: "#FFEEDD", translations: { ar: { text: "زهور طازجة اليوم" } } },
    { id: "i1", type: "image", image_url: "https://pictures.test/roses.jpg" },
    { id: "b1", type: "button", text: "Shop now", background: "#AA0044", action: { type: "page", page_slug: record.draft.pages[first]!.slug } },
  ];
  const pages = record.draft.pages.map((p, i) => (i === first && p.studio ? { ...p, studio: { ...p.studio, body: { ...p.studio.body, children } } } : p));
  const languages = { available: ["en", "ar"], default: "en", switcher: true };
  const saved = await saveDraft(team.store, app, { ...record.draft, pages, languages: { ...record.draft.languages, ...languages } } as typeof record.draft, now);
  if (!saved.ok) throw new Error(saved.errors.join(" "));
  const made = await startTemplate(team.store, designer, app, at);
  await team.store.updateMarketTemplate(made.id, { texts: { en: { title, short: "A soft flower shop.", description: "Photos first." }, ar: { title: "ورد", short: "متجر زهور", description: "الصور أولًا." } }, screens: [pages[first]!.slug], tags: ["flowers"], free: false, plans: [{ period: "3m", cents: 2400 }, { period: "life", cents: 14_900 }] }, at);
  const done = await sendForReview({ store: team.store, blobs: getBlobStore(), now: at, baseUrl: BASE }, (await team.store.getMarketTemplate(made.id))!, app, { rights: true, note: "My first one" }, "nur@market.test");
  if (!done.ok) throw new Error(done.message);
  return done.template;
}

describe("326 the review queue from the phone", () => {
  it("shows what was sent in full, screen by screen, and approves it", async () => {
    const { designer, app } = await designerOf("Studio Nur");
    const template = await sent(designer, app);
    const other = await designerOf("Studio Lale");
    const second = await sent(other.designer, other.app, "Tulip House", ago(1));
    const list = await team.list("market");
    expect(list.items.map((i: { title: string }) => i.title)).toEqual(["Rose Atelier", "Tulip House"]);
    expect(list.items[0]).toMatchObject({ subtitle: "Studio Nur", status: { label: "New" }, waiting: true, image_url: "https://pictures.test/roses.jpg" });
    expect(list.head[0].tiles[0]).toMatchObject({ value: "2", detail: "Oldest: 2 days" });
    expect((await team.menu()).items.find((i) => i.id === "market")).toMatchObject({ count: 2, group: "market" });

    const page = await team.item("market", template.id);
    const texts = textsOf(page);
    for (const text of ["A soft flower shop.", "Photos first.", "متجر زهور", "My first one", "3 months", "$24", "Lifetime", "$149", "flowers", "Confirmed by designer", "Store", "English, Arabic"]) expect(texts, text).toContain(text);
    expect(page.children.map((x: { label: string }) => x.label)).toEqual(["Look through the screens", "Skip to the next"]);
    expect(page.children[1].to).toMatchObject({ collection: "market", item: second.id });

    const screens = await team.list("market-screens", { parent: template.id });
    const slug = screens.items[0].id as string;
    const light = await team.item("market-screens", slug, { parent: template.id });
    expect(light.image_urls).toEqual(["https://pictures.test/roses.jpg"]);
    expect(textsOf(light)).toEqual(expect.arrayContaining(["Fresh flowers today", "Shop now", "#112233", "#AA0044"]));
    const dark = await team.item("market-screens", slug, { parent: template.id, "pick.lang": "ar", "pick.look": "dark" });
    expect(textsOf(dark)).toEqual(expect.arrayContaining(["زهور طازجة اليوم", "#FFEEDD"]));

    const approved = await team.act("market", "approve", { id: template.id, values: { check: '["rtl","prices"]', notes: "Lovely", teamNote: "Feature it" } });
    expect(approved.body).toMatchObject({ message: "Approved and published. The designer was emailed.", item: null });
    expect(await team.store.getMarketTemplate(template.id)).toMatchObject({ status: "published" });
    expect((await team.store.listMarketTemplateReviews(template.id))[0]).toMatchObject({ decision: "approved", checks: ["rtl", "prices"], notes: "Lovely", teamNote: "Feature it", reviewerEmail: team.user.email });
  });

  it("asks for notes before sending one back", async () => {
    const { designer, app } = await designerOf("Studio Nur");
    const template = await sent(designer, app);
    team.speak("ar");
    const bad = await team.act("market", "changes", { id: template.id, values: {} });
    expect(bad).toMatchObject({ status: 400, body: { errors: { notes: "اكتب ملاحظاتك للمصمم: ما الذي يحتاج إلى تعديل." } } });
    team.speak("en");
    await team.act("market", "changes", { id: template.id, values: { notes: "Make the text larger." } });
    expect(await team.store.getMarketTemplate(template.id)).toMatchObject({ status: "changes_requested" });
    expect((await team.act("market", "approve", { id: template.id })).status).toBe(404);
  });
});

describe("326 the designers from the phone", () => {
  it("approves or declines a photo and line, locks a page, and hides a rating", async () => {
    const { designer } = await designerOf("Studio Nur", "I draw calm shops.");
    const { designer: other, app } = await designerOf("Studio Lale", "Bold shops.");
    const template = await sent(other, app);
    const list = await team.list("market-designers", { filter: "pending" });
    expect(list.items).toHaveLength(2);
    const ok = await team.act("market-designers", "approve", { id: designer.id });
    expect(ok.body.message).toBe("Approved. The photo and line show on the designer's page.");
    expect(ok.body.item.actions.map((a: { id: string }) => a.id)).toEqual(["lock"]);
    await team.act("market-designers", "decline", { id: other.id, values: { note: "No brand names, please." } });
    expect(await team.store.getTemplateDesigner(other.id)).toMatchObject({ profileReview: "declined", profileNote: "No brand names, please." });

    await team.act("market-designers", "lock", { id: designer.id, values: { reason: "Copied work" } });
    expect(await team.store.getTemplateDesigner(designer.id)).toMatchObject({ pageLockedReason: "Copied work" });
    expect((await team.item("market-designers", designer.id)).link).toBeNull();
    expect((await team.act("market-designers", "unlock", { id: designer.id })).body.message).toBe("The page opens again.");

    const rating = { id: newId(), templateId: template.id, designerId: other.id, clientId: designer.clientId, stars: 2, comment: "Rude words", authorName: "Omar S.", createdAt: now, updatedAt: now, reply: null, repliedAt: null, hiddenAt: null, hiddenBy: null, hiddenReason: null };
    await team.store.saveMarketRating(rating);
    expect((await team.list("market-ratings")).items[0]).toMatchObject({ title: "★★ Omar S.", subtitle: "Rude words" });
    expect((await team.list("market-ratings", { parent: designer.id })).items).toEqual([]);
    const hidden = await team.act("market-ratings", "hide", { id: rating.id, values: { reason: "Abuse" } });
    expect(hidden.body.message).toBe("The rating is hidden from the pages and the averages.");
    expect(await team.store.getMarketRating(rating.id)).toMatchObject({ hiddenBy: team.user.email, hiddenReason: "Abuse" });
    await team.act("market-ratings", "show", { id: rating.id });
    expect((await team.store.getMarketRating(rating.id))!.hiddenAt).toBeNull();
    await walk(team, ["market-designers", "market-ratings"]);
  });

  it("changes Yallapp's own page: its line, its photo and back to the logo", async () => {
    expect(textsOf((await team.list("market-designers")).head)).toContain("Yallapp's own page is made with the demo apps: create them first.");
    const clientId = await account("Yallapp demos");
    await team.store.setPlatformSetting("demo", { clientId }, "test", now);
    const joined = await joinAsDesigner(team.store, { id: clientId }, { name: "House Designs", slug: "house-designs", country: "TR", bio: "", terms: true }, now);
    if (!joined.ok) throw new Error(JSON.stringify(joined.errors));
    expect(await demoClient(team.store, { fresh: true })).not.toBeNull();
    const picture = await team.picture();
    const saved = await team.save("market-house", { bio: "Free templates by Yallapp." }, { single: true, pictures: { photo: { added: [picture] } } });
    expect(saved.body.message).toBe("Saved. Yallapp's page shows it now.");
    const after = (await team.store.getTemplateDesignerByClient(clientId))!;
    expect(after).toMatchObject({ bio: "Free templates by Yallapp.", profileReview: "approved", photoAssetId: expect.any(String) });
    const logo = await team.save("market-house", {}, { single: true, pictures: { photo: { kept: [], added: [] } } });
    expect(logo.body.message).toContain("Yallapp logo");
    expect((await team.store.getTemplateDesignerByClient(clientId))!.photoAssetId).toBeNull();
    for (const lang of ["en", "ar", "tr"] as const) {
      team.speak(lang);
      expect((await team.form("market-house")).fields).toHaveLength(2);
    }
  });
});

/** A paid sale of theirs, 40 days ago: before this month's cut-off. */
async function sale(designer: TemplateDesigner, template: MarketTemplate, grossCents: number): Promise<TemplateOrder> {
  const clientId = await account("Tulip");
  const at = ago(40);
  const licenceId = newId();
  await team.store.createTemplateLicence({ id: licenceId, templateId: template.id, clientId, plan: "3m", status: "active", appId: null, versionId: null, startsAt: at, endsAt: new Date(at.getTime() + 90 * DAY), movedAt: null, afterEnd: "keep", remindedEarlyFor: null, remindedLastFor: null, endedAt: null, createdAt: at, updatedAt: at });
  const order: TemplateOrder = {
    id: newId(), templateId: template.id, designerId: designer.id, clientId, kind: "buy", licenceId, plan: "3m", appId: null, grossCents, designerCents: (grossCents * 3) / 4, yallappCents: grossCents / 4, amountCents: grossCents * 50, currency: "EGP", egpPerUsd: 50, status: "paid",
    tokenHash: newId(), paymentProvider: "kashier", providerRef: null, paymentId: "TX-1", consentAt: at, startsAt: at, endsAt: null, appliedAt: null, applyError: null, createdAt: at, paidAt: at, discount: { id: newId(), kind: "coupon", code: "NUR10", listCents: grossCents + 1000, offCents: 1000 },
  };
  await team.store.createTemplateOrder(order);
  return order;
}

async function details(designer: TemplateDesigner): Promise<void> {
  const assetId = newId();
  await getBlobStore().put(`ids/${assetId}`, PDF, "application/pdf");
  await team.store.createAsset({ id: assetId, clientId: designer.clientId, kind: "designer_id_document", blobKey: `ids/${assetId}`, contentType: "application/pdf", size: PDF.length, createdAt: now } as never);
  const read = readPayoutDetails({ legalName: "Nur Yilmaz", country: "TR", idType: "national_id", idNumber: "12345678950", holderName: "Nur Yilmaz", accountKind: "iban", account: "TR330006100519786457841326", swift: "TCZBTR2A", bankCode: "", bankName: "Ziraat", bankCountry: "TR", address: "Moda Cd. 12, 34710 Istanbul", confirm: true, hasDocument: true }, null);
  if (!read.ok) throw new Error(JSON.stringify(read.errors));
  await savePayoutDetails({ store: team.store, key: KEY, now }, designer, read.value, assetId);
}

describe("326 the sales and the payouts from the phone", () => {
  it("shows each sale with its split and moves a licence's end", async () => {
    const { designer, app } = await designerOf("Studio Nur");
    const order = await sale(designer, await sent(designer, app), 2400);
    const list = await team.list("market-sales");
    expect(list.head[0].tiles.map((t: { value: string }) => t.value)).toEqual(["1", "$24", "$18", "$6"]);
    expect(list.items[0]).toMatchObject({ title: "Rose Atelier", status: { label: "Paid", tone: "good" } });
    const page = await team.item("market-sales", order.id);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["3 months", "Purchase", "Code NUR10 · $34 − $10", "$18", "$6", "At 50 EGP/USD"]));
    const moved = await team.act("market-sales", "end", { id: order.id, values: { ends: "2028-02-03T10:30" } });
    expect(moved.body.message).toBe("The end date was changed.");
    expect((await team.store.getTemplateLicence(order.licenceId!))!.endsAt).toEqual(new Date("2028-02-03T10:30:00Z"));
    expect(await team.act("market-sales", "end", { id: order.id, values: { ends: "soon" } })).toMatchObject({ status: 409, body: { message: "Enter the date and time the plan ends, in UTC." } });
    await walk(team, ["market-sales"], { names: [/^Yallapp 25%$/] });
  });

  it("checks who a designer is, then prepares, sends and cancels their payout", async () => {
    const { designer, app } = await designerOf("Studio Nur");
    const template = await sent(designer, app);
    await sale(designer, template, 40_000);
    await details(designer);
    expect((await team.list("payouts")).head.map((s: { title: string }) => s.title)).toContain("Waiting for their checks");

    const check = await team.item("payout-checks", designer.id);
    expect(textsOf(check)).toEqual(expect.arrayContaining(["Nur Yilmaz", "12345678950", "TR330006100519786457841326", "National ID card", "$300"]));
    const document = await team.call("GET", `content/payout-checks/items/${designer.id}/files/document`);
    expect(document.file).toMatchObject({ type: "application/pdf", content: PDF });
    expect((await team.act("payout-checks", "fix", { id: designer.id, values: { seen: check.actions[1].values.seen, note: "" } })).body.errors.note).toContain("3 to 1000");
    // Changed after they were opened: looked at again first.
    expect((await team.act("payout-checks", "approve", { id: designer.id, values: { seen: ago(1).toISOString() } })).body.errors?.form ?? "").toContain("changed these meanwhile");
    const ok = await team.act("payout-checks", "approve", { id: designer.id, values: { seen: check.actions[0].values.seen } });
    expect(ok.body).toMatchObject({ message: "Approved. Their payouts can go out; they were emailed.", item: { status: { label: "Approved" } } });

    const due = await team.list("payouts");
    expect(textsOf(due.head)).toEqual(expect.arrayContaining(["$300", "Studio Nur (Türkiye)"]));
    const prepared = await team.act("payouts", "prepare");
    expect(prepared.body.message).toContain("Prepared 1 payout");
    const list = await team.list("payouts", { filter: "processing" });
    const id = list.items[0].id as string;
    expect(list.items[0]).toMatchObject({ title: "Studio Nur", status: { label: "To send" }, waiting: true });
    const bank = await team.call("GET", "content/payouts/files/bank");
    expect(bank.file!.name).toMatch(/^yallapp-studio-market-payouts-\d{4}-\d{2}\.csv$/);
    expect(bank.file!.content.toString("utf8")).toContain("TR330006100519786457841326");
    expect((await team.act("payouts", "sent", { id, values: { reference: "" } })).body.errors.reference).toContain("bank's reference");
    await walk(team, ["payouts", "payout-checks"], { names: ["IBAN", "SWIFT/BIC"] });

    const cancelled = await team.act("payouts", "cancel", { id, values: { note: "Wrong account" } });
    expect(cancelled.body.message).toBe("Cancelled. The amount is back in the designer's balance.");
    await team.act("payouts", "prepare");
    const again = (await team.list("payouts", { filter: "processing" })).items[0].id as string;
    const gone = await team.act("payouts", "sent", { id: again, values: { reference: "SWIFT-889", sentOn: new Date().toISOString().slice(0, 10) } });
    expect(gone.body).toMatchObject({ message: "Marked as sent. The designer was emailed a receipt.", item: { status: { label: "Sent" } } });
    expect(await team.store.getDesignerPayout(again)).toMatchObject({ status: "sent", bankReference: "SWIFT-889", sentBy: team.user.email });
  });
});

describe("326 who may do what in Studio Market", () => {
  it("lets a viewer read it all, the accounts masked, and change nothing", async () => {
    team = await teamWith("viewer");
    const { designer, app } = await designerOf("Studio Nur", "Calm shops.");
    const template = await sent(designer, app);
    await details(designer);
    const page = await team.item("market", template.id);
    expect(page.actions).toEqual([]);
    expect(textsOf(page)).toContain("Your role can look at the queue but not decide.");
    expect((await team.act("market", "approve", { id: template.id })).status).toBe(403);
    const check = await team.item("payout-checks", designer.id);
    expect(textsOf(check).join(" ")).not.toContain("12345678950");
    expect(textsOf(check).join(" ")).not.toContain("TR330006100519786457841326");
    expect((await team.call("GET", `content/payout-checks/items/${designer.id}/files/document`)).status).toBe(404);
    expect((await team.call("GET", "content/payouts/files/bank")).status).toBe(404);
    expect((await team.act("market-designers", "approve", { id: designer.id })).status).toBe(403);
  });

  it("opens in three languages", async () => {
    const { designer, app } = await designerOf("Studio Nur", "Calm shops.");
    const template = await sent(designer, app);
    await walk(team, ["market", "market-screens"], { parent: { "market-screens": template.id } });
  });
});
