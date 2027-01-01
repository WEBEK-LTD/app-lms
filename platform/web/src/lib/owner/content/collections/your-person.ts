import { cancelAccountDeletionAction, requestAccountDeletionAction, saveAccountCountryAction, setMarketingEmailsAction } from "@/app/actions/account";
import { dismissAnnouncementAction } from "@/app/actions/announcements";
import { approveMoveAction, declineMoveAction } from "@/app/actions/app-moves";
import { deleteAppAction } from "@/app/actions/apps";
import { dismissNoticeAction } from "@/app/actions/billing";
import { cancelTwoStepSetupAction, confirmTwoStepSetupAction, renewRecoveryCodesAction, signOutEverywhereAction, startTwoStepSetupAction, turnOffTwoStepAction } from "@/app/actions/security";
import { markUpdatesReadAction } from "@/app/actions/updates";
import type { DashKey } from "@/i18n/dashboard";
import { COUNTRY_MESSAGES, countryName, countryOptions } from "../../../account/country";
import { DELETION_WAIT_DAYS, deletionRefusal, MESSAGES, REASON_MAX, runningPlans } from "../../../account/deletion";
import { deletionDueAt } from "../../../account/purge";
import { clientBrand } from "../../../agencies/brand";
import { appLabel } from "../../../app/label";
import { APP_RESTORE_DAYS, appDeletionRefusal } from "../../../apps/deletion";
import { moveWaiting } from "../../../apps/move";
import { groupedSecret, otpauthUri } from "../../../auth/totp";
import { twoStepStatus, waitingSecret } from "../../../auth/two-step";
import { signUrl } from "../../../crypto/signed-url";
import type { AppMoveRequest } from "../../../data/types";
import { bellWords, dashboardTextFor } from "../../../dashboard-words";
import { marketingAllowed } from "../../../mailing/consent";
import { encodeQr } from "../../../qr";
import { qrPng } from "../../../qr-png";
import { getPlans } from "../../../settings/platform";
import { loadUpdates } from "../../../updates";
import { itemWords, readerOf } from "../../../updates-view";
import type { FormState } from "../../../forms";
import { day, dayTime, fact, field, joined, saves } from "../build";
import { clientContextOf, redirectedTo } from "../run";
import type { Act, Action, Collection, Content, Section } from "../types";
import { appName, inQuery, line, linkTo, note, ourPagesOf, pill, placeOf, says, words } from "./your-parts";

/**
 * 326 The person and their account (app/dashboard/account): who is signed
 * in, the country, Yallapp's emails, two-step sign-in, signing out
 * everywhere, deleting the account or this app, a move to approve, and the
 * updates from Yallapp. They act on the account, whichever app is open.
 */

const me = (c: Content) => c.owner.user;
const contextOf = (c: Content) => clientContextOf(c.owner, c.app);
/** The password and the code are typed each time and never shown. */
const password = (c: Content, name: string, label: DashKey) => field.secret(name, c.t(label), { required: true });

