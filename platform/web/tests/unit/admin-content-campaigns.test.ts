import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MAIL_BLOCK_TYPES, newBlock } from "@/lib/mailing/blocks";
import { MAIL_TEMPLATES } from "@/lib/mailing/templates";
import type { MailBlock, MailCampaign } from "@/lib/mailing/types";
import { htmlOfMarks, marksOf } from "@/lib/staff/content/collections/campaigns-rich";
import { TEMPLATE_WORDS } from "@/lib/staff/content/collections/campaigns-templates";

/** 326 Admin › Email campaigns in Yallapp Business: the builder block by block, the review, the report, and the pages beside them. */

const mails = vi.hoisted(() => ({ sent: [] as { to: string; subject: string; html?: string }[] }));
vi.mock("@/lib/mail", async (original) => ({
  ...(await original<object>()),
  openMailer: async () => ({ send: async (mail: { to: string; subject: string }) => void mails.sent.push(mail), close: () => undefined }),
}));

let team: Team;
beforeEach(async () => {
  team = await teamWith();
  mails.sent.length = 0;
});

const create = async (source = "blank") => {
  const made = await team.save("email-campaigns", { source });
  expect(made).toMatchObject({ status: 201, body: { id: expect.any(String) } });
  return made.body.id as string;
};
const campaign = async (id: string) => (await team.store.getMailCampaign(id)) as MailCampaign;
const blocksOf = async (id: string) => (await campaign(id)).contents.en!.doc!.blocks;
const contact = async (values: Record<string, unknown> = {}) => {
  const made = await team.save("mail-contacts", { email: "lead@example.com", name: "Lina Lead", company: "Lina's Cafe", lang: "ar", country: "EG", tags: "lead, cairo", source: "event", sourceNote: "Expo", agreed: "on", ...values });
  expect(made.body).toMatchObject({ message: "Contact added." });
  return (await team.store.findMailContacts([String(values.email ?? "lead@example.com")]))[0]!.id;
};
/** Ready to go: a subject, and one contact it reaches. */
const ready = async () => {
  await contact();
  const id = await create();
  await team.save("email-campaigns", { name: "Spring news", "subject.en": "Spring is here" }, { item: id });
  await team.save("mail-audience", { people: "contacts" }, { single: true, parent: id });
  return id;
};
const ids = (list: { id: string }[]) => list.map((a) => a.id);

