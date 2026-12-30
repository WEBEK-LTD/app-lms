import { generateKeyPairSync } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { solidPng } from "./png";

/**
 * Roadmap 14: "Publish it for me" (the client's checklist and listing
 * details, the team's Publishing queue, status emails) and Builds &
 * downloads end to end against the pipeline API: plain failure reasons, Try
 * again, per-file download links signed when clicked, stalled builds.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Rosalind Franklin", email: `rosalind-${suffix}@lab.test`, password: "rosalind-strong-password-1", site: `https://rosalind-${suffix}.lab.test` };
const teamEmail = `publish-team-${suffix}@yallapp.test`;
const pipeline = { authorization: `Bearer ${E2E.pipelineToken}` };
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.141" };
let admin: Page;
let own: Page;
let appId = "";

/** 42 A self-signed RSA certificate in place of Xiaomi's (public: no private key here). */
const XIAOMI_TEST_CERT = `-----BEGIN CERTIFICATE-----
MIICEjCCAXugAwIBAgIUHlpQTLA+hgRV3iFxH987igJ//OwwDQYJKoZIhvcNAQEL
BQAwGjEYMBYGA1UEAwwPZGV2LnhpYW9taS50ZXN0MCAXDTI2MTAxOTA5NTc1NVoY
DzIxMjYwOTI1MDk1NzU1WjAaMRgwFgYDVQQDDA9kZXYueGlhb21pLnRlc3QwgZ8w
DQYJKoZIhvcNAQEBBQADgY0AMIGJAoGBAL1BhJgpRwYblivNVwLUsK5pyzPsZRvO
4i3Ib8t8O4Zq1o7L0bMxOJQV6YFOHSHR43UuimbiXy/RyLr224xED8fpwYCJ7cZk
+vVHEGRyTrLcEjvJavLo6GniSew4tb/bU1Su2wQEAdGIkshVfz8kLF39CghfvZ6q
0StJZthGS4GZAgMBAAGjUzBRMB0GA1UdDgQWBBRLhl8U4NT+Dqz6/zlVk4H39atG
PzAfBgNVHSMEGDAWgBRLhl8U4NT+Dqz6/zlVk4H39atGPzAPBgNVHRMBAf8EBTAD
AQH/MA0GCSqGSIb3DQEBCwUAA4GBAGCdEWMw/aKx/nyD1e9xzG7zOVSDrtYGj0Db
UuHuYtASf4Gra9i/RfiGb98tQgh8rakmexyTg1Xj0fVLgWBXsaikzoWLnbS20OG0
4hx+ugPy88en99mxEpbXcytR7jp6GkMSff9sH5pEgz0WTbq1iXi3CZGu+uWBbgtl
oQVj85FB
-----END CERTIFICATE-----`;

interface SentMail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
}

async function mailsTo(email: string): Promise<SentMail[]> {
  const dir = path.resolve(E2E.mailDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as SentMail));
  return mails.filter((m) => m.to === email).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

async function queued(request: import("@playwright/test").APIRequestContext, version: string) {
  const queue = await (await request.get("/api/v1/builds/queue?limit=100", { headers: pipeline })).json();
  return queue.builds.find((b: { app_id: string; version_name: string }) => b.app_id === appId && b.version_name === version) as { id: string; number: number } | undefined;
}

test.beforeAll(async ({ browser }) => {
  own = await browser.newPage({ extraHTTPHeaders });
  admin = await browser.newPage({ extraHTTPHeaders });
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+90 544 000 00 51");
  await own.getByLabel("Your website (optional)").fill(client.site);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.publishingAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  await own.close();
  await admin.close();
});