const details: Collection = {
  id: "account-details",
  icon: "account_circle",
  group: "account",
  permission: "dashboard",
  modern: true,
  page: true,
  label: (c) => c.t("account.title"),
  detail: async (c) => {
    const { access } = c.owner;
    // Read again: the country may have just been saved.
    const client = (await c.store.getClientById(c.owner.client.id)) ?? c.owner.client;
    const user = me(c);
    const member = contextOf(c).member !== null;
    const brand = await clientBrand(c.store, client);
    const allowed = brand ? null : await marketingAllowed(c.store, user.email);
    const country = client.country ?? null;
    return {
      title: user.name,
      subtitle: user.email,
      sections: [
        {
          title: c.t("account.signedInAs"),
          facts: [fact(c.k("Name"), user.name), fact(c.k("Email"), user.email), member ? fact(c.t("phoneAccount.role"), c.t(`team.roles.${access.role}` as DashKey)) : null],
          lines: [
            line(c.t("security.title"), null, { to: { collection: "account-security" } }),
            line(c.t("account.deleteTitle"), null, { to: { collection: "delete-account" } }),
          ],
        },
        {
          title: c.t("account.countryTitle"),
          text: [country ? "" : c.t("account.countryNone"), c.t("account.countryText"), member ? c.k(COUNTRY_MESSAGES.owner) : ""].filter(Boolean).join(" "),
          facts: [fact(c.t("account.countryLabel"), country ? countryName(country, c.lang) : c.t("studioPage.notSet"))],
          actions: member
            ? []
            : [
                {
                  id: "country",
                  label: c.t("account.countryChoose"),
                  fields: [field.select("country", c.t("account.countryLabel"), [...(country ? [] : [{ value: "", label: c.t("account.countryChoose") }]), ...countryOptions(c.lang).map((o) => ({ value: o.code, label: o.name }))], { required: true })],
                  values: { country: country ?? "" },
                },
              ],
        },
        // 92.13 A white-labelled agency's clients get none of Yallapp's own.
        ...(allowed === null
          ? []
          : [
              {
                title: c.t("phoneAccount.marketingTitle"),
                text: `${c.t(allowed ? "phoneAccount.marketingOn" : "phoneAccount.marketingOff")} ${c.t("phoneAccount.marketingText")}`,
                actions: [allowed ? { id: "emails-off", label: c.t("phoneAccount.marketingStop") } : { id: "emails-on", label: c.t("phoneAccount.marketingStart") }],
              },
            ]),
      ],
    };
  },
  acts: {
    country: { action: saves(saveAccountCountryAction) },
    "emails-on": { action: setMarketingEmailsAction, data: (_c, _id, _values, form) => form.set("allowed", "on") },
    "emails-off": { action: setMarketingEmailsAction },
  },
};

// Two-step sign-in

/** The recovery codes an action answered, shown this once. */
const recovery = (c: Content, state: FormState | void): Section[] => {
  const list = (state as { codes?: string[] } | undefined)?.codes ?? [];
  return [note(c.t("security.recoveryText"), "warn", c.t("security.recoveryTitle")), { title: null, facts: [fact(c.t("phoneAccount.recoveryList"), list.join("\n"), "code")] }];
};
const codeField = (c: Content, label: DashKey) => field.text("code", c.t(label), { required: true, max: 24 });

/** Signs out everywhere; the page it goes to is the sign-in, which the phone opens by itself. */
const everywhere = async (_data: FormData, who: Content["owner"]): Promise<FormState> => {
  try {
    await signOutEverywhereAction();
  } catch (error) {
    if (redirectedTo(error) !== "/sign-in") throw error;
  }
  return { ok: true, message: who.t("phoneAccount.signedOut") };
};