describe("326 an email campaign from the phone", () => {
  it("starts from a design, and keeps its details", async () => {
    const welcome = await create("ready:welcome");
    expect(await campaign(welcome)).toMatchObject({ name: "Welcome", status: "draft", defaultLang: "en" });

    const id = await create();
    const saved = await team.save("email-campaigns", { name: "Spring news", "subject.en": "Hello {{first_name|there}}", "preview.en": "News inside", fromName: "Mona", replyTo: "mona@example.com", perMinute: "120", track: "" }, { item: id });
    expect(saved.body.message).toBe("Campaign saved.");
    expect(await campaign(id)).toMatchObject({ name: "Spring news", fromName: "Mona", replyTo: "mona@example.com", perMinute: 120, track: false, contents: { en: { subject: "Hello {{first_name|there}}", preview: "News inside" } } });
    expect((await team.save("email-campaigns", { replyTo: "nope" }, { item: id })).body.errors).toEqual({ replyTo: "The reply-to address isn't an email address." });
    expect((await team.save("email-campaigns", { perMinute: "2" }, { item: id })).body.errors).toEqual({ perMinute: "From 5 to 600." });
    team.speak("ar");
    expect((await team.save("email-campaigns", { perMinute: "2" }, { item: id })).body.errors.perMinute).toBe("من 5 إلى 600.");
  });

  it("chooses who gets it, counts them, and keeps the filters as an audience", async () => {
    await contact();
    const id = await create();
    const form = await team.form("mail-audience", { parent: id });
    expect(form.head[0].tiles[0]).toMatchObject({ label: "People", value: "0" });
    const counted = await team.act("mail-audience", "count", { parent: id, values: { ...form.values, people: "contacts", contactTags: '["lead"]' } });
    expect(counted.body.shows[0].tiles[0]).toMatchObject({ value: "1", detail: "Matching the filters" });
    expect((await campaign(id)).audience).toEqual({});

    const saved = await team.save("mail-audience", { people: "both", contactTags: '["lead"]', contactCountries: '["EG"]', states: '["active"]', plans: '["pro"]', langs: '["ar","tr"]', signedUpFrom: "2026-01-01", published: "yes", seen: "out:90", includeTeam: "on", emails: "a@example.com, b@example.com" }, { single: true, parent: id });
    expect(saved.body.message).toBe("The audience is saved.");
    expect((await campaign(id)).audience).toMatchObject({ people: "both", contactTags: ["lead"], contactCountries: ["EG"], states: ["active"], plans: ["pro"], langs: ["ar", "tr"], signedUpFrom: "2026-01-01", published: "yes", inactiveForDays: 90, activeWithinDays: null, includeTeam: true, emails: ["a@example.com", "b@example.com"] });

    const again = await team.form("mail-audience", { parent: id });
    expect(again.values).toMatchObject({ people: "both", seen: "out:90", includeTeam: "on", emails: "a@example.com\nb@example.com" });
    await team.act("mail-audience", "keep", { parent: id, values: { ...again.values, audienceName: "Egypt's leads" } });
    const [segment] = await team.store.listMailSegments();
    expect(segment).toMatchObject({ name: "Egypt's leads", audience: { contactTags: ["lead"] } });

    const other = await create();
    await team.act("mail-audience", "use", { parent: other, values: { segment: segment!.id } });
    expect(await campaign(other)).toMatchObject({ segmentId: segment!.id, audience: { contactTags: ["lead"] } });
    const page = await team.item("mail-audiences", segment!.id);
    expect(page.sections[0].text).toContain("tagged lead");
    await team.save("mail-audiences", { name: "Leads" }, { item: segment!.id });
    expect((await team.store.listMailSegments())[0]).toMatchObject({ name: "Leads", audience: { contactTags: ["lead"] } });
    expect((await team.remove("mail-audiences", segment!.id)).status).toBe(204);
    expect(await team.store.listMailSegments()).toEqual([]);
  });

  it("builds the email block by block: every kind keeps what its form says", async () => {
    const id = await create();
    const parent = `${id}:en`;
    for (const type of MAIL_BLOCK_TYPES) {
      const made = await team.save("mail-blocks", { type, place: "end" }, { parent });
      expect(made, type).toMatchObject({ status: 201, body: { id: expect.any(String) } });
      const before = (await blocksOf(id)).find((b) => b.id === made.body.id)!;
      expect((await team.item("mail-blocks", made.body.id, { parent })).sections[0].html, type).toContain("<");
      // Saved as it is: nothing of the block changes.
      expect((await team.save("mail-blocks", {}, { item: made.body.id, parent })).body.message, type).toBe("Saved.");
      const after = (await blocksOf(id)).find((b) => b.id === made.body.id)!;
      const same = (b: MailBlock) => JSON.parse(JSON.stringify({ ...newBlock(type), ...b, text: marksOf(b.text ?? ""), style: b.style ?? {}, src: b.src ?? "", href: b.href ?? "", links: b.links ?? [], ...(b.cards ? { cards: b.cards.map((x) => ({ ...x, image: x.image ?? null })) } : {}) }));
      expect(same(after), type).toEqual(same(before));
    }
  });

  it("writes a block's words, look, lists and picture", async () => {
    const id = await create();
    const parent = `${id}:en`;
    const [, heading, text] = await blocksOf(id);
    await team.save("mail-blocks", { text: "Big news", level: "2", align: "center", color: "#ff5a1f", fontSize: "40", pad0: "30", fullWidth: "on" }, { item: heading!.id, parent });
    expect((await blocksOf(id))[1]).toMatchObject({ text: "Big news", level: 2, style: { align: "center", color: "#FF5A1F", fontSize: 40, padding: [30, 32, 6, 32], fullWidth: true } });
    expect((await team.save("mail-blocks", { color: "red", fontSize: "99" }, { item: heading!.id, parent })).body.errors).toEqual({ color: "A color like #0E0D24.", fontSize: "From 11 to 56." });

    await team.save("mail-blocks", { rich: "Hello **Mona**, see [our site](https://example.com)\n\n- One\n- Two" }, { item: text!.id, parent });
    expect((await blocksOf(id))[2]!.text).toBe('<p>Hello <b>Mona</b>, see <a href="https://example.com">our site</a></p><ul><li>One</li><li>Two</li></ul>');

    const cards = (await team.save("mail-blocks", { type: "cards", place: "start" }, { parent })).body.id;
    expect((await blocksOf(id))[0]!.id).toBe(cards);
    const photo = await team.picture();
    await team.save("mail-blocks", {}, { item: cards, parent, rows: { cards: [{ title: "Pro", text: "Everything", kicker: "New", link: "on", label: "More", url: "https://example.com" }, { title: "Basic", text: "Less" }] }, pictures: { card0: { added: [photo] } } });
    expect((await blocksOf(id))[0]!.cards).toMatchObject([{ title: "Pro", kicker: "New", button: { label: "More", url: "https://example.com" }, image: expect.stringMatching(/\/api\/mail\/image\/[0-9a-f-]+\.png$/) }, { title: "Basic", button: null, image: null }]);

    const image = (await team.save("mail-blocks", { type: "image", place: heading!.id }, { parent })).body.id;
    await team.save("mail-blocks", { alt: "Our shop", width: "300" }, { item: image, parent, pictures: { src: { added: [await team.picture()] } } });
    const uploaded = (await blocksOf(id)).find((b) => b.id === image)!;
    expect(uploaded).toMatchObject({ alt: "Our shop", width: 300, src: expect.stringContaining("/api/mail/image/") });
    await team.save("mail-blocks", { "src.address": "https://example.com/a.png" }, { item: image, parent });
    expect((await blocksOf(id)).find((b) => b.id === image)!.src).toBe("https://example.com/a.png");
    await team.save("mail-blocks", { "src.file": await team.upload("fun.gif", "GIF89a-and-more-bytes") }, { item: image, parent });
    expect((await blocksOf(id)).find((b) => b.id === image)!.src).toMatch(/\.gif$/);
    expect((await team.save("mail-blocks", { "src.file": await team.upload("fun.gif", "not a picture at all") }, { item: image, parent })).body.errors.src).toContain("Use a PNG, JPEG or GIF");
  });

  it("moves, copies and deletes blocks, also inside columns, and undoes", async () => {
    const id = await create();
    const parent = `${id}:en`;
    const order = async () => (await blocksOf(id)).map((b) => b.type);
    expect(await order()).toEqual(["header", "heading", "text", "button"]);
    const text = (await blocksOf(id))[2]!.id;
    await team.call("POST", `content/mail-blocks/items/${text}/move`, { body: { step: "up", parent } });
    expect(await order()).toEqual(["header", "text", "heading", "button"]);
    await team.act("mail-blocks", "duplicate", { id: text, parent });
    await team.remove("mail-blocks", (await blocksOf(id))[0]!.id, { parent });
    expect(await order()).toEqual(["text", "text", "heading", "button"]);

    expect(ids((await team.item("mail-design", "en", { parent: id })).actions)).toContain("undo");
    await team.act("mail-design", "undo", { id: "en", parent: id });
    expect(await order()).toEqual(["header", "text", "text", "heading", "button"]);
    await team.act("mail-design", "undo", { id: "en", parent: id });
    await team.act("mail-design", "redo", { id: "en", parent: id });
    expect(await order()).toEqual(["header", "text", "text", "heading", "button"]);

    const columns = (await team.save("mail-blocks", { type: "columns", place: "end" }, { parent })).body.id;
    await team.save("mail-blocks", { columns: "3" }, { item: columns, parent });
    const page = await team.item("mail-blocks", columns, { parent });
    expect(page.children).toHaveLength(3);
    const inside = page.children[2].to.parent as string;
    expect((await team.form("mail-blocks", { parent: inside })).fields[0].options.map((o: { value: string }) => o.value)).not.toContain("columns");
    const made = await team.save("mail-blocks", { type: "button", place: "start" }, { parent: inside });
    await team.save("mail-blocks", { btnLabel: "Go", btnUrl: "https://example.com" }, { item: made.body.id, parent: inside });
    expect((await blocksOf(id)).at(-1)!.columns![2]![0]).toMatchObject({ type: "button", button: { label: "Go" }, style: { padding: [6, 0, 6, 0] } });
  });

  it("has a version in each language, its look, and its own HTML", async () => {
    const id = await create();
    const opts = { parent: id };
    await team.save("mail-design", { lang: "ar" }, opts);
    expect((await campaign(id)).contents.ar).toMatchObject({ dir: "rtl", mode: "blocks" });
    await team.save("mail-design", { subject: "أهلًا", brand: "#ff5a1f", width: "640", radius: "0", font: "serif" }, { ...opts, item: "ar" });
    expect((await campaign(id)).contents.ar).toMatchObject({ subject: "أهلًا", doc: { theme: { brand: "#FF5A1F", width: 640, radius: 0, font: "serif" } } });
    expect((await team.save("mail-design", { width: "100" }, { ...opts, item: "ar" })).body.errors).toEqual({ width: "From 480 to 720." });
    await team.act("mail-design", "colours", { id: "ar", ...opts });
    expect((await campaign(id)).contents.ar!.doc!.theme).toMatchObject({ brand: "#0E0D24", width: 640 });

    const light = await team.item("mail-design", "ar", opts);
    const dark = await team.item("mail-design", "ar", { ...opts, "pick.look": "dark", "pick.screen": "desktop" });
    expect(light.sections[0].html).toContain('dir="rtl"');
    expect(dark.sections[0].html).toContain("@media all{");
    expect(dark.sections[0].html).toContain("width=760");

    await team.act("mail-design", "html", { id: "ar", ...opts });
    expect((await campaign(id)).contents.ar).toMatchObject({ mode: "html", html: expect.stringContaining("<!DOCTYPE html>") });
    await team.save("mail-design", { html: "<p>Mine</p>" }, { ...opts, item: "ar" });
    expect((await campaign(id)).contents.ar!.html).toBe("<p>Mine</p>");
    await team.act("mail-design", "blocks", { id: "ar", ...opts });
    expect((await campaign(id)).contents.ar!.mode).toBe("blocks");

    expect((await team.item("mail-design", "en", opts)).can_delete).toBe(false);
    expect((await team.remove("mail-design", "ar", opts)).status).toBe(204);
    expect(Object.keys((await campaign(id)).contents)).toEqual(["en"]);

    await team.act("mail-design", "template", { id: "en", ...opts, values: { name: "Ours" } });
    expect(await team.store.listMailTemplates()).toMatchObject([{ name: "Ours" }]);
  });

  it("says what stops it, sends a test, schedules and sends it, and shows the report", async () => {
    const draft = await create();
    const blocked = await team.item("email-campaigns", draft);
    expect(blocked.sections[0].text).toContain("Write a subject.");
    expect(ids(blocked.actions)).not.toContain("send");

    const id = await ready();
    const page = await team.item("email-campaigns", id);
    expect(page.sections[0]).toMatchObject({ tone: "good", text: "Ready to send" });
    expect((await team.act("email-campaigns", "test", { id, values: { emails: "me@example.com", lang: "en" } })).body.message).toContain("Test sent");
    expect(mails.sent).toMatchObject([{ to: "me@example.com", subject: "[Test] Spring is here" }]);

    expect((await team.act("email-campaigns", "schedule", { id, values: { at: "2020-01-01T10:00", zone: "Africa/Cairo" } })).body.errors.at).toBe("Pick a time at least a minute from now.");
    const next = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);
    const scheduled = await team.act("email-campaigns", "schedule", { id, values: { at: `${next}T15:00`, zone: "Europe/Istanbul" } });
    expect(scheduled.body.item.status.label).toBe("Scheduled");
    expect((await campaign(id)).scheduledAt!.toISOString()).toBe(`${next}T12:00:00.000Z`);
    await team.act("email-campaigns", "unschedule", { id });
    expect((await campaign(id)).status).toBe("draft");

    await team.act("email-campaigns", "template", { id, values: { name: "Spring" } });
    const sent = await team.act("email-campaigns", "send", { id });
    expect(sent.body.message).toBe("Sending. The report shows it as it goes.");
    expect(mails.sent.at(-1)).toMatchObject({ to: "lead@example.com", subject: "Spring is here" });
    await team.store.addMailEvent({ campaignId: id, email: "lead@example.com", kind: "open", url: null, at: new Date() });
    await team.store.addMailEvent({ campaignId: id, email: "lead@example.com", kind: "click", url: "https://example.com/offer", at: new Date() });
    const report = await team.item("email-campaigns", id);
    expect(report.can_edit).toBe(false);
    expect(textsOf(report.sections)).toEqual(expect.arrayContaining(["100%", "https://example.com/offer", "Sending runs"]));
    expect(report.sections.some((s: { chart?: unknown }) => s.chart)).toBe(true);
    const people = await team.list("mail-recipients", { parent: id, q: "lina" });
    expect(people.items[0]).toMatchObject({ title: "Lina Lead", status: { label: "Sent" } });
    expect((await team.item("mail-recipients", people.items[0].id, { parent: id })).sections[0].facts.map((f: { value: string }) => f.value)).toContain("lead@example.com");

    const copy = await team.act("email-campaigns", "duplicate", { id });
    const made = copy.body.shows[0].lines[0].to.item;
    expect(await campaign(made)).toMatchObject({ status: "draft" });
    expect((await team.remove("email-campaigns", made)).status).toBe(204);
    expect(await team.store.getMailCampaign(made)).toBeNull();
  });

  it("pauses, resumes, cancels and archives", async () => {
    const id = await ready();
    await team.store.setMailCampaignStatus(id, ["draft"], { status: "sending", startedAt: new Date() });
    await team.act("email-campaigns", "pause", { id });
    expect((await campaign(id)).status).toBe("paused");
    await team.act("email-campaigns", "resume", { id });
    await team.act("email-campaigns", "cancel", { id });
    expect((await campaign(id)).status).toBe("cancelled");
    await team.act("email-campaigns", "archive", { id });
    expect((await team.list("email-campaigns")).items.some((i: { id: string }) => i.id === id)).toBe(false);
    expect((await team.list("email-campaigns", { "pick.show": "archived" })).items[0].id).toBe(id);
    await team.act("email-campaigns", "restore", { id });
    expect((await campaign(id)).archived).toBe(false);
  });

  it("shows the designs, starts a campaign from one and deletes the team's", async () => {
    const id = await create();
    await team.act("email-campaigns", "template", { id, values: { name: "Ours" } });
    const list = await team.list("mail-templates");
    expect(list.items).toHaveLength(MAIL_TEMPLATES.length + 1);
    expect((await team.item("mail-templates", "ready:offer")).sections[0].html).toContain("<table");
    const used = await team.act("mail-templates", "use", { id: "ready:offer" });
    expect(await campaign(used.body.shows[0].lines[0].to.item)).toMatchObject({ name: "Offer with a code" });
    expect((await team.item("mail-templates", "ready:offer")).can_delete).toBe(false);
    await team.remove("mail-templates", list.items[0].id);
    expect(await team.store.listMailTemplates()).toEqual([]);
    expect(MAIL_TEMPLATES.filter((t) => !TEMPLATE_WORDS[t.id]).map((t) => t.id)).toEqual([]);
  });
});

