import { choosePublishingModeAction, savePublishingChecklistAction, savePublishingListingAction, saveReviewAccountAction } from "@/app/actions/publishing";
import type { DashKey } from "@/i18n/dashboard";
import { formatList } from "@/i18n/format";
import { appLabel } from "../../../app/label";
import { kindOf, suggestedCategories, wordsOf } from "../../../app/kinds";
import { customAppOf } from "../../../custom-apps";
import type { PublishingStatus } from "../../../data/types";
import { courierAppNameOf, hasCourierJobs, secondAppRoleOf } from "../../../delivery/courier-app";
import { reviewNotes } from "../../../delivery/review";
import { deliverySettingsOf } from "../../../delivery/settings";
import { usesYallappFirebase } from "../../../firebase/mode";
import { hasFeature } from "../../../plans";
import { readiness, readyToSubmit, accountDeletionUrl, type ReadyItem } from "../../../publishing/readiness";
import { REJECTION_LINK } from "../../../publishing/review";
import { REVIEW_ACCOUNT_LIMITS, reviewAccountPassword, reviewCodeWho, reviewSignInKind } from "../../../publishing/review-account";
import { reviewSignInNotes } from "../../../publishing/review-mode";
import { reviewNotesFor, suggestedReviewNotes } from "../../../publishing/review-notes";
import { appPublishingEmail } from "../../../publishing/service";
import { publishingStatusIn } from "../../../publishing/status-lang";
import { APP_STORE_CATEGORIES, checklistProgress, CLIENT_STATUS_LABEL, listingMissing, PLAY_CATEGORIES, publishingEventLabel, requestStores, statusTone, stepDone, stepsFor, stepText, STORE_TITLE, trackOf } from "../../../publishing/steps";
import { samplesLeft } from "../../../samples/lists";
import { schoolReviewNotes } from "../../../school/review";
import { loadUniSettings, universityOn } from "../../../university/settings";
import type { OwnerContext } from "../../http";
import { dayTime, fact, field, saves } from "../build";
import type { Collection, Content, Section } from "../types";
import { actingApp } from "./shop-common";
import { appName, line, linkTo, note, ourPagesOf, pill, placeOf, SAMPLES_AT, says, standingOf, steps, toneOf, words, type Standing } from "./your-parts";

/**
 * 326 Publishing (app/dashboard/publishing): who sends the app to the
 * stores, where each store stands, the steps to do, what the stores ask,
 * and the account their reviewers sign in with.
 */

const GROUP: Record<string, string> = { android: "Google Play", ios: "App Store" };
const READY = { ok: ["publishing.ready.stateOk", "success"], missing: ["publishing.ready.stateMissing", "danger"], note: ["publishing.ready.stateNote", "neutral"] } as const;
/** A long text is shown to where the page cuts it. */
const SHORT = 160;

const readyItems = (c: Content, s: Standing, managed: boolean, listing: Parameters<typeof readiness>[0]["listing"]): ReadyItem[] =>
  readiness({ app: c.app, listing, ios: hasFeature(s.info, "ios"), plan: s.info, managed, platformUrl: c.owner.deps.baseUrl });

/** 88.1 What the stores check, with where to fix each. */
function readySection(c: Content, items: ReadyItem[]): Section[] {
  const stopping = items.filter((i) => i.state === "missing").length;
  return [
    note(stopping ? c.t("publishing.ready.notReady", { count: stopping }) : c.t("publishing.ready.allReady"), stopping ? "bad" : "good", c.t("publishing.ready.title")),
    {
      title: null,
      text: c.t("publishing.ready.intro"),
      lines: [...items].sort((a, b) => Number(a.state === "ok") - Number(b.state === "ok")).map((item) => {
        const values = { ...item.values, ...(item.values?.rule ? { rule: c.k(String(item.values.rule)) } : {}), ...(item.items ? { items: formatList(c.lang, item.items.map(c.k)) } : {}) };
        return line(c.t(`publishing.ready.${item.key}` as DashKey), c.t(`publishing.ready.${item.text}` as DashKey, values), { status: pill(c.t(READY[item.state][0]), READY[item.state][1]), ...(item.state === "ok" ? {} : { to: placeOf(item.link) }) });
      }),
    },
  ];
}

