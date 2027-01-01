import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import type { Build } from "@/lib/data/types";
import { listDemoApps } from "@/lib/demo/apps";
import { designsSetting } from "@/lib/pages/designs/catalog";
import { liveSetting } from "@/lib/live-activity/settings";
import { reviewsSetting } from "@/lib/reviews/reviews";
import { zip } from "../e2e/zip";
import { YALLA_ITEM_NAMES } from "@/lib/yalla/types";

/** 326 Admin › Content in Yallapp Business: versions, demo apps, designs, the bot's words, reviews and the live activity card. */

let team: Team;
const now = new Date();
beforeEach(async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 200 }));
  team = await teamWith();
});

const PNG = (path: string) => path.endsWith(".png");

describe("326 the plugins' versions from the phone", () => {
  // Larger than one part (2.5 MB): it goes through the same three actions as the page's.
  const lms = (version: string, bytes = 3 * 1024 * 1024) => Buffer.from(zip({ "yalla-lms/yalla-lms.php": `<?php\n/**\n * Plugin Name: Yalla LMS\n * Version: ${version}\n */\n`, "yalla-lms/assets/blob.bin": randomBytes(bytes) }));

  it("uploads one in parts, publishes it, takes it back and deletes the draft", async () => {
    const large = lms("1.4.2", 2_600_000);
    const file = await team.upload("yalla-lms.zip", large);
    const made = await team.save("releases", { product: "yalla_lms", file, version: "1.4.2", testedWp: "6.8", changelog: "- Faster lessons" });
    expect(made.body).toMatchObject({ id: expect.any(String), message: "Version 1.4.2 uploaded as a draft." });
    const id = made.body.id as string;
    const saved = (await team.store.getRelease(id))!;
    expect(saved).toMatchObject({ product: "yalla_lms", version: "1.4.2", requiresWp: "6.0", requiresPhp: "7.4", published: false, size: large.length });
    expect((await getBlobStore().get(saved.blobKey))!.data.equals(large)).toBe(true);
    expect(await team.item("releases", id)).toMatchObject({ title: "Yalla LMS 1.4.2", status: { label: "Draft" }, can_delete: true, can_edit: false });

    const live = await team.act("releases", "publish", { id });
    expect(live.body.item).toMatchObject({ status: { label: "Published" }, can_delete: false });
    const list = await team.list("releases", { filter: "yalla_lms" });
    expect(list.items[0]).toMatchObject({ title: "Yalla LMS 1.4.2", status: { label: "Latest" } });
    expect(list.head[0].tiles).toEqual([expect.objectContaining({ label: "Yalla LMS", value: "1.4.2" })]);
    await walk(team, ["releases"], { names: [...Object.values(YALLA_ITEM_NAMES), /^Yalla/, "SHA-256"] });
    await team.act("releases", "unpublish", { id });
    expect((await team.remove("releases", id)).status).toBe(204);
    expect(await team.store.getRelease(id)).toBeNull();
  });

  it("says what is wrong beside its field", async () => {
    expect((await team.save("releases", { version: "1.0.0", testedWp: "6.8", changelog: "x" })).body.errors.file).toBe("Choose the .zip file.");
    const file = await team.upload("yalla-lms.zip", lms("1.4.2", 64));
    expect((await team.save("releases", { product: "yalla_lms", file, version: "one", testedWp: "6.8", changelog: "x" })).body.errors.version).toBe("Use a version like 0.2.0.");
    team.speak("ar");
    const again = await team.upload("yalla-lms.zip", lms("1.4.2", 64));
    expect((await team.save("releases", { product: "yalla_lms", file: again, version: "1.4.3", testedWp: "6.8", changelog: "x" })).body.errors.version).toBe("إصدار الملف 1.4.2 وليس 1.4.3.");
  });
});