describe("326 contacts and addresses from the phone", () => {
  it("adds, changes, tags, exports and deletes contacts", async () => {
    const wrong = await team.save("mail-contacts", { email: "nope", source: "" });
    expect(wrong.body.errors).toMatchObject({ email: "That isn't an email address.", source: "Choose where you know them from.", agreed: expect.stringContaining("Tick") });
    const id = await contact();
    expect(await team.store.getMailContact(id)).toMatchObject({ email: "lead@example.com", lang: "ar", country: "EG", tags: ["cairo", "lead"], source: "event", sourceNote: "Expo" });
    expect((await team.save("mail-contacts", { agreed: "on", email: "lead@example.com", source: "met" })).body.errors.email).toBe("Already a contact.");
    await team.save("mail-contacts", { company: "New Cafe" }, { item: id });
    expect((await team.store.getMailContact(id))!.company).toBe("New Cafe");

    await team.act("mail-contacts", "tag", { items: [id], values: { tag: "VIP" } });
    expect((await team.store.getMailContact(id))!.tags).toContain("vip");
    await team.act("mail-contacts", "untag", { items: [id], values: { tag: "vip" } });
    expect((await team.list("mail-contacts", { "pick.tag": "lead", q: "lina" })).total).toBe(1);

    const file = await team.call("GET", "content/mail-contacts/files/csv", { query: { "pick.tag": "lead" } });
    expect(file.file!.content.toString()).toContain("lead@example.com");
    const found = await team.act("mail-contacts", "export", { values: { q: "lina" } });
    const to = found.body.shows[0].lines[0].to;
    const searched = await team.call("GET", `content/${to.collection}/items/${encodeURIComponent(to.item)}/files/csv`);
    expect(searched.file!.content.toString()).toContain("lead@example.com");

    const gone = await team.act("mail-contacts", "delete", { items: [id] });
    expect(gone.body.message).toBe("Deleted 1 contacts.");
    expect(await team.store.getMailContact(id)).toBeNull();
  });

  it("checks an import first, then adds the new ones", async () => {
    await contact();
    const form = await team.form("mail-contacts-import");
    const text = "new@example.com, New One, Shop\nlead@example.com, Lina\nbad-address, X";
    const checked = await team.act("mail-contacts-import", "check", { values: { ...form.values, text } });
    expect(checked.body.shows[0].tiles.map((t: { label: string; value: string }) => [t.label, t.value])).toEqual([["Will be added", "1"], ["Already a contact", "1"], ["Problem", "1"]]);
    expect(await team.store.findMailContacts(["new@example.com"])).toEqual([]);
    expect((await team.save("mail-contacts-import", { text }, { single: true })).body.errors.source).toBe("Choose where you know them from.");
    const added = await team.save("mail-contacts-import", { text, source: "customer", agreed: "on", tags: "spring" }, { single: true });
    expect(added.body.message).toMatch(/^Added 1 contacts\. 2 rows weren't added/);
    expect((await team.store.findMailContacts(["new@example.com"]))[0]).toMatchObject({ name: "New One", tags: ["spring"] });

    const file = await team.upload("list.csv", "email,name\ncsv@example.com,Csv");
    const csv = { how: "csv", file, source: "customer", agreed: "on" };
    expect((await team.act("mail-contacts-import", "check", { values: { ...form.values, ...csv } })).body.shows[0].tiles[0].value).toBe("1");
    expect((await team.save("mail-contacts-import", csv, { single: true })).body.message).toBe("Added 1 contacts.");
    expect((await team.save("mail-contacts-import", { how: "csv" }, { single: true })).body.errors.file).toBe("Choose the file.");
  });

  it("keeps an address out of every campaign and allows it again", async () => {
    expect((await team.save("mail-never", { email: "nope" })).body.errors.email).toBe("That isn't an email address.");
    await team.save("mail-never", { email: "out@example.com" });
    await team.store.suppressMail({ email: "gone@example.com", reason: "unsubscribed", campaignId: null, createdAt: new Date() });
    await team.store.suppressMail({ email: "bounce@example.com", reason: "bounced", campaignId: null, createdAt: new Date() });
    expect((await team.list("mail-never", { q: "out@" })).items[0].status.label).toBe("Kept out by the team");
    expect((await team.item("mail-never", "gone@example.com")).actions).toEqual([]);
    await team.act("mail-never", "allow", { id: "bounce@example.com" });
    await team.act("mail-never", "allow", { id: "out@example.com" });
    expect((await team.list("mail-never")).total).toBe(1);
  });
});

describe("326 email campaigns on the phone, whoever asks", () => {
  it("is read by a viewer, without the contacts", async () => {
    team = await teamWith("viewer");
    expect((await team.menu()).items.find((i) => i.id === "email-campaigns")).toMatchObject({ read_only: true, can_add: false });
    expect((await team.call("GET", "content/mail-contacts")).status).toBe(403);
    expect((await team.save("email-campaigns", { source: "blank" }).catch(() => ({ status: 403 }))).status).toBe(403);
  });

  it("keeps an email's text as plain marks, and shows what they can't say as HTML", () => {
    const html = '<p>Hi <b>you</b> and <i>me</i>, <u>now</u><br>2 * 3</p><ol><li>A</li><li><a href="https://example.com">B</a></li></ol>';
    const marks = marksOf(html);
    expect(marks).toBe("Hi **you** and *me*, __now__\n2 \\* 3\n\n1. A\n2. [B](https://example.com)");
    expect(htmlOfMarks(marks)).toBe(html.replace("<br>", "<br />"));
    const styled = '<p style="color:red">Hi</p>';
    expect(marksOf(styled)).toContain("<p style=");
    expect(htmlOfMarks(marksOf(styled))).toContain("color:red");
    expect(htmlOfMarks("<script>alert(1)</script>**x**")).not.toContain("script");
  });

  it("opens in three languages", async () => {
    const id = await ready();
    await team.save("mail-design", { lang: "ar" }, { parent: id });
    for (const type of MAIL_BLOCK_TYPES) await team.save("mail-blocks", { type, place: "end" }, { parent: `${id}:en` });
    const sent = await ready2();
    await team.act("mail-audience", "keep", { parent: id, values: { ...(await team.form("mail-audience", { parent: id })).values, audienceName: "قائمة" } });
    await team.save("mail-never", { email: "out@example.com" });
    const people = (await team.list("mail-recipients", { parent: sent })).items;
    const names = [/^UTC/, /^lead$|^cairo$|^(lead|cairo) \(1\)$/, /^(Starter|Growth|Pro|Business|Studio .*|Plan \d+|Yallapp Studio)$/, /Segoe|Georgia/, /^https:/, "WhatsApp", /^HTML$/];
    await walk(team, ["email-campaigns", "mail-templates", "mail-audiences", "mail-contacts", "mail-never"], { names });
    await walk(team, ["mail-design", "mail-blocks", "mail-recipients", "mail-contacts-export"], {
      names,
      parent: { "mail-design": id, "mail-blocks": `${id}:en`, "mail-recipients": sent },
      items: { "mail-blocks": (await blocksOf(id)).map((b) => b.id), "mail-recipients": people.map((p: { id: string }) => p.id), "mail-contacts-export": [JSON.stringify(["lina", ""])] },
    });
    for (const lang of ["ar", "tr"] as const) {
      team.speak(lang);
      for (const [kind, parent] of [["mail-audience", id], ["mail-contacts-import", undefined]] as const) {
        const form = await team.form(kind, parent ? { parent } : {});
        for (const f of form.fields) if (lang === "ar") expect(f.label, `${kind} ${f.name}`).toMatch(/[\u0600-\u06ff]/);
      }
    }
  });
});

/** Another campaign, sent to the contact that is there. */
async function ready2() {
  const id = await create();
  await team.save("email-campaigns", { "subject.en": "Again" }, { item: id });
  await team.save("mail-audience", { people: "contacts" }, { single: true, parent: id });
  await team.act("email-campaigns", "send", { id });
  return id;
}