/** 201 The links the stores ask for, to copy. */
function storeLinks(c: Content): Section {
  const { app } = c;
  const privacy = app.privacyUrl?.trim();
  const support = app.supportEmail?.trim();
  return {
    title: c.t("publishing.storeLinksTitle"),
    text: c.t("publishing.storeLinksIntro", { app: appName(c) }),
    facts: [fact(c.t("publishing.storeLinkDeletion"), accountDeletionUrl(c.owner.deps.baseUrl, app.id), "code"), fact(c.t("publishing.storeLinkPrivacy"), privacy, "code"), fact(c.t("publishing.storeLinkSupport"), support, "code")],
    lines: [
      line(c.t("publishing.storeLinkDeletion"), c.t("publishing.storeLinkDeletionHint")),
      ...(privacy ? [] : [line(c.t("publishing.storeLinkPrivacy"), words(c, "publishing.storeLinkPrivacyMissing"), { to: { collection: "store-listing" } })]),
      ...(support ? [] : [line(c.t("publishing.storeLinkSupport"), words(c, "publishing.storeLinkSupportMissing"), { to: { collection: "store-listing" } })]),
    ],
  };
}

/** 283.13 Our email to invite, and where in each store. */
const inviteSection = (c: Content, email: string, ios: boolean, self: boolean): Section => ({
  title: c.t("publishing.invite.title"),
  text: c.t(self ? "publishing.invite.textSelf" : "publishing.invite.text"),
  facts: [fact(c.k("Email"), email, "code")],
  lines: [line(words(c, "publishing.invite.play")), ...(ios ? [line(words(c, "publishing.invite.apple"))] : [])],
});

/** The app the button was pressed on, as the page names it. */
const nameOf = (who: OwnerContext) => who.k(appLabel(actingApp()));

const nextPages = (c: Content): Section => ({
  title: null,
  lines: [
    line(c.t("publishing.reviewTitle"), null, { to: { collection: "store-review" } }),
    line(c.t("phonePublish.playKey"), c.t("publishing.auto.title"), { to: { collection: "store-accounts" } }),
    line(c.t("publishing.moreStores"), c.t("publishing.moreStoresYours"), { to: { collection: "more-stores" } }),
    line(c.t("publishing.links"), null, { to: { collection: "app-links" } }),
    line(c.t("downloadPage.title"), null, { to: { collection: "download-page" } }),
  ],
});

/** 62 What the suggested note for the reviewers says, outside English (the note itself stays in English for them). */
function reviewMeaning(c: Content, saved: string | null): string | null {
  if (c.lang === "en") return null;
  const suggested = suggestedReviewNotes(c.app);
  const noteOf = kindOf(c.app).reviewNote ?? (suggested && reviewNotesFor(c.app, saved) === suggested ? suggested : null);
  const meaning = noteOf ? c.k(noteOf) : null;
  return meaning && meaning !== noteOf ? meaning : null;
}