const security: Collection = {
  id: "account-security",
  icon: "shield",
  group: "account",
  permission: "dashboard",
  modern: true,
  page: true,
  label: (c) => c.t("security.title"),
  detail: async (c) => {
    const user = me(c);
    const status = await twoStepStatus(c.store, user.id);
    const secret = !status.on && status.waiting ? await waitingSecret(c.store, user.id, c.owner.deps.encryptionKey) : null;
    const setup: Section[] = secret
      ? [
          note(c.t("phoneAccount.setupStarted")),
          { title: null, text: c.t("phoneAccount.openApp"), facts: [fact(c.t("phoneAccount.key"), groupedSecret(secret), "code"), { label: c.t("security.qrLabel"), value: c.t("phoneAccount.qrFile"), file: "qr" }], actions: [{ id: "confirm", label: c.t("security.turnOn"), tone: "primary", fields: [codeField(c, "security.code")] }, { id: "leave", label: c.t("security.cancel") }] },
        ]
      : [];
    const buttons: Action[] = status.on
      ? [
          { id: "codes", label: c.t("security.newCodes"), fields: [field.info("codesText", c.t("security.newCodesText")), codeField(c, "security.appCode")] },
          { id: "off", label: c.t("security.turnOffTitle"), tone: "danger", fields: [field.info("offText", c.t("security.turnOffText")), password(c, "currentPassword", "security.password"), codeField(c, "security.appCode")] },
        ]
      : secret
        ? []
        : [{ id: "start", label: c.t("security.setUp"), tone: "primary" }];
    return {
      title: c.t("security.title"),
      status: pill(c.t(status.on ? "security.badgeOn" : "studioPage.off"), status.on ? "success" : "neutral"),
      sections: [
        { title: null, text: `${c.t("security.intro")}\n\n${status.on ? `${c.t("security.on", { date: day(c, status.enabledAt)! })} ${c.t("security.recoveryLeft", { count: status.recoveryLeft })}` : c.t("security.off")}`, actions: buttons },
        ...setup,
        { title: c.t("security.everywhereTitle"), text: c.t("security.everywhereText"), actions: [{ id: "everywhere", label: c.t("security.everywhere"), tone: "danger", confirm: c.t("phoneAccount.askEverywhere") }] },
      ],
    };
  },
  files: {
    qr: async (c) => {
      const user = me(c);
      const secret = await waitingSecret(c.store, user.id, c.owner.deps.encryptionKey);
      const issuer = (await clientBrand(c.store, c.owner.client))?.name;
      return secret ? { name: "two-step.png", type: "image/png", content: qrPng(encodeQr(otpauthUri(secret, user.email, issuer))) } : null;
    },
  },
  acts: {
    start: { action: says(startTwoStepSetupAction, (_to, who) => ({ ok: true, message: who.t("phoneAccount.setupStarted") })) },
    leave: { action: says(cancelTwoStepSetupAction, (_to, who) => ({ ok: true, message: who.t("phoneAccount.setupLeft") })) },
    confirm: { action: (data) => confirmTwoStepSetupAction({}, data), shows: recovery },
    codes: { action: (data) => renewRecoveryCodesAction({}, data), shows: recovery },
    off: { action: says((data) => turnOffTwoStepAction({}, data), (to, who) => (inQuery(to, "twostep") === "off" ? { ok: true, message: who.t("security.known.turnedOff") } : null)) },
    everywhere: { action: everywhere },
  },
};

// Deleting the account, and this app

const deleteAccount: Collection = {
  id: "delete-account",
  icon: "delete_forever",
  group: "account",
  permission: "dashboard",
  modern: true,
  page: true,
  label: (c) => c.t("account.deleteTitle"),
  detail: async (c) => {
    const context = contextOf(c);
    const [open, ours] = await Promise.all([c.store.getOpenAccountDeletionRequest(c.owner.client.id), ourPagesOf(c)]);
    const refusal = deletionRefusal(context);
    const title = c.t("account.deleteTitle");
    if (open) {
      return {
        title,
        status: pill(c.t("account.pendingTitle"), "warn"),
        sections: [note(c.t("account.pendingText", { date: day(c, open.requestedAt)!, deleteOn: day(c, deletionDueAt(open))! }), "warn", c.t("account.pendingTitle")), ...(refusal ? [] : [{ title: null, actions: [{ id: "cancel", label: c.t("account.cancel"), tone: "primary" as const }] }])],
      };
    }
    if (refusal) return { title, sections: [note(c.k(refusal))] };
    return {
      title,
      actions: [
        {
          id: "ask",
          label: c.t("phoneAccount.deleteAsk"),
          tone: "danger",
          fields: [
            field.email("confirmEmail", c.t("account.confirmEmail"), { required: true, hint: context.user.email }),
            password(c, "password", "account.password"),
            field.long("reason", c.t("account.reason"), { max: REASON_MAX, hint: c.t("account.reasonHint") }),
          ],
        },
      ],
      sections: [
        note(c.t("account.deleteIntro"), "bad"),
        {
          title: c.t("account.whatHappens"),
          lines: [
            line(c.t("account.appsStop")),
            line(c.t("account.dataDeleted")),
            line(c.t("account.teamAccess")),
            line(c.t("account.stores")),
            line(c.t("phoneAccount.keepFiles"), null, { to: { collection: "app-builds" } }),
            ...(runningPlans(context, c.now).length ? [line(c.t("phoneAccount.planEnds"))] : []),
            line(c.t("phoneAccount.kept")),
          ],
          facts: [linkTo(c.t("publishing.storeLinkPrivacy"), ours("/privacy"))],
        },
        { title: null, text: `${c.t("account.when", { days: DELETION_WAIT_DAYS })}\n\n${c.t("phoneAccount.forgot")}` },
      ],
    };
  },
  acts: {
    ask: {
      action: says(saves(requestAccountDeletionAction), (to, who) => (inQuery(to, "deletion") === "requested" ? { ok: true, message: who.t("account.requested", { count: Number(inQuery(to, "phones")) || 0 }) } : null)),
      data: (_c, _id, _values, form) => form.set("from", "account"),
    },
    cancel: { action: says(cancelAccountDeletionAction, (to) => (inQuery(to, "deletion") === "cancelled" ? { ok: true, message: MESSAGES.cancelled } : { message: MESSAGES.noRequest })), data: (_c, _id, _values, form) => form.set("from", "account") },
  },
};