test("the team sets the publishing email and activates a Pro client", async () => {
  await admin.goto("/admin/settings/contact");
  const section = admin.getByRole("region", { name: "Publishing service" });
  await section.getByLabel("Publishing team email").fill("not an email");
  await section.getByRole("button", { name: "Save", exact: true }).click();
  await expect(section.getByText("Enter an email address.")).toBeVisible();
  // A visitor's page reads the settings just before: the API keeps that copy for 30 seconds, and the emails it sends
  // the team below (283.11) still go to the address saved here.
  expect((await admin.request.get("/api/site-pixels")).status()).toBe(200);
  await section.getByLabel("Publishing team email").fill(teamEmail);
  await section.getByRole("button", { name: "Save", exact: true }).click();
  await expect(section.getByText("Saved. Clients now see this address")).toBeVisible();

  await admin.goto(`/admin/clients?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  const panel = admin.getByRole("complementary");
  await panel.getByLabel("Plan").selectOption("pro");
  await panel.getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
});

test("the client sets up the app and asks us to publish it", async ({ request }) => {
  await own.goto("/dashboard/app-type");
  await expect(own).toHaveURL(/\/dashboard\/app-type$/);
  await own.getByRole("button", { name: "Continue" }).click();
  await expect(own.getByRole("heading", { name: "Website" })).toBeVisible();
  await own.getByRole("button", { name: "Save & continue" }).click();
  await own.getByLabel("App name").fill("Franklin Lab");
  await own.getByLabel("Name under the app icon").fill("Lab");
  await own.locator("#upload-icon").setInputFiles({ name: "icon.png", mimeType: "image/png", buffer: solidPng(1024, 1024, [30, 80, 60]) });
  await expect(own.getByText("Replace file")).toBeVisible();
  await own.getByRole("button", { name: "Save & continue" }).click();
  await own.getByLabel("Android package name").fill(`com.franklin${suffix}.app`);
  await own.getByLabel("iOS bundle ID").fill(`com.franklin${suffix}.app`);
  await own.getByLabel("Store title").fill("Franklin Lab");
  await own.getByLabel("Short description").fill("Science courses on your phone.");
  await own.getByLabel("Full description").fill("Franklin Lab brings every science course, lesson and quiz to your phone, synced with our website.");
  await own.getByLabel("Support email").fill("help@lab.test");
  await own.getByLabel("Privacy policy URL").fill("https://lab.test/privacy");
  await own.getByRole("button", { name: "Save & continue" }).click();
  // Pro asks for store keys here; instead they ask us to publish.
  await expect(own.getByRole("heading", { name: "Publishing" })).toBeVisible();

  await own.getByRole("navigation", { name: "Dashboard" }).getByRole("link", { name: "Publishing", exact: true }).click();
  await expect(own).toHaveURL(/\/dashboard\/publishing$/);
  await expect(own.getByRole("heading", { name: "Publishing", level: 1 })).toBeVisible();
  await expect(own.getByText(`you invite our team email, ${teamEmail}`)).toBeVisible();
  await own.getByRole("button", { name: "Publish it for me" }).click();
  await expect(own).toHaveURL(/\/dashboard\/publishing\?chosen=managed$/);
  await expect(own.getByText("Thanks! Our team has your request.")).toBeVisible();
  await expect.poll(async () => (await mailsTo(teamEmail)).map((m) => m.subject)).toContain(`Publishing: ${client.name} asked us to publish their app`);

  // No store keys needed now: the setup is complete and the first build is queued.
  appId = await own.getByLabel("Current app").inputValue();
  expect(await queued(request, "1.0.0")).toBeTruthy();
  await own.goto("/dashboard/setup?step=publishing");
  await expect(own.getByText("You asked us to publish your app, so nothing here is required")).toBeVisible();
});

test("the client works through the checklist and the listing details", async () => {
  await own.goto("/dashboard/publishing");
  const steps = own.getByRole("region", { name: "Your steps" });
  // 138 Invited as admin on both stores.
  await expect(steps.getByText(`add ${teamEmail} with the Admin role`)).toBeVisible();
  await expect(steps.getByText(`enter ${teamEmail}. Give it Admin (all permissions)`)).toBeVisible();
  await expect(steps.getByText("An organisation needs a D-U-N-S number")).toBeVisible();
  await expect(steps.getByRole("link", { name: /Google Play Console sign-up/ })).toHaveAttribute("href", "https://play.google.com/console/signup");
  await expect(own.locator("body")).not.toContainText(/password:/i);
  // 283.9 Our team publishes it, so our team connects Google Play too: nothing for the client to make or upload.
  const auto = own.getByRole("region", { name: "Automatic updates on Google Play" });
  await expect(auto).toHaveAttribute("data-play-auto", "team");
  await expect(auto).toContainText("Add our email above to your Google Play account; the rest is on us.");
  // 283.13 The email to invite, on its own card, before the steps.
  const invite = own.getByRole("region", { name: "The email to add in Google Play" });
  await expect(invite.getByText(teamEmail, { exact: true })).toBeVisible();
  await expect(invite.getByRole("button", { name: "Copy" })).toBeVisible();
  await expect(auto.locator("form")).toHaveCount(0);

  for (const title of ["Create your Google Play developer account", "Invite our team to Google Play Console", "Join the Apple Developer Program", "Invite our team to App Store Connect"]) {
    await steps.getByRole("checkbox", { name: `Done: ${title}` }).check();
  }
  await steps.getByRole("radio", { name: "Create it for me" }).check();
  await steps.getByRole("button", { name: "Save checklist" }).click();
  await expect(steps.getByText("Saved. Tick the other steps when they're done.")).toBeVisible();
  await expect(steps.getByText("5 of 6 done")).toBeVisible();

  const listing = own.getByRole("region", { name: "Store listing details" });
  await expect(listing.getByText("Franklin Lab", { exact: true })).toBeVisible();
  // Suggested for an Academy app.
  await expect(listing.getByLabel("Google Play category")).toHaveValue("Education");
  await listing.getByRole("button", { name: "Save listing details" }).click();
  await expect(listing.getByText("Tell us a little about what's in your app")).toBeVisible();
  await listing.getByLabel("For the content rating questions").fill("Science courses for adults. No violence, chat or ads.");
  await listing.getByRole("button", { name: "Save listing details" }).click();
  await expect(listing.getByText("Saved. Everything is ready: our team takes it from here.")).toBeVisible();
  await expect.poll(async () => (await mailsTo(teamEmail)).map((m) => m.subject)).toContain(`Publishing: ${client.name} finished the publishing checklist`);

  // 88.1 Ready to submit: 102 a WordPress app needs the store review account, even with notes for the reviewers; we take the screenshots.
  await own.reload();
  const ready = own.getByRole("region", { name: "Ready to submit?" });
  await expect(ready).toHaveAttribute("data-ready", "no");
  await expect(ready.locator('[data-ready-item="listing"]')).toHaveAttribute("data-state", "ok");
  await expect(ready.locator('[data-ready-item="review"]')).toHaveAttribute("data-state", "missing");
  await expect(ready.locator('[data-ready-item="review"]')).toContainText("Required: Apple and Google turn down apps they can't sign in to.");
  await expect(ready.locator('[data-ready-item="screenshots"]')).toHaveAttribute("data-state", "note");
  await expect(ready.locator('[data-ready-item="ios"]')).toContainText("never shows buy buttons for paid courses");
  const deletion = new URL((await ready.locator("[data-ready-url]").textContent())!);
  expect(deletion.pathname).toBe(`/a/${appId}/delete-account`);
  await listing.getByLabel("For the store reviewers (optional)").fill("Sign in with review@rosalind.test and the code 000000 (review access in the plugin).");
  await listing.getByRole("button", { name: "Save listing details" }).click();
  await expect(listing.getByText(/^Saved/)).toBeVisible();
  await own.reload();
  await expect(ready.locator('[data-ready-item="review"]')).toHaveAttribute("data-state", "missing");

  // 102 The account itself, with the steps for both stores; the password is kept encrypted and shown when asked.
  const review = own.getByRole("region", { name: "Store review account (required)" });
  await expect(review).toContainText("Choose “All or some functionality in my app is restricted”.");
  await expect(review).toContainText("In App Review Information, tick “Sign-in required”.");
  await review.getByRole("button", { name: "Save the review account" }).click();
  await expect(review.getByText("Enter the user name or email the reviewers sign in with.")).toBeVisible();
  await expect(review.getByText("Enter the password of this account.")).toBeVisible();
  await review.getByLabel("User name or email").fill("review@rosalind.test");
  await review.getByLabel("Password", { exact: true }).fill("Review-pass-2026");
  await review.getByLabel("Notes for the reviewers (in English, optional)").fill("Open My courses to see a paid course.");
  await review.getByRole("button", { name: "Save the review account" }).click();
  await expect(review.getByText("Saved. Enter it in Google Play Console and App Store Connect as the steps say.")).toBeVisible();
  await own.reload();
  await expect(review).toHaveAttribute("data-review", "set");
  await expect(review.getByLabel("Password", { exact: true })).toHaveValue("");
  await expect(own.locator("body")).not.toContainText("Review-pass-2026");
  await review.getByRole("button", { name: "Show the password" }).click();
  await expect(review.locator("[data-secret]")).toHaveText("Review-pass-2026");
  await expect(ready).toHaveAttribute("data-ready", "yes");
  await expect(ready.locator('[data-ready-item="review"]')).toContainText("Reviewers sign in with review@rosalind.test");

  // The app's own account deletion page, for Google Play's Data safety form, in the browser's language.
  await own.goto(deletion.pathname);
  await expect(own.getByRole("heading", { level: 1 })).toHaveText("Delete your Franklin Lab account");
  await expect(own.locator("[data-delete-steps]")).toContainText("Choose Delete account and confirm.");
  await expect(own.locator("[data-delete-ask]")).toContainText("Write to");
  const arabic = await own.request.get(deletion.pathname, { headers: { "accept-language": "ar-EG,ar;q=0.9,en;q=0.5" } });
  expect(await arabic.text()).toContain("حذف حسابك في Franklin Lab");

  // The overview shows where it stands.
  await own.goto("/dashboard");
  await expect(own.getByRole("listitem").filter({ hasText: "Google Play" })).toContainText("Waiting for you");
  // 19 The setup counts the step as done, but nothing is live yet: 93.1 the guide waits on our team.
  const guide = own.getByRole("region", { name: "Your first app" });
  await expect(guide.locator('[data-guide-step="publishing"]')).toHaveAttribute("data-state", "done");
  await expect(guide.locator('[data-guide-step="ready"]')).toHaveAttribute("data-state", "done");
  await expect(guide.locator('[data-guide-step="ready"]')).toContainText("Everything the stores check is in place.");
  await expect(guide.locator('[data-guide-step="live"]')).toHaveAttribute("data-state", "waiting");
  await expect(guide.locator('[data-guide-step="live"]')).toContainText("Our team is publishing it for you.");
  // Hidden, the setup card says the same.
  await guide.getByRole("button", { name: "Hide the guide" }).click();
  await expect(own.getByText("Publishing: our team is on it")).toBeVisible();
});

test("the team moves each store along, and the client is emailed", async () => {
  await admin.goto("/admin/publishing");
  // 19 The open requests are counted next to Publishing.
  await expect(admin.getByRole("navigation", { name: "Super admin" }).getByRole("link", { name: /^Publishing \d+ open requests?$/ })).toBeVisible();
  await admin.getByRole("link", { name: "Open Franklin Lab" }).click();
  const card = admin.getByRole("region", { name: `Franklin Lab (${client.name})` });
  await expect(card).toContainText("Client ready");
  await expect(card).toContainText("Firebase project: we create it");
  await expect(card).toContainText("Science courses for adults");
  // 102 The team enters the reviewers' sign-in in both stores.
  await card.getByText("Store review account").click();
  await expect(card.locator("[data-review-sign-in]")).toContainText("review@rosalind.test");
  await expect(card.locator("[data-review-sign-in]")).toContainText("Review-pass-2026");

  await card.getByLabel("Google Play status").selectOption("in_review");
  await card.getByRole("button", { name: "Save Google Play" }).click();
  await expect(card.getByText("Google Play is now “In review”. The client has been emailed.")).toBeVisible();

  await card.getByLabel("App Store status").selectOption("rejected");
  await card.getByRole("button", { name: "Save App Store" }).click();
  await expect(card.getByText("Say why it was rejected")).toBeVisible();
  await card.getByLabel("App Store note to the client").fill("Apple needs a demo phone number to sign in; we added the review number.");
  // 88.3 With the reason from the list, the client sees what it means and where to fix it.
  await card.getByLabel("App Store rejection reason").selectOption("sign_in");
  await card.getByRole("button", { name: "Save App Store" }).click();
  await expect(card.getByText("App Store is now “Rejected”.")).toBeVisible();

  await card.getByLabel("Google Play status").selectOption("live");
  await card.getByRole("button", { name: "Save Google Play" }).click();
  await expect(card.getByText("Add the link to the app's store page.")).toBeVisible();
  await card.getByLabel("Google Play link").fill("https://apps.apple.com/app/id1");
  await card.getByRole("button", { name: "Save Google Play" }).click();
  await expect(card.getByText("A Google Play link starts with https://play.google.com/.")).toBeVisible();
  await card.getByLabel("Google Play link").fill(`https://play.google.com/store/apps/details?id=com.franklin${suffix}.app`);
  await card.getByRole("button", { name: "Save Google Play" }).click();
  await expect(card.getByText("Google Play is now “Live”.")).toBeVisible();

  await card.getByLabel("Team notes (only the team sees these)").fill("Client prefers WhatsApp in the mornings.");
  await card.getByRole("button", { name: "Save notes" }).click();
  await expect(card.getByText("Notes saved.")).toBeVisible();

  // 283.9 On Google Play: the team connects it once, with a key made for this app only; another file isn't taken.
  const updates = card.locator("[data-play-key]");
  await expect(updates).toHaveAttribute("data-play-key", "due");
  await expect(updates).toContainText(`com.franklin${suffix}.app`);
  await updates.getByLabel("Key file (.json)").setInputFiles({ name: "other.json", mimeType: "application/json", buffer: Buffer.from('{"type":"other"}') });
  await updates.getByRole("button", { name: "Connect Google Play" }).click();
  await expect(updates.getByText("This isn't a Google Cloud service account key (JSON).")).toBeVisible();
  // Until then the client waits for our team, with nothing to do.
  await own.goto("/dashboard/publishing");
  await expect(own.getByRole("region", { name: "Automatic updates on Google Play" })).toHaveAttribute("data-play-auto", "team");

  await admin.goto("/admin/audit");
  await expect(admin.getByText("Google Play: In review → Live (Franklin Lab)")).toBeVisible();

  const mails = await mailsTo(client.email);
  const live = mails.find((m) => m.subject === "Franklin Lab on Google Play: Live")!;
  expect(live.text).toContain(`Your app: https://play.google.com/store/apps/details?id=com.franklin${suffix}.app`);
  expect(mails.map((m) => m.subject)).toContain("Franklin Lab on App Store: Rejected");
  const link = /https?:\/\/\S+\/dashboard\/open\/[0-9a-f-]{36}\?to=publishing/.exec(live.text)![0];

  // The email's link opens the app's Publishing page.
  await own.goto(new URL(link).pathname + new URL(link).search);
  await expect(own).toHaveURL(/\/dashboard\/publishing$/);
  // 132.171 Each store is a tile; what its state means, our team's note and its link open in the inspector.
  await expect(own.locator('[data-store-tile="android"]')).toContainText("Live");
  await own.locator('[data-store-tile="android"]').click();
  const play = own.getByRole("region", { name: "Google Play", exact: true });
  await expect(play).toContainText("Live");
  await expect(play.getByRole("link", { name: "See it on Google Play" })).toHaveAttribute("href", /^https:\/\/play\.google\.com\//);
  await own.locator('[data-store-tile="ios"]').click();
  await expect(own.getByRole("region", { name: "App Store" })).toContainText("Apple needs a demo phone number");
  const rejection = own.getByRole("region", { name: "App Store" }).locator('[data-rejection="sign_in"]');
  await expect(rejection).toContainText("Why: The reviewers couldn't sign in to the app.");
  await expect(rejection.getByRole("link", { name: "Fix it" })).toHaveAttribute("href", "/dashboard/app-sign-in");
  expect(mails.find((m) => m.subject === "Franklin Lab on App Store: Rejected")!.text).toContain("What to do: Set a test number or email");
  await expect(own.getByRole("region", { name: "History" })).toContainText("Google Play: Live");
  // The team's own notes never reach the client.
  await expect(own.locator("body")).not.toContainText("WhatsApp in the mornings");
});

test("138 the other Android stores are the client's own, and each app gets one publishing account", async () => {
  const accountA = `publishing-a-${suffix}@yallapp.test`;
  const accountB = `publishing-b-${suffix}@yallapp.test`;
  // Galaxy Store, AppGallery and GetApps: the client publishes there, automatically once connected.
  await own.goto("/dashboard/publishing");
  // 132.140 Folded behind one line.
  await own.locator("summary", { hasText: "More Android stores" }).click();
  const more = own.locator("[data-more-stores-yours]");
  await expect(more).toContainText("are yours to publish on, on every plan");
  await expect(more).toContainText("Xiaomi's app store, on Xiaomi, Redmi and POCO phones.");
  await expect(more.getByRole("link", { name: "Connect your stores" })).toHaveAttribute("href", "/dashboard/publishing/more-stores");
  await expect(own.getByRole("checkbox", { name: /Samsung Galaxy Store/ })).toHaveCount(0);
  await expect(own.locator('[data-store-tile="galaxy"]')).toHaveCount(0);
  await expect(own.getByRole("region", { name: "Your steps" }).getByText("Invite our team to Seller Portal")).toHaveCount(0);

  // The team adds two accounts (the first takes one app).
  await admin.goto("/admin/settings/publishing-accounts");
  const add = admin.getByRole("form", { name: "Add a publishing account" });
  await add.getByLabel("Email").fill("not an email");
  await add.getByRole("button", { name: "Add account" }).click();
  await expect(add.getByText("Enter an email address.")).toBeVisible();
  await add.getByLabel("Email").fill(accountA);
  await add.getByLabel("Apps it takes").fill("1");
  await add.getByRole("button", { name: "Add account" }).click();
  await expect(add.getByText(`${accountA} added.`)).toBeVisible();
  await add.getByLabel("Email").fill(accountB);
  await add.getByRole("button", { name: "Add account" }).click();
  await expect(add.getByText(`${accountB} added.`)).toBeVisible();
  await admin.reload();
  await expect(admin.locator(`[data-publishing-account="${accountB}"]`).getByLabel("Apps it takes")).toHaveValue("50");

  // The app gets its account the first time it's needed: its owner sees only that email, and the account is told.
  await own.goto("/dashboard/publishing");
  await expect(own.getByText(`you invite our team email, ${accountA}`)).toBeVisible();
  // 132.140 A step's how-to is folded.
  const invite = own.getByRole("region", { name: "Your steps" }).getByRole("listitem").filter({ has: own.getByRole("heading", { name: "Invite our team to App Store Connect" }) });
  await invite.getByText("How to do it").click();
  await expect(invite.getByText(`add ${accountA} with the Admin role`)).toBeVisible();
  await expect.poll(async () => (await mailsTo(accountA)).map((m) => m.subject)).toContain("Publishing: Franklin Lab is yours to publish");
  const assigned = (await mailsTo(accountA)).find((m) => m.subject === "Publishing: Franklin Lab is yours to publish")!;
  // Google Play is live already (the team marked it): only the steps still to do.
  expect(assigned.text).not.toContain("Send the app's first Google Play release by hand");
  expect(assigned.text).toContain("Answer App Privacy in App Store Connect for the app's first iPhone version");
  // 136.20 A WordPress site that doesn't relay keeps its own Firebase: no APNs key step for the account.
  expect(assigned.text).not.toContain("APNs");
  await own.reload();
  await expect(own.getByText(`you invite our team email, ${accountA}`)).toBeVisible();

  // Admin › Publishing: the app's account, its one-time steps, and moving it.
  await admin.goto("/admin/publishing");
  await expect(admin.getByRole("row").filter({ hasText: "Franklin Lab" })).toContainText(`Account: ${accountA}`);
  await admin.getByRole("link", { name: "Open Franklin Lab" }).click();
  const card = admin.getByRole("region", { name: `Franklin Lab (${client.name})` });
  const steps = card.getByRole("list", { name: "One-time steps for this app" });
  await expect(steps.locator('[data-account-step="play_first_release"]')).toHaveAttribute("data-state", "done");
  await expect(steps.locator('[data-account-step="app_privacy"]')).toHaveAttribute("data-state", "todo");
  await expect(steps.locator('[data-account-step="apns_key"]')).toHaveCount(0);
  await card.getByLabel("Move to", { exact: true }).selectOption({ label: `${accountB} (0 of 50)` });
  await card.getByRole("button", { name: "Move", exact: true }).click();
  await expect(card.getByText(`Moved to ${accountB}.`)).toBeVisible();
  await own.goto("/dashboard/publishing");
  await expect(own.getByText(`you invite our team email, ${accountB}`)).toBeVisible();
  await expect.poll(async () => (await mailsTo(accountB)).map((m) => m.subject)).toContain("Publishing: Franklin Lab is yours to publish");

  // An account with apps can't be removed; the empty one can. The other is deactivated: it keeps its app and takes no new ones.
  await admin.goto("/admin/settings/publishing-accounts");
  const b = admin.locator(`[data-publishing-account="${accountB}"]`);
  await b.getByRole("button", { name: "Remove account" }).click();
  await expect(b.getByText(`${accountB} has 1 app: move them to another account in Publishing first, or deactivate it so it takes no new ones.`)).toBeVisible();
  await admin.locator(`[data-publishing-account="${accountA}"]`).getByRole("button", { name: "Remove account" }).click();
  // Removed: it leaves the list.
  await expect(admin.locator(`[data-publishing-account="${accountA}"]`)).toHaveCount(0);
  await admin.reload();
  await b.getByLabel("Takes new apps").uncheck();
  await b.getByRole("button", { name: "Save", exact: true }).click();
  await expect(b.getByText(`${accountB} saved.`)).toBeVisible();
  await own.goto("/dashboard/publishing");
  await expect(own.getByText(`you invite our team email, ${accountB}`)).toBeVisible();
});

test("a build that didn't finish says why, and Try again builds the same version", async ({ request }) => {
  const first = (await queued(request, "1.0.0"))!;
  await request.post(`/api/v1/builds/${first.id}/status`, { headers: pipeline, data: { status: "building", stages: { android: "running" }, log_url: "https://github.com/WEBEK-LTD/app-lms/actions/runs/7" } });
  await request.post(`/api/v1/builds/${first.id}/status`, { headers: pipeline, data: { status: "failed", stages: { android: "failed" }, message: "The Android app couldn't be built." } });

  await own.goto("/dashboard/builds");
  const current = own.getByRole("region", { name: "Build #1 · App version 1.0.0" });
  await expect(current).toContainText("Didn't finish");
  await expect(current).toContainText("The Android app couldn't be built.");
  await expect(current).toContainText("Started");
  // The CI log is private: the client doesn't get a link to it.
  await expect(own.getByRole("link", { name: "View log" })).toHaveCount(0);
  await expect(own.getByRole("textbox", { name: "App version" })).toHaveValue("1.0.0");
  await expect.poll(async () => (await mailsTo(client.email)).map((m) => m.subject)).toContain("Franklin Lab: build #1 didn't finish");
  const team = await mailsTo(E2E.publishingAdminEmail);
  expect(team.find((m) => m.subject === "Build problem: Franklin Lab #1")?.text).toContain("actions/runs/7");

  // 93.3 Where the client works: the overview lists it, the menu counts it, and its link goes to the fix.
  await own.goto("/dashboard");
  const problems = own.getByRole("region", { name: "Needs your attention" });
  await expect(problems.locator('[data-problem="build"]')).toHaveText(/Build #1 didn't finish\./);
  await expect(own.locator('[data-nav-badge]').first()).toBeVisible();
  await problems.getByRole("link", { name: "Fix: Build #1 didn't finish." }).click();
  await expect(own).toHaveURL(/\/dashboard\/builds$/);

  await current.getByRole("button", { name: "Try again" }).click();
  await expect(own.getByText("Build #2 is queued.")).toBeVisible();
  await expect(own.getByRole("heading", { name: "Build #2 · App version 1.0.0" })).toBeVisible();
  await expect(own.getByRole("button", { name: "Start new build" })).toBeDisabled();
  // The new build is running: the problem is gone.
  await own.goto("/dashboard");
  await expect(own.locator('[data-problem="build"]')).toHaveCount(0);
});

test("downloads appear only for files the build has, and are signed when clicked", async ({ request }) => {
  const second = (await queued(request, "1.0.0"))!;
  expect(second.number).toBe(2);
  await request.post(`/api/v1/builds/${second.id}/status`, {
    headers: pipeline,
    data: {
      status: "ready",
      stages: { android: "done", upload_play: "failed" },
      // What the build job says (build/scripts/android.sh).
      message:
        "Your Android app is ready, but the upload to Google Play didn't work. Google Play needs the first version uploaded by hand in Play Console; after that, uploads are automatic. Download the App Bundle below and see the Google Play guide.",
      artifacts: [
        { kind: "apk", url: `https://files.yallapp.com.tr/builds/${second.id}/app-release.apk` },
        { kind: "aab", url: `https://files.yallapp.com.tr/builds/${second.id}/app-release.aab` },
      ],
    },
  });
  await own.goto("/dashboard/builds");
  await expect(own.getByRole("heading", { name: "Files from build #2 (version 1.0.0)" })).toBeVisible();
  // 283.11 Our team publishes this app and was told: the client reads that, not what to do about the upload.
  await expect(own.getByText("Your Android app is ready. Our team has been told and uploads this version to Google Play for you: nothing for you to do.")).toBeVisible();
  await expect(own.locator("body")).not.toContainText("the upload to Google Play didn't work");
  const aab = own.getByRole("link", { name: "Download Android App Bundle (.aab)" });
  await expect(aab).toHaveAttribute("href", `/api/dashboard/builds/${second.id}/files/aab`);
  const signed = await own.request.get(`/api/dashboard/builds/${second.id}/files/aab`, { maxRedirects: 0 });
  expect(signed.status()).toBe(303);
  expect(signed.headers()["location"]).toMatch(new RegExp(`^https://files\\.yallapp\\.com\\.tr/builds/${second.id}/app-release\\.aab\\?expires=\\d+&sig=[0-9a-f]{64}$`));
  // No iOS app in this build, and the reason says what to do.
  await expect(own.locator('[data-file="ipa"]')).toContainText("iOS build (.ipa)");
  await expect(own.getByText("Add your App Store Connect key in App setup › Publishing to get the iOS app")).toBeVisible();
  // A file the build doesn't have goes back to the page with a notice.
  await own.goto(`/api/dashboard/builds/${second.id}/files/ipa`);
  await expect(own).toHaveURL(/\/dashboard\/builds\?download=unavailable$/);
  await expect(own.getByText("That file isn't available to download right now.")).toBeVisible();
  // Someone else (signed out) gets nothing.
  expect((await request.get(`/api/dashboard/builds/${second.id}/files/aab`, { maxRedirects: 0 })).headers()["location"]).toMatch(/\/sign-in$/);
  // The new version suggestion follows the ready build.
  await expect(own.getByRole("textbox", { name: "App version" })).toHaveValue("1.0.1");
  await expect.poll(async () => (await mailsTo(client.email)).map((m) => m.subject)).toContain("Franklin Lab: build #2 is ready");
});

test("283.11 a version that didn't reach Google Play waits for our team, until it's sent by hand", async () => {
  await expect.poll(async () => (await mailsTo(teamEmail)).map((m) => m.subject).join("\n")).toContain("has a new version, 1.0.0, that didn't reach Google Play (the upload failed)");
  await admin.goto("/admin/publishing");
  const waiting = admin.getByRole("region", { name: /^To send on Google Play/ }).getByRole("listitem").filter({ hasText: "Franklin Lab" });
  await expect(waiting).toHaveAttribute("data-play-wait", "failed");
  await expect(waiting).toContainText("The upload failed.");
  await expect(waiting.getByRole("link", { name: "Download the file (Franklin Lab, 1.0.0)" })).toHaveAttribute("href", /^\/api\/admin\/builds\/[0-9a-f-]{36}\/files\/aab$/);
  // Asked first: pressed by mistake, nothing changes.
  const sent = waiting.getByRole("button", { name: "Sent to Google Play (Franklin Lab, 1.0.0)" });
  admin.once("dialog", (dialog) => void dialog.dismiss());
  await sent.click();
  await admin.reload();
  await expect(waiting).toHaveCount(1);
  admin.once("dialog", (dialog) => void dialog.accept());
  await sent.click();
  await expect(waiting).toHaveCount(0);
  await admin.goto("/admin/audit");
  await expect(admin.getByText("Google Play: sent version 1.0.0 by hand (Franklin Lab)")).toBeVisible();
  // For the client the upload is done.
  await own.goto("/dashboard/builds");
  await expect(own.getByRole("listitem").filter({ hasText: "Upload to Google Play" }).first()).toContainText("(done)");
  await expect(own.getByText("Our team has been told and uploads this version")).toHaveCount(0);
});

test("the team closes a build that stopped, and the client can start again", async () => {
  await own.goto("/dashboard/builds");
  await own.getByRole("button", { name: "Start new build" }).click();
  await expect(own.getByText("Build #3 is queued.")).toBeVisible();

  await admin.goto("/admin/builds?status=queued");
  await admin.getByRole("button", { name: "Mark as not finished (build #3 of Franklin Lab)" }).click();
  await expect(admin).toHaveURL(/\/admin\/builds\?status=failed$/);
  const row = admin.getByRole("row").filter({ hasText: "Franklin Lab" }).filter({ hasText: "#3" });
  await expect(row).toContainText("This build stopped without finishing");

  await own.goto("/dashboard/builds");
  await expect(own.getByRole("region", { name: "Build #3 · App version 1.0.1" })).toContainText("Didn't finish");
  await expect(own.getByRole("button", { name: "Start new build" })).toBeEnabled();
  await expect(own.getByRole("textbox", { name: "App version" })).toHaveValue("1.0.1");
  // 316 The history: the last build that worked and the last that didn't (132.172 a build's times in its inspector); all of
  // them in the team's queue.
  const history = own.getByRole("region", { name: "Build history" });
  await expect(history.getByRole("listitem")).toHaveCount(2);
  await expect(history.getByRole("listitem").first()).toContainText("Didn't finish");
  await expect(history.locator('[data-build="2"]')).toHaveAttribute("data-result", "ok");
  await history.getByRole("listitem").first().getByRole("button", { name: /^#3/ }).click();
  await expect(own.locator('[data-inspector-build="3"]')).toContainText("Queued");
});

test("publishing yourself after all tells the team, and the setup's Publishing step asks us again", async () => {
  await own.goto("/dashboard/publishing");
  await own.getByRole("button", { name: "I'll publish it myself" }).click();
  await expect(own.getByText("Saved: you publish Franklin Lab yourself.")).toBeVisible();
  // 283.7 Now Google Play is the client's to connect: the key's steps, and a file that isn't a key.
  const auto = own.getByRole("region", { name: "Automatic updates on Google Play" });
  await expect(auto).toHaveAttribute("data-play-auto", /^(connect|first)$/);
  await auto.getByLabel("Key file (.json)").setInputFiles({ name: "other.json", mimeType: "application/json", buffer: Buffer.from('{"type":"other"}') });
  await auto.getByRole("button", { name: "Connect Google Play" }).click();
  await expect(auto.getByText("This isn't a Google Cloud service account key (JSON).")).toBeVisible();
  await expect.poll(async () => (await mailsTo(teamEmail)).map((m) => m.subject)).toContain(`Publishing: ${client.name} will publish their app themselves`);
  await admin.goto("/admin/publishing");
  await expect(admin.getByRole("link", { name: "Open Franklin Lab" })).toHaveCount(0);

  // 19 The same choice in the setup: "Publish it for me" needs no store keys.
  await own.goto("/dashboard/setup?step=publishing");
  await expect(own.getByRole("radio", { name: /I'll publish it myself/ })).toBeChecked();
  await own.getByRole("button", { name: "Save & finish" }).click();
  await expect(own.getByText("Add your Google Play key, your App Store Connect key, or both. Or choose “Publish it for me”.")).toBeVisible();
  await own.getByRole("radio", { name: /Publish it for me/ }).check();
  await expect(own.getByText("No store keys needed.")).toBeVisible();
  await own.getByRole("button", { name: "Save & finish" }).click();
  await expect(own).toHaveURL(/\/dashboard\/builds/);
  await expect
    .poll(async () => (await mailsTo(teamEmail)).filter((m) => m.subject === `Publishing: ${client.name} asked us to publish their app`).length)
    .toBe(2);

  await admin.goto("/admin/publishing");
  await admin.getByRole("link", { name: "Open Franklin Lab" }).click();
  const card = admin.getByRole("region", { name: `Franklin Lab (${client.name})` });
  await card.locator("summary").filter({ hasText: "History" }).click();
  await expect(card).toContainText("Will publish the app themselves");
  await expect(card).toContainText("Asked us to publish the app");
  await own.goto("/dashboard/publishing");
  await expect(own.getByRole("region", { name: "History" })).toContainText("You chose to publish your app yourself");
});

test("35, 36, 42 More Android stores: Galaxy Store and Xiaomi GetApps keys and Huawei push reach the next build", async ({ request }) => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
  const androidPackage = `com.franklin${suffix}.app`;
  await own.goto("/dashboard/publishing/more-stores");
  await expect(own.getByRole("heading", { name: "More Android stores", level: 1 })).toBeVisible();
  // 138 The client's own stores, on every plan: connected once, every new version goes there by itself.
  await expect(own.locator("[data-more-stores-benefit]")).toContainText("connect your Galaxy Store, AppGallery or GetApps account below once, and every new version goes there by itself");
  await expect(own.getByText("you don't need to add anything here")).toHaveCount(0);

  const galaxy = own.getByRole("region", { name: "Samsung Galaxy Store" });
  await galaxy.getByLabel("Content ID").fill("12");
  await galaxy.getByLabel("Service account ID").fill("sa-franklin-01");
  await galaxy.getByLabel("Private key", { exact: true }).fill("not a key");
  await galaxy.getByRole("button", { name: "Save Galaxy Store keys" }).click();
  await expect(galaxy.getByText("The content ID is the number Seller Portal shows for your app")).toBeVisible();
  await expect(galaxy.getByText("This isn't the service account's private key.")).toBeVisible();
  await galaxy.getByLabel("Content ID").fill("000001234567");
  await galaxy.getByLabel("Private key", { exact: true }).fill(privateKey);
  await galaxy.getByRole("button", { name: "Save Galaxy Store keys" }).click();
  await expect(galaxy.getByText("Saved. Every new build is uploaded to Galaxy Store and sent for review.")).toBeVisible();
  await own.reload();
  await expect(galaxy.getByText("Galaxy Store keys saved")).toBeVisible();
  // The key is never shown again.
  await expect(own.locator("body")).not.toContainText("BEGIN PRIVATE KEY-----M");

  const huawei = own.getByRole("region", { name: "Huawei AppGallery" });
  const agconnect = (pkg: string) => ({
    name: "agconnect-services.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ client: { app_id: "104123456", package_name: pkg }, app_info: { app_id: "104123456", package_name: pkg } })),
  });
  await huawei.getByLabel("agconnect-services.json").setInputFiles(agconnect("com.someone.else"));
  await huawei.getByRole("button", { name: "Save Huawei settings" }).click();
  await expect(huawei.getByText(`This file is for com.someone.else, not ${androidPackage}.`)).toBeVisible();
  await huawei.getByLabel("agconnect-services.json").setInputFiles(agconnect(androidPackage));
  await huawei.getByLabel("App secret").fill("0123456789abcdef0123456789abcdef");
  await huawei.getByRole("button", { name: "Save Huawei settings" }).click();
  await expect(huawei.getByText("Saved. Your next build includes Huawei push.")).toBeVisible();
  await own.reload();
  await expect(huawei.getByText("agconnect-services.json saved")).toBeVisible();
  await expect(huawei.getByLabel("App ID")).toHaveAttribute("placeholder", "104123456");

  // 42 Xiaomi GetApps: a key that isn't a certificate is refused, then the keys and what's new.
  const xiaomi = own.getByRole("region", { name: "Xiaomi GetApps" });
  await xiaomi.getByLabel("Developer account email").fill("rosalind");
  await xiaomi.getByLabel("API private key").fill("xiaomi-api-key-0123456789");
  await xiaomi.getByLabel("Public certificate").setInputFiles({ name: "dev.api.public.cer", mimeType: "application/x-x509-ca-cert", buffer: Buffer.from(privateKey) });
  await xiaomi.getByRole("button", { name: "Save Xiaomi GetApps keys" }).click();
  await expect(xiaomi.getByText("Enter the email you sign in to the Xiaomi developer platform with.")).toBeVisible();
  await expect(xiaomi.getByText("This isn't Xiaomi's public certificate.")).toBeVisible();
  await xiaomi.getByLabel("Developer account email").fill("rosalind@lab.test");
  await xiaomi.getByLabel("API private key").fill("xiaomi-api-key-0123456789");
  await xiaomi.getByLabel("Public certificate").setInputFiles({ name: "dev.api.public.cer", mimeType: "application/x-x509-ca-cert", buffer: Buffer.from(XIAOMI_TEST_CERT) });
  await xiaomi.getByLabel(/What's new/).fill("New lab sessions every week.");
  await xiaomi.getByRole("button", { name: "Save Xiaomi GetApps keys" }).click();
  await expect(xiaomi.getByText("Saved. Every new build is uploaded to Xiaomi GetApps and sent for review.")).toBeVisible();
  await own.reload();
  await expect(xiaomi.getByText("Xiaomi GetApps keys saved")).toBeVisible();
  await expect(xiaomi.getByLabel(/What's new/)).toHaveValue("New lab sessions every week.");
  await expect(own.locator("body")).not.toContainText("xiaomi-api-key-0123456789");

  // A new build: its config has the Huawei file, its keys the Galaxy Store ones.
  const queue = async () =>
    ((await (await request.get("/api/v1/builds/queue?limit=100", { headers: pipeline })).json()).builds as { id: string; app_id: string; stages: Record<string, string> }[]).filter(
      (b) => b.app_id === appId,
    );
  for (const old of await queue()) {
    await request.post(`/api/v1/builds/${old.id}/status`, { headers: pipeline, data: { status: "failed", stages: { android: "failed" } } });
  }
  await own.goto("/dashboard/builds");
  await own.getByRole("button", { name: "Start new build" }).click();
  await expect(own.getByText(/Build #\d+ is queued\./)).toBeVisible();
  await expect(own.getByText("Upload to Galaxy Store").first()).toBeVisible();
  const [build] = await queue();
  expect(build!.stages).toMatchObject({ upload_galaxy: "pending", upload_appgallery: "skipped", upload_xiaomi: "pending" });
  await request.post(`/api/v1/builds/${build!.id}/status`, { headers: pipeline, data: { status: "building" } });
  const config = await (await request.get(`/api/v1/builds/${build!.id}/config`, { headers: pipeline })).json();
  expect(config.huawei.agconnect_config_url).toMatch(/\/api\/v1\/assets\/[0-9a-f-]{36}$/);
  const file = await (await request.get(new URL(config.huawei.agconnect_config_url).pathname)).json();
  expect(file.app_info.package_name).toBe(androidPackage);
  const keys = await (await request.get(`/api/v1/builds/${build!.id}/secrets`, { headers: pipeline })).json();
  expect(keys.galaxy_store).toEqual({ content_id: "000001234567", service_account_id: "sa-franklin-01", private_key: privateKey.trim() });
  expect(keys.huawei_appgallery).toBeNull();
  expect(keys.xiaomi_getapps).toEqual({
    user_name: "rosalind@lab.test",
    password: "xiaomi-api-key-0123456789",
    public_certificate: XIAOMI_TEST_CERT,
    release_notes: "New lab sessions every week.",
  });

  // The pipeline reports the uploads: Xiaomi's didn't work, in plain words.
  const xiaomiFailed = "The upload to Xiaomi GetApps didn't work. Xiaomi GetApps needs the first version submitted by hand in Xiaomi's developer console.";
  await request.post(`/api/v1/builds/${build!.id}/status`, {
    headers: pipeline,
    data: { status: "ready", stages: { android: "done", upload_galaxy: "done", upload_xiaomi: "failed" }, message: xiaomiFailed },
  });
  await own.goto("/dashboard/builds");
  await expect(own.getByText("Upload to Galaxy Store").first()).toBeVisible();
  await expect(own.getByText("Upload to Xiaomi GetApps").first()).toBeVisible();
  await expect(own.getByText(xiaomiFailed).first()).toBeVisible();
});