const checklist: Collection = {
  id: "store-checklist",
  icon: "rocket_launch",
  group: "publishing",
  permission: "settings",
  modern: true,
  page: true,
  label: (c) => c.t("publishing.title"),
  detail: async (c) => {
    const { app, store } = c;
    const s = await standingOf(c);
    const paid = s.state === "active";
    const [request, customApp, team, samples, ours] = await Promise.all([store.getPublishingRequest(app.id), customAppOf(store, app), appPublishingEmail(store, app), samplesLeft(store, app), ourPagesOf(c)]);
    const mode = app.publishingMode ?? request?.mode ?? null;
    const ios = hasFeature(s.info, "ios");
    const samplesAt = samples[0] ? SAMPLES_AT[samples[0].list] : null;
    const choice = { managed: { id: "managed", label: c.t("publishing.managed"), confirm: c.t("phonePublish.askManaged") }, self: { id: "self", label: c.t("publishing.self"), confirm: c.t("phonePublish.askSelf") } };
    const top: Section[] = [
      { title: null, text: c.t("publishing.intro", { app: appName(c) }) },
      ...(samples.length ? [note(words(c, "samples.stores", { count: samples.reduce((sum, l) => sum + l.count, 0) }), "warn"), ...(samplesAt ? [{ title: null, lines: [line(c.t("samples.seeThem"), null, { to: { collection: samplesAt } })] }] : [])] : []),
      ...(customApp ? [note(`${c.t("customApps.usesOwn", { name: customApp.name })} ${c.t("customApps.usesOwnLine")}`)] : []),
      ...(s.held ? [note(c.t("phonePublish.trialPublishing"))] : paid ? [] : [note(c.t("phonePublish.publishNeedsPlan"), "warn")]),
    ];
    const passwords = note(words(c, "publishing.passwords").replace(/, ,|،\s*،/, `, ${team.email},`));

    if (!mode || !request || (mode === "managed" && request.mode !== "managed")) {
      return {
        title: c.t("publishing.title"),
        sections: [
          ...top,
          { title: c.t("phonePublish.whoPublishes"), text: c.t("publishing.howQuestion") },
          { title: c.t("publishing.managed"), text: c.t("publishing.managedText"), lines: [line(c.t("publishing.managedPoint1")), line(c.t("publishing.managedPoint2")), line(c.t("publishing.managedPoint3"))], actions: [{ ...choice.managed, tone: "primary" }] },
          { title: c.t("publishing.self"), text: c.t("publishing.selfText"), lines: [line(c.t("publishing.selfPoint1")), line(c.t("publishing.selfPointAuto"))], actions: [choice.self] },
          inviteSection(c, team.email, ios, false),
          passwords,
          storeLinks(c),
          nextPages(c),
        ],
      };
    }

    if (mode === "self") {
      const keys = Boolean(app.googlePlayKeyEncrypted || app.ascPrivateKeyEncrypted);
      return {
        title: c.t("publishing.title"),
        subtitle: c.t("phonePublish.nowSelf"),
        sections: [
          ...top,
          { title: c.t("publishing.selfTitle"), text: c.t("publishing.selfText") },
          {
            title: c.t("studioPage.howItWorks"),
            lines: [
              line(`1. ${words(c, "publishing.selfStep1")}`, null, { to: { collection: "app-builds" } }),
              line(`2. ${words(c, "publishing.selfStep2")}`),
              line(`3. ${words(c, "publishing.selfStep3")}`, null, { to: { collection: "more-stores" } }),
              line(`4. ${words(c, keys ? "publishing.selfStep4Saved" : "publishing.selfStep4None")}`, null, { to: { collection: "store-accounts" } }),
            ],
            facts: [linkTo("Google Play", ours("/guides/google-play")), linkTo("App Store", ours("/guides/app-store"))],
          },
          ...readySection(c, readyItems(c, s, false, null)),
          storeLinks(c),
          nextPages(c),
          { title: c.t("publishing.ratherWe"), text: c.t("publishing.ratherWeText"), actions: [choice.managed] },
          inviteSection(c, team.email, ios, true),
        ],
      };
    }

    // "Publish it for me"
    const events = await store.listPublishingEvents(app.id);
    const progress = checklistProgress(request, app);
    const missing = listingMissing(app, request.listing);
    const suggested = suggestedCategories(app);
    const byYallapp = usesYallappFirebase(app);
    const todo = stepsFor(request);
    const stores = requestStores(request);
    const ready = readyItems(c, s, true, request.listing);
    const live = stores.filter((which) => trackOf(request, which).status === "live").length;
    const rejected = stores.find((which) => trackOf(request, which).status === "rejected" && trackOf(request, which).rejection) ?? null;
    const oursToDo = (id: string) => id === "firebase" && (byYallapp || request.firebaseBy === "team");
    const undone = todo.find((step) => !stepDone(request, step.id, byYallapp) && !oursToDo(step.id)) ?? null;
    const missingItems = formatList(c.lang, missing.map(c.k));
    const next = rejected
      ? note(c.t("publishing.nextRejected", { store: STORE_TITLE[rejected] }), "warn")
      : undone
        ? note(c.t("publishing.nextStep", { step: c.k(undone.title) }))
        : missing.length
          ? note(c.t("publishing.stillMissing", { items: missingItems }))
          : !readyToSubmit(ready)
            ? note(c.t("publishing.ready.notReady", { count: ready.filter((i) => i.state === "missing").length }), "warn")
            : note(c.t(live === stores.length ? "publishing.allLive" : "publishing.teamOnIt"), "good");
    const meaning = reviewMeaning(c, request.listing.reviewNotes);
    const kindNote = kindOf(app).reviewNote;
    const select = (values: readonly string[]) => [{ value: "", label: c.t("publishing.choose") }, ...values.map((value) => ({ value, label: c.k(value) }))];
    const shots = app.phoneScreenshotIds.length + app.iphoneScreenshotIds.length;
    const none = c.t("publishing.missing");
    const full = app.fullDescription;
    return {
      title: c.t("publishing.title"),
      subtitle: c.t("phonePublish.nowManaged"),
      status: progress.complete ? pill(c.t("publishing.allDone"), "success") : null,
      sections: [
        ...top,
        next,
        { title: c.t("publishing.whereStands"), tiles: [{ label: c.t("publishing.whereStands"), value: `${live} / ${stores.length}`, detail: c.t("publishing.liveOn", { live, total: stores.length }) }] },
        ...stores.map((which): Section => {
          const track = trackOf(request, which);
          const why = track.status === "rejected" ? track.rejection : null;
          return {
            title: STORE_TITLE[which],
            text: [
              publishingStatusIn(c.lang, which, track.status).text,
              why ? c.t("publishing.reject.why", { reason: c.t(`publishing.reject.${why}`) }) : null,
              why ? c.t("publishing.reject.whatToDo", { fix: c.t(`publishing.reject.${why}Fix` as DashKey) }) : null,
              track.note ? words(c, "publishing.noteFromTeam", { note: track.note }) : null,
            ]
              .filter(Boolean)
              .join("\n\n"),
            facts: [
              { label: c.t("yalla.status"), value: c.k(CLIENT_STATUS_LABEL[track.status]), tone: toneOf(statusTone(track.status)) },
              fact(c.t("nav.colDate"), track.updatedAt ? c.t("publishing.updated", { date: dayTime(c, track.updatedAt)! }) : c.t("publishing.asked", { date: dayTime(c, request.requestedAt)! })),
              which === "ios" && track.checkedAt && track.storeState ? fact("App Store Connect", c.t("publishing.reject.checked", { date: dayTime(c, track.checkedAt)! })) : null,
              track.status === "live" ? linkTo(c.t("publishing.seeOn", { store: STORE_TITLE[which] }), track.storeUrl) : null,
            ],
            lines: why && placeOf(REJECTION_LINK[why]) ? [line(c.t("publishing.reject.fixIt"), null, { to: placeOf(REJECTION_LINK[why]) })] : [],
          };
        }),
        inviteSection(c, team.email, ios, false),
        {
          title: c.t("publishing.yourSteps"),
          text: `${request.readyAt ? c.t("publishing.progressReady", { done: progress.done, total: progress.total, date: dayTime(c, request.readyAt)! }) : c.t("publishing.progress", { done: progress.done, total: progress.total })} ${c.t("publishing.fees")}`,
          actions: [
            {
              id: "checklist",
              label: c.t("phonePublish.changeSteps"),
              tone: "primary",
              fields: [
                // 136 In Yallapp's Firebase there is nothing to choose: the saved choice stays.
                ...(byYallapp ? [] : [field.select("firebaseBy", c.t("publishing.whoFirebase"), [{ value: "client", label: c.t("publishing.firebaseMe") }, { value: "team", label: c.t("publishing.firebaseYou") }])]),
                field.many("done", c.t("phonePublish.stepsDone"), todo.filter((step) => !oursToDo(step.id)).map((step) => ({ value: step.id, label: c.k(step.title) }))),
              ],
              values: { ...(byYallapp ? {} : { firebaseBy: request.firebaseBy }), done: JSON.stringify(todo.filter((step) => stepDone(request, step.id, byYallapp) && !oursToDo(step.id)).map((step) => step.id)) },
            },
          ],
        },
        ...todo.map((step, i): Section => {
          const byUs = oursToDo(step.id);
          const done = stepDone(request, step.id, byYallapp);
          const at = request.checklist[step.id];
          return {
            title: `${c.t("publishing.stepOf", { number: i + 1, group: step.store === "both" ? c.t("publishing.groupPush") : GROUP[step.store]! })}: ${c.k(step.title)}`,
            text: step.id === "firebase" && byYallapp ? c.t("publishing.firebaseYallapp") : byUs ? c.t("publishing.firebaseTeam") : c.k(stepText(step, team.email)),
            facts: [
              byUs ? { label: c.t("yalla.status"), value: c.t("publishing.weDoThis"), tone: "good" } : { label: c.t("yalla.status"), value: done ? c.t("publishing.done") : c.t("publishing.ready.stateMissing"), tone: done ? "good" : "warn" },
              at ? fact(c.t("nav.colDate"), c.t("publishing.ticked", { date: dayTime(c, at)! })) : null,
              ...(byUs ? [] : step.links.map((link) => linkTo(c.k(link.label), link.href))),
            ],
          };
        }),
        passwords,
        storeLinks(c),
        {
          title: c.t("publishing.listing"),
          text: `${c.t("publishing.listingText")} ${missing.length ? c.t("publishing.stillMissing", { items: missingItems }) : c.t("publishing.listingComplete")}`,
          facts: [
            fact(c.t("publishing.storeName"), app.storeTitle ?? none),
            fact(c.t("publishing.shortDescription"), app.shortDescription ?? none),
            fact(c.t("publishing.fullDescription"), full ? `${full.slice(0, SHORT)}${full.length > SHORT ? "…" : ""}` : none),
            fact(c.t("publishing.supportEmail"), app.supportEmail ?? none),
            fact(c.t("publishing.privacyUrl"), app.privacyUrl ?? none),
            fact(c.t("publishing.screenshots"), c.t(shots ? "publishing.screenshotCount" : "publishing.screenshotNone", { play: app.phoneScreenshotIds.length, apple: app.iphoneScreenshotIds.length })),
            fact(c.t("publishing.playCategory"), request.listing.playCategory ? c.k(request.listing.playCategory) : none),
            fact(c.t("publishing.appleCategory"), request.listing.appStoreCategory ? c.k(request.listing.appStoreCategory) : none),
            fact(c.t("publishing.ratingNotes"), request.listing.contentRatingNotes ?? none),
            fact(c.t("publishing.reviewNotes"), request.listing.reviewNotes),
          ],
          lines: [line(c.t("publishing.editTexts"), null, { to: { collection: "store-listing" } })],
          actions: [
            {
              id: "listing",
              label: c.t("phonePublish.storeDetails"),
              fields: [
                field.select("playCategory", c.t("publishing.playCategory"), select(PLAY_CATEGORIES), { required: true }),
                field.select("appStoreCategory", c.t("publishing.appleCategory"), select(APP_STORE_CATEGORIES), { required: true }),
                field.long("contentRatingNotes", c.t("publishing.ratingNotes"), { required: true, max: 2000, hint: `${c.t("publishing.ratingHint")} (${c.k(wordsOf(app).ratingExample)})` }),
                field.long("reviewNotes", c.t("publishing.reviewNotes"), {
                  max: 2000,
                  hint: [kindNote ? c.t("publishing.reviewHintNote", { note: kindNote }) : c.t("publishing.reviewHint"), c.lang !== "en" ? c.t("publishing.reviewEnglish") : null, meaning ? c.t("publishing.reviewMeaning", { meaning }) : null].filter(Boolean).join(" "),
                }),
              ],
              values: { playCategory: request.listing.playCategory ?? suggested.play, appStoreCategory: request.listing.appStoreCategory ?? suggested.appStore, contentRatingNotes: request.listing.contentRatingNotes ?? "", reviewNotes: reviewNotesFor(app, request.listing.reviewNotes) },
            },
          ],
        },
        ...readySection(c, ready),
        nextPages(c),
        ...(events.length
          ? [
              {
                title: c.t("publishing.history"),
                lines: events.map((e) => line(e.store === "mode" ? c.k(publishingEventLabel(e, "client")) : `${STORE_TITLE[e.store]}: ${c.k(CLIENT_STATUS_LABEL[e.status as PublishingStatus] ?? e.status)}`, [dayTime(c, e.at), e.note].filter(Boolean).join(" · "))),
              },
            ]
          : []),
        { title: null, text: c.t("publishing.changedMind"), actions: [choice.self] },
      ],
    };
  },
  acts: {
    managed: { action: says(choosePublishingModeAction, (to, who) => (to.includes("chosen=") ? { ok: true, message: who.t("phonePublish.nowPublishing", { app: nameOf(who) }) } : null)), data: (_c, _id, _values, form) => form.set("mode", "managed") },
    self: { action: says(choosePublishingModeAction, (to, who) => (to.includes("chosen=") ? { ok: true, message: who.t("publishing.savedSelf", { app: nameOf(who) }) } : null)), data: (_c, _id, _values, form) => form.set("mode", "self") },
    checklist: {
      action: saves(savePublishingChecklistAction),
      data: async (c, _id, _values, form) => {
        if (form.has("firebaseBy")) return;
        const request = await c.store.getPublishingRequest(c.app.id);
        form.set("firebaseBy", request?.firebaseBy ?? "client");
      },
    },
    listing: { action: saves(savePublishingListingAction) },
  },
};