const deleteApp: Collection = {
  id: "delete-app",
  icon: "delete",
  group: "account",
  permission: "apps",
  modern: true,
  page: true,
  label: (c) => c.t("phoneAccount.deleteApp"),
  detail: async (c) => {
    // Gone since the page was asked for: there is nothing left to show.
    if (!(await c.store.getAppById(c.app.id))) return null;
    const app = appName(c);
    const refusal = appDeletionRefusal(contextOf(c));
    return {
      title: c.t("apps.deleteTitle"),
      subtitle: app,
      actions: refusal ? [] : [{ id: "delete", label: c.t("apps.submit"), tone: "danger", fields: [field.text("name", c.t("apps.typeName", { app }), { required: true, max: 200 }), password(c, "password", "apps.password")] }],
      sections: [
        note(c.t("apps.deleteIntro", { app }), "bad"),
        { title: c.t("apps.whatGoes"), lines: [line(c.t("apps.goesNow")), line(c.t("apps.goesData")), line(c.t("phoneAccount.planEnds"))] },
        { title: c.t("apps.whatStays"), lines: [line(c.t("apps.staysStores")), line(words(c, "apps.staysKey"), null, { to: { collection: "app-builds" } })] },
        { title: null, text: c.t("apps.restore", { days: APP_RESTORE_DAYS }) },
        ...(refusal ? [note(c.k(refusal))] : []),
      ],
    };
  },
  acts: {
    delete: {
      action: says(saves(deleteAppAction), (_to, who) => ({ ok: true, message: who.t("phoneAccount.deleted") })),
      data: (c, _id, _values, form) => form.set("appId", c.app.id),
    },
  },
};

// A move of an app or a plan to approve

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Only the owner of the account it leaves, as on its page. */
const mine = (c: Content, r: AppMoveRequest) => r.fromClientId === c.owner.client.id && c.owner.client.userId === c.owner.user.id;
const MOVE_TONE = { waiting: ["phoneAccount.waitingYou", "warn"], done: ["phoneAccount.moved", "success"], declined: ["phoneAccount.declined", "neutral"] } as const;
const moveState = (c: Content, r: AppMoveRequest) => {
  const [text, tone] = moveWaiting(r, c.now) ? MOVE_TONE.waiting : r.resultAppId ? MOVE_TONE.done : r.status === "declined" ? MOVE_TONE.declined : (["phoneAccount.closed", "neutral"] as const);
  return pill(c.t(text), tone);
};
const MOVES_LISTED = 20;
const DECLINE_SECONDS = 60;
const movesOf = async (c: Content) => (await c.store.listAppMoveRequests({ clientId: c.owner.client.id, limit: MOVES_LISTED })).filter((r) => mine(c, r));
const moveEnded = (who: Content["owner"], to: string, name: string, plan: boolean): FormState | null => {
  switch (inQuery(to, "state")) {
    case "approved":
      return { ok: true, message: who.t(plan ? "working.approvedPlan" : "working.approved", { app: name }) };
    case "declined":
      return { ok: true, message: who.t("working.declined") };
    case null:
      return { message: who.t(inQuery(to, "owner") === "no" ? "working.notOwner" : inQuery(to, "link") === "bad" ? "phoneAccount.moveLinkBad" : "working.closed") };
    default:
      return { message: who.t("working.closed") };
  }
};