describe("326 the demo apps from the phone", { timeout: 60_000 }, () => {
  it("creates one, starts a build, offers it for download and takes it back", async () => {
    const list = await team.list("demos", { filter: "regular" });
    expect(list.items.every((i: { status: { label: string } }) => i.status.label === "Not created yet")).toBe(true);
    const id = list.items[0].id as string;
    const made = await team.act("demos", "create", { id });
    expect(made.body, JSON.stringify(made.body)).toMatchObject({ message: "Created.", item: { status: { label: "Coming soon on /demo" } } });
    const app = (await listDemoApps(team.store, { fresh: true }))[0]!;
    const refreshed = await team.act("demos", "refresh", { id });
    expect(refreshed.body.message).toBe("Up to date.");

    const build: Build = { id: newId(), number: 1, appId: app.id, clientId: app.clientId, variant: "app", status: "ready", versionName: "1.0.0", versionCode: 1, artifacts: [{ kind: "apk", name: "app.apk", url: "https://files.test/app.apk", size: 10 }], stages: {}, config: {}, message: null, createdAt: now, updatedAt: now, startedAt: now, finishedAt: now } as unknown as Build;
    await team.store.createBuild(build);
    const offered = await team.act("demos", "download", { id, values: { buildId: build.id } });
    expect(offered.body).toMatchObject({ message: "The demo page now offers this build for download.", item: { status: { label: "Download live" } } });
    expect((await team.store.getAppById(app.id))!.demoBuildId).toBe(build.id);
    const none = await team.act("demos", "download", { id, values: { buildId: "" } });
    expect(none.body.message).toContain("Coming soon");
    expect(await team.act("demos", "download", { id, values: { buildId: newId() } })).toMatchObject({ status: 409, body: { message: "Only a ready build with an Android APK can be the download." } });

    const started = await team.act("demos", "build", { id });
    expect(started.body.message).toBe("The build is queued. It shows here, and on the build queue, as it runs.");
    expect(await team.store.listBuildsByApp(app.id, 8)).toHaveLength(2);
    await walk(team, ["demos"], { names: [/^\p{Lu}[\p{L}\d'&. -]+$/u] });
  });

  it("refreshes the chosen ones, and ticks those left the next time", async () => {
    const before = (await team.list("demos")).tools[0];
    expect(before.label).toBe("Create the regular demo apps");
    const ids = before.fields[0].options.map((o: { value: string }) => o.value) as string[];
    expect(JSON.parse(before.values.demos)).toEqual(ids);
    expect((await team.act("demos", "refresh-regular", { values: { demos: "[]" } })).body.errors.demos).toBe("Choose at least one demo app.");
    const two = await team.act("demos", "refresh-regular", { values: { demos: JSON.stringify(ids.slice(0, 2)) } });
    expect(two.body.message).toBe("The demo apps are created and up to date.");
    expect(two.body.shows[0].lines.map((l: { status: { label: string } }) => l.status.label)).toEqual(["Created", "Created"]);
    const after = (await team.list("demos")).tools[0];
    expect(after.confirm).toContain("This puts back the demo's own design");
    expect(JSON.parse(after.values.demos)).toEqual(ids.slice(2));

    // Out of time after one: the rest is said, and still ticked.
    let clock = Date.now();
    const time = vi.spyOn(Date, "now").mockImplementation(() => (clock += 13_000));
    const some = await team.act("demos", "refresh-regular", { values: { demos: JSON.stringify(ids.slice(2, 5)) } });
    time.mockRestore();
    expect(some.body.message).toBe("1 of 3 done. Refresh again to go on with the rest: they're the ones ticked.");
    expect(some.body.shows[0].lines.map((l: { status: { label: string } }) => l.status.label)).toEqual(["Created", "Waiting", "Waiting"]);
    expect(JSON.parse((await team.list("demos")).tools[0].values.demos)).toEqual(ids.slice(3));
  });

  it("builds a demo's second app, its staff's", async () => {
    expect((await team.act("demos", "create", { id: "school" })).body.message).toBe("Created.");
    const page = await team.item("demos", "school");
    expect(textsOf(page).some((t) => t.includes("?app=second"))).toBe(true);
    const started = await team.act("demos", "build-second", { id: "school" });
    expect(started.body.message, JSON.stringify(started.body)).toContain("The build is queued");
    const app = (await listDemoApps(team.store, { fresh: true })).find((a) => a.appType === "school")!;
    expect(await team.store.listBuildsByApp(app.id, 4, "staff")).toHaveLength(1);
  });
});

describe("326 the designs from the phone", () => {
  it("adds one from an app's draft, changes it, deletes it, and hides a built-in one", async () => {
    await team.act("demos", "create", { id: "store" });
    const app = (await listDemoApps(team.store, { fresh: true }))[0]!;
    expect((await team.save("designs", { appId: "none", name: "Stall", description: "Bold." })).body.errors.appId).toContain("No app has this ID");
    const made = await team.save("designs", { appId: app.id, name: "Market stall", description: "Bold colours." });
    expect(made.body, JSON.stringify(made.body)).toMatchObject({ id: expect.stringMatching(/^team-/), message: "Added. Owners of store apps can choose Market stall now." });
    const id = made.body.id as string;
    expect((await team.list("designs", { filter: "team" })).items).toHaveLength(1);
    await team.save("designs", { name: "Corner stall" }, { item: id });
    expect((await designsSetting(team.store, { fresh: true })).custom[0]).toMatchObject({ name: "Corner stall", description: "Bold colours." });

    const built = (await team.list("designs", { filter: "store" })).items[0];
    expect(built.image_url).toMatch(/^https:\/\/yallapp\.test\/design-pictures\//);
    expect((await team.act("designs", "hide", { id: built.id })).body.item).toMatchObject({ status: { label: "Hidden" }, can_edit: false, can_delete: false });
    expect((await designsSetting(team.store, { fresh: true })).hidden).toEqual([built.id]);
    await walk(team, ["designs"], { names: [/^\p{Lu}[\p{L}\d'&. -]+$/u] });
    await team.act("designs", "show", { id: built.id });
    expect((await team.remove("designs", id)).status).toBe(204);
    expect(await designsSetting(team.store, { fresh: true })).toEqual({ custom: [], hidden: [] });
  }, 60_000);
});

describe("326 the bot's dictionary from the phone", () => {
  it("adds, switches and removes phrases, and tries one", async () => {
    const page = await team.item("bot", "answer.yes");
    expect(textsOf(page).some((t) => t.startsWith("Also on: Logo, Website"))).toBe(true);
    const added = await team.act("bot", "add", { id: "answer.yes", values: { lang: "ar-eg", text: "ماشي يا باشا" } });
    expect(added.body.message).toContain("The bot understands it now.");
    expect((await team.store.listBotPhrases())[0]).toMatchObject({ intent: "answer.yes", lang: "ar-eg", kind: "added", createdBy: team.user.email });
    expect((await team.act("bot", "add", { id: "answer.yes", values: { lang: "en", text: " " } })).body.errors.text).toBe("Type the phrase.");

    const off = page.actions.find((a: { id: string }) => a.id === "off");
    const two = off.fields[0].options.slice(0, 2).map((o: { value: string }) => o.value);
    await team.act("bot", "off", { id: "answer.yes", values: { phrases: JSON.stringify(two) } });
    expect((await team.store.listBotPhrases()).filter((p) => p.kind === "off")).toHaveLength(2);
    const on = (await team.item("bot", "answer.yes")).actions.find((a: { id: string }) => a.id === "on");
    await team.act("bot", "on", { id: "answer.yes", values: { phrases: JSON.stringify(on.fields[0].options.map((o: { value: string }) => o.value)) } });
    const mine = (await team.store.listBotPhrases())[0]!;
    const removed = await team.act("bot", "remove", { id: "answer.yes", values: { phrases: JSON.stringify([mine.id]) } });
    expect(removed.body.message).toBe("Removed from the dictionary.");
    expect(await team.store.listBotPhrases()).toEqual([]);

    const tried = await team.act("bot", "try", { values: { tab: "colour", text: "red" } });
    expect(tried.body.shows[0]).toMatchObject({ title: "“red”", text: "Sure: Colour: red." });
    expect((await team.act("bot", "try", { values: { tab: "features", text: "zxqv" } })).body.shows[0].text).toContain("Not understood");
    expect((await team.list("bot", { filter: "colour" })).items).toHaveLength(14);
    await walk(team, ["bot"]);
  });

  it("teaches it what owners typed, or leaves it out", async () => {
    const typed = (text: string, chosenIntent: string | null, step = "kind") => team.store.addBotUnmatched({ step, text, normalized: text, dialect: null, dashLang: "en", chosenIntent, status: "open", mappedIntent: null, createdAt: now, resolvedAt: null, resolvedBy: null } as never);
    await typed("flower corner", "kind.store");
    await typed("flower corner", "kind.store");
    await typed("my shop thing", null);
    await typed("blah", null, "colour");
    const list = await team.list("bot-unmatched", { filter: "open" });
    expect(list.items[0]).toMatchObject({ title: "flower corner", subtitle: "Chosen next: Business: Store" });
    await walk(team, ["bot-unmatched"]);
    const [first, second, third] = list.items.map((i: { id: string }) => i.id) as string[];
    const added = await team.act("bot-unmatched", "add", { id: first });
    expect(added.body).toMatchObject({ message: expect.stringContaining("The bot understands it now."), item: { status: { label: "Added" } } });
    const ids = [second!, third!];
    const shop = list.items.find((i: { title: string }) => i.title === "my shop thing").id as string;
    expect(await team.act("bot-unmatched", "map", { id: shop, values: { intent: "", lang: "en", text: "my shop thing" } })).toMatchObject({ status: 409, body: { message: "Choose one of this question's intents." } });
    await team.act("bot-unmatched", "map", { id: shop, values: { intent: "kind.store", lang: "en", text: "my shop" } });
    expect((await team.store.listBotPhrases()).map((p) => p.text).sort()).toEqual(["flower corner", "my shop"]);
    await team.act("bot-unmatched", "ignore", { id: ids.find((x) => x !== shop) });
    expect((await team.list("bot-unmatched", { filter: "open" })).items).toEqual([]);
    expect((await team.list("bot-unmatched", { filter: "done" })).items).toHaveLength(3);
  });
});

describe("326 the reviews from the phone", () => {
  const review = { name: "Mona K.", role: "Owner", city: "Cairo", rating: "4", text: "The app was ready in two days.", consent: "on" };

  it("adds one with its photo, moves, hides, shows and deletes it, and previews the section", async () => {
    const bad = await team.save("reviews", { ...review, consent: "", source: "google", sourceUrl: "nope" });
    expect(Object.keys(bad.body.errors).sort()).toEqual(["consent", "sourceUrl"]);
    expect(textsOf(await team.item("reviews-preview")).some((t) => t.includes("labelled sample cards"))).toBe(true);
    const first = await team.save("reviews", { ...review, text_ar: "كان التطبيق جاهزًا خلال يومين." }, { pictures: { photo: { added: [await team.picture()] } } });
    expect(first.body, JSON.stringify(first.body)).toMatchObject({ id: expect.any(String), message: "Added Mona K.'s review. It shows on the home page now." });
    const second = await team.save("reviews", { ...review, name: "Ali T.", source: "google", sourceUrl: "https://reviews.example.com/1" });
    const id = first.body.id as string;
    const saved = (await team.store.getSiteReview(id))!;
    expect(saved).toMatchObject({ rating: 4, city: "Cairo", translations: { ar: "كان التطبيق جاهزًا خلال يومين." }, sourceUrl: null, consent: true });
    expect(PNG(saved.photo!)).toBe(true);
    expect((await team.list("reviews")).items[0].image_url).toBe(`https://yallapp.test/api/reviews/photo/${saved.photo}`);

    expect((await team.call("POST", `content/reviews/items/${second.body.id}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await team.store.listSiteReviews()).map((r) => r.name)).toEqual(["Ali T.", "Mona K."]);
    const preview = await team.item("reviews-preview");
    expect(textsOf(preview)).toEqual(expect.arrayContaining(["Ali T. · ★★★★☆", "https://reviews.example.com/1"]));

    const hidden = await team.act("reviews", "hide", { id });
    expect(hidden.body.item.status.label).toBe("Hidden");
    const photo = await team.call("GET", `content/reviews/items/${id}/files/photo`);
    expect(photo.file).toMatchObject({ type: "image/png" });
    await walk(team, ["reviews"], { names: [/^(Starter|Growth|Pro|Business|Plan \d+|Google|Facebook|Trustpilot|Google Play|App Store|Instagram)/, /^Studio /] });
    await team.act("reviews", "show", { id });
    expect((await team.remove("reviews", id)).status).toBe(204);
    expect(await team.store.listSiteReviews()).toHaveLength(1);

    const off = await team.act("reviews", "samples", { values: { samples: "" } });
    expect(off.body.message).toContain("no reviews section");
    expect(await reviewsSetting(team.store, { fresh: true })).toEqual({ samples: false });
    for (const lang of ["en", "ar", "tr"] as const) {
      team.speak(lang);
      expect((await team.item("reviews-preview")).sections.length).toBeGreaterThan(1);
    }
  });
});

describe("326 the live activity card from the phone", () => {
  it("adds a customer who agreed, hides, shows and deletes them, and changes the card", async () => {
    const entry = { firstName: "Ahmed", lastName: "Mansour", plan: "pro", city: "Cairo", country: "EG", agreedOn: new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10) };
    expect((await team.save("live-activity", { ...entry, firstName: "", plan: "" })).body.errors).toMatchObject({ firstName: expect.any(String), plan: "Choose the plan.", consent: expect.any(String) });
    const made = await team.save("live-activity", { ...entry, consent: "on" });
    expect(made.body).toMatchObject({ id: expect.any(String), message: "Ahmed M. added. The card shows them within a minute or two." });
    const id = made.body.id as string;
    expect(await team.store.getLiveActivityEntry(id)).toMatchObject({ firstName: "Ahmed", lastInitial: "M", plan: "pro", country: "EG", createdBy: team.user.email });
    const list = await team.list("live-activity");
    expect(list.items[0]).toMatchObject({ title: "Ahmed M.", status: { label: "Shown" } });
    expect(textsOf(list.head).some((t) => t.includes("Ahmed"))).toBe(true);
    expect((await team.act("live-activity", "hide", { id })).body.item.status.label).toBe("Hidden");
    await walk(team, ["live-activity"], { names: [/^(Starter|Growth|Pro|Business|Plan \d+)$/, /^Studio /] });
    await team.act("live-activity", "show", { id });
    expect((await team.store.getLiveActivityEntry(id))!.hidden).toBe(false);

    const tool = list.tools[0];
    expect(tool.values).toMatchObject({ on: "on", pages: "all", firstDelaySeconds: "8" });
    const wrong = await team.act("live-activity", "settings", { values: { ...tool.values, kinds: "[]", gapSeconds: "1" } });
    expect(wrong.body.errors).toEqual({ kinds: "Choose at least one kind of card, or switch the card off.", gapSeconds: "Pause between cards: a whole number from 5 to 600." });
    await team.act("live-activity", "settings", { values: { ...tool.values, kinds: '["demo","fact"]', pages: "home_pricing" } });
    expect(await liveSetting(team.store, { fresh: true })).toMatchObject({ on: true, kinds: ["demo", "fact"], pages: "home_pricing", gapSeconds: 20 });
    expect((await team.remove("live-activity", id)).status).toBe(204);
    expect(await team.store.listLiveActivityEntries()).toEqual([]);
  });
});

describe("326 who may do what in Content", () => {
  it("lets a viewer read it all and change nothing", async () => {
    team = await teamWith("viewer");
    const menu = (await team.menu()).items;
    for (const id of ["live-activity", "reviews", "demos", "designs", "bot", "releases"]) expect(menu.find((i) => i.id === id), id).toMatchObject({ group: "content", read_only: true, can_add: false });
    for (const [kind, action] of [["reviews", "samples"], ["live-activity", "settings"], ["demos", "refresh-regular"]] as const) {
      expect((await team.list(kind)).tools ?? []).toEqual([]);
      expect((await team.act(kind, action)).status).toBe(403);
    }
    // Trying a phrase changes nothing.
    expect((await team.act("bot", "try", { values: { tab: "colour", text: "blue" } })).status).toBe(200);
    expect((await team.act("bot", "add", { id: "answer.yes", values: { lang: "en", text: "yep yep" } })).status).toBe(403);
  });
});