const review: Collection = {
  id: "store-review",
  icon: "verified_user",
  group: "publishing",
  permission: "settings",
  modern: true,
  page: true,
  listed: false,
  label: (c) => c.t("publishing.reviewTitle"),
  detail: async (c) => {
    const { app, store } = c;
    const s = await standingOf(c);
    const kind = reviewSignInKind(app);
    const account = kind === "account" ? (app.hostedSettings?.reviewAccount ?? null) : null;
    const who = kind === "code" ? reviewCodeWho(app) : (account?.username ?? null);
    const secret = secretOf(c);
    const set = who !== null && secret !== null;
    const notes = kind === "code" ? reviewSignInNotes(app, "android", c.now) : (account?.notes ?? null);
    // 104.7, 105.4.7b The notes of a delivery company's or a school's reviewers.
    const delivery = hasCourierJobs(app) ? deliverySettingsOf(await store.getDeliverySettings(app.id)) : null;
    const both = delivery ? reviewNotes(app, delivery) : null;
    const school = app.connector?.kind === "school" ? schoolReviewNotes(app, { university: universityOn(app, s.info, await loadUniSettings(store, app.id)) }) : null;
    const driver = secondAppRoleOf(app) === "driver";
    const listSteps = (key: "publishing.reviewPlaySteps" | "publishing.reviewAppleSteps") => c.t(key).split("|");
    return {
      title: c.t("publishing.reviewTitle"),
      status: pill(c.t(set ? "publishing.ready.stateOk" : "publishing.ready.stateMissing"), set ? "success" : "danger"),
      sections: [
        { title: null, text: c.t("publishing.reviewIntro") },
        ...(kind === "code"
          ? [
              set ? note(c.t("phonePublish.reviewCodeSet", { who: who! }), "good") : note(words(c, "publishing.reviewCodeMissing"), "warn"),
              { title: null, lines: [line(words(c, "publishing.reviewCodeChange"), null, { to: placeOf("/dashboard/app-sign-in") })] },
            ]
          : [
              {
                title: null,
                text: c.t("publishing.reviewAccountText"),
                facts: account ? [fact(c.t("phonePublish.firebaseOn"), c.t("publishing.reviewSaved", { who: account.username, date: dayTime(c, account.savedAt)! }))] : [],
                actions: [
                  {
                    id: "account",
                    label: c.t("phonePublish.setReview"),
                    tone: "primary" as const,
                    fields: [
                      field.text("username", c.t("publishing.reviewUsername"), { required: true, max: REVIEW_ACCOUNT_LIMITS.username }),
                      field.secret("password", c.t("publishing.reviewPassword"), { max: REVIEW_ACCOUNT_LIMITS.password, ...(account ? { hint: c.t("publishing.reviewPasswordSaved") } : { required: true }) }),
                      field.long("notes", c.t("publishing.reviewNotesLabel"), { max: REVIEW_ACCOUNT_LIMITS.notes, hint: c.t("publishing.reviewNotesHint") }),
                    ],
                    values: { username: account?.username ?? "", password: "", notes: account?.notes ?? "" },
                  },
                ],
              },
            ]),
        ...(set
          ? [
              {
                title: c.t("publishing.reviewCopy"),
                facts: [fact(c.t("publishing.reviewUsername"), who, "code"), fact(c.t("publishing.reviewNotesLabel"), notes, "code"), fact(c.t("publishing.reviewDeliveryNotes"), both?.customer ?? school, "code")],
                actions: [{ id: "show", label: c.t("publishing.reviewShow") }],
              },
            ]
          : []),
        ...(set && both?.courier && delivery
          ? [
              {
                title: c.t(driver ? "publishing.reviewDriverTitle" : "publishing.reviewCourierTitle", { name: courierAppNameOf(app, delivery) }),
                text: c.t(driver ? "publishing.reviewDriverText" : "publishing.reviewCourierText"),
                facts: [fact(c.t("publishing.reviewDeliveryNotes"), both.courier, "code")],
              },
            ]
          : []),
        ...(app.publishingMode === "managed" ? [note(c.t("publishing.reviewTeam"), "good")] : []),
        steps(c.t("publishing.reviewPlayTitle"), listSteps("publishing.reviewPlaySteps")),
        steps(c.t("publishing.reviewAppleTitle"), listSteps("publishing.reviewAppleSteps")),
      ],
    };
  },
  acts: {
    account: { action: saves(saveReviewAccountAction) },
    // Shown when asked for, as on the page.
    show: { action: async () => ({ ok: true }), shows: (c) => [{ title: null, facts: [fact(c.t("publishing.reviewPassword"), secretOf(c), "code")] }] },
  },
};

/** What the reviewers type after their name: the fixed code, or the saved password. */
function secretOf(c: Content): string | null {
  const { app } = c;
  if (reviewSignInKind(app) === "code") return reviewCodeWho(app) ? (app.hostedSettings?.reviewCode ?? null) : null;
  const account = app.hostedSettings?.reviewAccount;
  return account ? reviewAccountPassword(app.id, account, c.owner.deps.encryptionKey) : null;
}

export const STORES: Collection[] = [checklist, review];