/** What the answer names: the app that moves, or the one its plan goes to. */
const named = async (c: Content, id: string, form: FormData): Promise<AppMoveRequest | null> => {
  form.set("requestId", id);
  const r = UUID.test(id) ? await c.store.getAppMoveRequest(id) : null;
  if (!r || !mine(c, r) || !moveWaiting(r, c.now)) return null;
  const moved = await c.store.getAppById(r.kind === "plan" && r.toAppId ? r.toAppId : r.appId);
  form.set("app", moved ? appLabel(moved) : "");
  form.set("plan", r.kind === "plan" ? "1" : "");
  return r;
};
/** Approving takes the signed link of the email to the owner, as on the website: being signed in alone isn't enough to give an app away. */
const withLink: Act["data"] = async (c, id, values, form) => {
  await named(c, id, form);
  const link = URL.canParse(values.link ?? "") ? new URL(values.link!) : null;
  form.set("expires", link?.pathname.endsWith(`/${id}`) ? (link.searchParams.get("expires") ?? "") : "");
  form.set("sig", link?.searchParams.get("sig") ?? "");
};
/** Declining moves nothing: its link is signed here, so that one touch stops a move the owner didn't ask for. */
const declining: Act["data"] = async (c, id, _values, form) => {
  const r = await named(c, id, form);
  if (!r) return;
  const url = new URL(signUrl(c.owner.deps.baseUrl, `/dashboard/app-moves/${id}`, {}, c.owner.deps.signingSecret, DECLINE_SECONDS));
  form.set("expires", url.searchParams.get("expires") ?? "");
  form.set("sig", url.searchParams.get("sig") ?? "");
};
const moves = (action: (data: FormData) => Promise<void>) => async (data: FormData, who: Content["owner"]) => says(action, (to) => moveEnded(who, to, String(data.get("app") ?? ""), data.get("plan") === "1"))(data, who);

const appMoves: Collection = {
  id: "app-moves",
  icon: "swap_horiz",
  group: "account",
  permission: "apps",
  modern: true,
  label: (c) => c.t("phoneAccount.moves"),
  empty: (c) => c.t("phoneAccount.noMoves"),
  // Only while there is, or was, one.
  shown: async (c) => (await movesOf(c)).length > 0,
  waits: async (c) => (await movesOf(c)).filter((r) => moveWaiting(r, c.now)).length,
  list: async (c) =>
    Promise.all(
      (await movesOf(c)).map(async (r) => {
        const app = await c.store.getAppById(r.appId);
        return { id: r.id, title: c.t(r.kind === "plan" ? "working.approvePlanTitle" : "working.approveTitle"), subtitle: joined(c, [app ? appLabel(app) : null, dayTime(c, r.createdAt)]), status: moveState(c, r), waiting: moveWaiting(r, c.now) };
      }),
    ),
  detail: async (c, id) => {
    const r = UUID.test(id) ? await c.store.getAppMoveRequest(id) : null;
    if (!r || !mine(c, r)) return null;
    const { store } = c;
    const plan = r.kind === "plan";
    const [app, toApp, toClient, plans] = await Promise.all([store.getAppById(r.appId), r.toAppId ? store.getAppById(r.toAppId) : null, store.getClientById(r.toClientId), getPlans(store)]);
    const toUser = toClient ? await store.getUserById(toClient.userId) : null;
    const from = c.owner.businesses.find((b) => b.client.id === c.owner.client.id)?.owner ?? c.owner.user;
    const open = moveWaiting(r, c.now);
    const name = app ? appLabel(app) : "";
    const toName = toApp ? appLabel(toApp) : "";
    const license = plan && app ? ((await store.getLicenseForApp(r.fromClientId, app.id)) ?? (toApp ? await store.getLicenseForApp(toApp.clientId, toApp.id) : null)) : null;
    const planNamed = (p: string) => (plans as Record<string, { name: string } | undefined>)[p]?.name ?? p;
    const moving = (yes: boolean) => c.t(yes ? "working.moves" : "working.stays");
    return {
      title: c.t(plan ? "working.approvePlanTitle" : "working.approveTitle"),
      subtitle: plan ? toName : name,
      images: [c.asset((plan ? toApp : app)?.iconAssetId)],
      status: moveState(c, r),
      actions: open
        ? [
            { id: "approve", label: c.t(plan ? "working.approvePlan" : "working.approve"), tone: "primary", confirm: `${c.t("phoneAccount.askApprove")} ${c.t("working.safety")}`, fields: [field.url("link", c.t("phoneAccount.moveLink"), { required: true, hint: c.t("phoneAccount.moveLinkHint") })] },
            { id: "decline", label: c.t("working.decline"), tone: "danger", confirm: c.t("phoneAccount.askDecline") },
          ]
        : [],
      sections: [
        { title: null, text: plan ? c.t("working.approvePlanIntro", { member: r.requestedByName, app: name, to: toName }) : c.t("working.approveIntro", { member: r.requestedByName, app: name }) },
        {
          title: null,
          facts: [
            fact(c.t("working.from"), `${from.name} · ${from.email}`),
            toUser ? fact(c.t("working.to"), `${toUser.name} · ${toUser.email}`) : null,
            plan ? null : fact(c.t("working.data"), moving(r.moveData)),
            plan ? null : fact(c.t("working.subscription"), moving(r.moveSubscription)),
            license ? fact(c.t("working.plan"), c.t("working.planUntil", { plan: planNamed(license.plan), date: day(c, license.expiresAt)! })) : null,
            license?.nextPlan && license.nextPlanAt ? fact(c.t("working.plan"), c.t("working.planNext", { plan: planNamed(license.nextPlan), date: day(c, license.nextPlanAt)! })) : null,
          ],
          lines: plan
            ? [line(c.t("working.planLeaves", { app: name })), line(c.t(r.toClientId === r.fromClientId ? "working.planArrives" : "working.planArrivesOther", { app: toName })), line(c.t("working.invoices"))]
            : [line(c.t(r.moveData ? "working.dataMoves" : "working.dataStays")), line(c.t(r.moveSubscription ? "working.subMoves" : "working.subStays")), line(c.t("working.invoices"))],
        },
        ...(open
          ? [note(c.t("working.safety"), "warn"), { title: null, text: `${c.t("working.expires", { minutes: Math.max(1, Math.ceil((r.expiresAt.getTime() - c.now.getTime()) / 60_000)) })} ${c.t("working.orCode")}` }]
          : [note(r.note && !r.resultAppId && r.status !== "declined" ? c.t("working.failed", { note: r.note }) : c.t("working.closed"))]),
      ],
    };
  },
  acts: { approve: { action: moves(approveMoveAction), data: withLink }, decline: { action: moves(declineMoveAction), data: declining } },
};

// Updates from Yallapp

const KIND_TONE = { update: "info", announcement: "info", maintenance: "warn", offer: "success", account: "neutral" } as const;
/** An update's key (`notice:12`) in an address. */
const idOfUpdate = (key: string) => key.replace(":", ".");
const keyOfUpdate = (id: string) => id.replace(".", ":");

async function updatesOf(c: Content) {
  const brand = await clientBrand(c.store, c.owner.client);
  const text = dashboardTextFor(c.lang, brand);
  return { bell: bellWords(text), updates: await loadUpdates(c.store, readerOf(contextOf(c), c.lang), c.now) };
}
/** Plain words of what the team wrote: its marks for bold, titles and links aren't drawn in a page's text. */
const plain = (markdown: string) => markdown.replace(/^#{1,6}\s+/gm, "").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1 ($2)").replace(/(\*\*|__|`)/g, "").replace(/^\s*[*-]\s+/gm, "• ");

const updates: Collection = {
  id: "your-updates",
  icon: "campaign",
  group: "account",
  permission: "dashboard",
  modern: true,
  label: (c) => c.t("nav.updates"),
  empty: (c) => `${c.t("nav.noUpdates")} ${c.t("nav.noUpdatesText")}`,
  waits: async (c) => (await updatesOf(c)).updates.unread,
  filters: async (c) => {
    const { bell, updates: all } = await updatesOf(c);
    const kinds = [...new Set(all.all.map((x) => x.kind))];
    return kinds.length > 1 ? kinds.map((kind) => ({ value: kind, label: bell.kind(kind) })) : [];
  },
  head: async (c) => {
    const { updates: all } = await updatesOf(c);
    if (!all.all.length) return [];
    return [
      {
        title: null,
        text: c.t("nav.updatesText"),
        tiles: [
          { label: c.t("nav.updates"), value: String(all.all.length) },
          { label: c.t("nav.new"), value: String(all.all.filter((x) => x.unread).length) },
          { label: c.t("nav.liveNow"), value: String(all.all.filter((x) => x.current).length) },
        ],
      },
    ];
  },
  tools: async (c) => ((await updatesOf(c)).updates.all.some((x) => x.unread) ? [{ id: "read-all", label: c.t("phoneAccount.markAll") }] : []),
  list: async (c) => {
    const { bell, updates: all } = await updatesOf(c);
    return all.all.map((item) => {
      const shown = itemWords(item, bell);
      return { id: idOfUpdate(item.key), title: shown.title, subtitle: shown.summary, meta: [day(c, item.at), item.app, item.current ? null : c.t("nav.ended")], status: item.unread ? pill(c.t("nav.new"), "accent") : pill(bell.kind(item.kind), KIND_TONE[item.kind]), filters: [item.kind], words: [shown.body] };
    });
  },
  detail: async (c, id) => {
    const { bell, updates: all } = await updatesOf(c);
    const item = all.all.find((x) => x.key === keyOfUpdate(id));
    if (!item) return null;
    const shown = itemWords(item, bell);
    const [kind, key] = item.key.split(":");
    // The overview's banner and notices, closed there from here.
    const notice = kind === "notice" ? (await c.store.listOwnerNotices({ clientId: c.owner.client.id, open: true, limit: 100 })).some((n) => String(n.id) === key) : false;
    const banner = kind === "announcement" && item.current && !(await c.store.listDismissedAnnouncementIds(c.owner.client.id)).includes(key!);
    const to = placeOf(item.linkUrl);
    return {
      title: shown.title,
      subtitle: joined(c, [day(c, item.at), item.app, item.current ? null : c.t("nav.ended")]),
      status: pill(bell.kind(item.kind), KIND_TONE[item.kind]),
      actions: [...(item.unread ? [{ id: "read", label: c.t("phoneAccount.markRead"), tone: "primary" as const }] : []), ...(notice ? [{ id: "close-notice", label: c.t("phoneAccount.close") }] : []), ...(banner ? [{ id: "close-banner", label: c.t("phoneAccount.close") }] : [])],
      sections: [
        { title: null, text: item.kind === "account" ? shown.body : plain(shown.body) },
        ...(to && shown.linkLabel ? [{ title: null, lines: [line(shown.linkLabel, null, { to })] }] : item.linkUrl && /^https?:\/\//.test(item.linkUrl) ? [{ title: null, facts: [linkTo(shown.linkLabel ?? c.t("phoneAccount.link"), item.linkUrl)] }] : []),
      ],
    };
  },
  acts: {
    "read-all": {
      action: async (_data, who) => {
        await markUpdatesReadAction({ all: true });
        return { ok: true, message: who.t("phoneAccount.allRead") };
      },
    },
    read: {
      action: async (data) => {
        await markUpdatesReadAction({ keys: [keyOfUpdate(String(data.get("id") ?? ""))] });
        return { ok: true };
      },
    },
    "close-notice": { action: dismissNoticeAction, permission: "settings", data: (_c, id, _values, form) => form.set("id", keyOfUpdate(id).split(":")[1] ?? "") },
    "close-banner": { action: dismissAnnouncementAction, data: (_c, id, _values, form) => form.set("id", keyOfUpdate(id).split(":")[1] ?? "") },
  },
};

export const PERSON: Collection[] = [details, security, updates, appMoves];
export const DELETING: Collection[] = [deleteApp, deleteAccount];
