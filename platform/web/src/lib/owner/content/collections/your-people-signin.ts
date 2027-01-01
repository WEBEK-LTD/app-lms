import {
  removeAppWhatsappAction,
  replaceSigningKeyAction,
  resendWebhookAction,
  saveAppMailAction,
  saveAppSignInAction,
  saveAppWhatsappAction,
  saveSignInMethodsAction,
  saveSignInProviderAction,
  saveStudioSignInAction,
  testAppMailAction,
  testAppWhatsappAction,
  testTokenAction,
} from "@/app/actions/app-sign-in";
import { checkApiAction } from "@/app/actions/dashboard";
import type { DashKey } from "@/i18n/dashboard";
import { signedInPath } from "../../../app/api-check";
import { zoneOf } from "../../../analytics/zone";
import type { App } from "../../../data/types";
import { appMailFormValues } from "../../../email/app-mail";
import { MAIL_PRESETS, mailPreset, SECURITY_LABELS, type MailSecurity } from "../../../email/app-mail-presets";
import { isProduction } from "../../../env";
import { WEBHOOK_PATH, webhookStateText, webhookUrl } from "../../../hosted/api-webhooks";
import { jwksUrl, tokenIssuer, yallappSignsIn } from "../../../hosted/app-auth";
import { platformDefinition } from "../../../hosted/connectors/registry";
import { appCountryCode } from "../../../hosted/country-code";
import { hostedSettings } from "../../../hosted/service";
import { hostedSettingsValues } from "../../../hosted/settings-form";
import { chosenEmailSignIn, chosenSignInMethods, emailSignInNote, emailSignInPossible, hostedSignInMethods, passwordSignIn, passwordSignInPossible, signInMethodsChoice } from "../../../hosted/sign-in-methods";
import { hostedApiUrl } from "../../../hosted/urls";
import { day, dayTime, fact, field, saves, section } from "../build";
import type { Collection, Content, Field, Section, Tone } from "../types";
import { saidAt } from "./shop-common";
import { child, filled, guide, note, state } from "./your-people-kit";

/** 326 App sign-in (Dashboard › App sign-in): who signs people in and how, the rules, the WhatsApp number and the email server of the codes, and an own API's tokens. */

const wordpress = (app: App) => app.backend === "wordpress" || app.backend === "setup_requested";
const ownApi = (app: App) => app.backend === "custom_api";
/** Yallapp signs its people in: what is chosen here counts. */
const chooses = (app: App) => app.backend === "hosted" || wordpress(app) || yallappSignsIn(app);
/** Any of codes and passwords (Studio's apps). */
const manyWays = (app: App) => !wordpress(app) && passwordSignInPossible(app);
const hasRules = (app: App) => chooses(app) && !wordpress(app);

const METHOD_LABEL: Record<"phone" | "email" | "both", DashKey> = { phone: "signin.wayPhone", email: "signin.wayEmail", both: "signin.wayBoth" };
const methodsOf = (app: App) => (wordpress(app) ? (chosenSignInMethods(app) ?? ["phone"]) : hostedSignInMethods(app));

/** A Studio app's ways as the form's boxes: the saved passwords, or the codes. */
function studioWays(app: App): Record<string, string> {
  const passwords = passwordSignIn(app);
  const codes = passwords ? passwords.codes : hostedSignInMethods(app);
  return {
    ...Object.fromEntries(codes.map((m) => [`code_${m}`, "on"])),
    ...Object.fromEntries((passwords?.by ?? []).map((w) => [`password_${w}`, "on"])),
    recovery: passwords?.recovery ?? (emailSignInPossible(app) ? "email" : "phone"),
  };
}
const waysOn = (app: App) => Object.entries(studioWays(app)).filter(([name, value]) => name !== "recovery" && value === "on").length;

/** The connected platform whose customers are found by phone. */
function sourceName(app: App): string | null {
  if (app.connector?.kind === "shopify") return "Shopify";
  return app.connector?.kind === "platform" ? (platformDefinition(app.connector.platform)?.name ?? null) : null;
}

const whatsappOf = (app: App) => app.hostedSettings?.whatsappSender ?? null;
const whatsappFailed = (app: App) => (whatsappOf(app) ? (app.hostedSettings?.whatsappFailedAt ?? null) : null);
const mailOf = (app: App) => app.hostedSettings?.mailServer ?? null;
const mailFailed = (app: App) => (mailOf(app) ? (app.hostedSettings?.mailFailedAt ?? null) : null);

const whatsappState = (c: Content) => (whatsappFailed(c.app) ? state(c.t("signin.failedState"), "warn") : whatsappOf(c.app) ? state(c.t("signin.ownNumber"), "good") : state(c.t("signin.yallappNumber"), "neutral"));
const mailState = (c: Content) => (mailFailed(c.app) ? state(c.t("signin.failedState"), "warn") : mailOf(c.app) ? state(c.t("signin.ownServerState"), "good") : state(c.t("signin.yallappAddress"), "neutral"));

/** What an own API said of its sign-in at the last check of the address it has now. */
function apiOffers(c: Content): Section {
  const saved = c.app.hostedSettings?.apiSignIn ?? null;
  const current = saved && c.app.apiBaseUrl && saved.baseUrl === c.app.apiBaseUrl.replace(/\/+$/, "") ? saved : null;
  return {
    title: c.t("signin.apiOffers"),
    text: current ? c.t("signin.lastCheck", { date: day(c, current.checkedAt)! }) : filled(c.t("signin.runCheck"), { config: "GET /config" }),
    lines: current
      ? [
          ...(current.methods.includes("phone") ? [{ title: c.t("signin.phoneApi") }] : []),
          ...(current.methods.includes("email") ? [{ title: c.t(current.emailSignIn === "password" ? "signin.emailPassword" : "signin.emailApi") }] : []),
          { title: c.t(current.previewSignIn ? "signin.previewYes" : "signin.previewNo") },
        ]
      : [],
    actions: [c.app.apiBaseUrl ? { id: "check_api", label: c.t("signin.checkApi") } : null],
  };
}

const signIn: Collection = {
  id: "app-sign-in",
  icon: "login",
  group: "people",
  permission: "settings",
  modern: true,
  page: true,
  has: (app) => chooses(app) || ownApi(app),
  label: (c) => c.t("signin.title"),
  detail: async (c) => {
    const { app } = c;
    const provider = child(c.t("signin.whoSigns"), { collection: "sign-in-provider" }, c.t(yallappSignsIn(app) ? "signin.providerYallapp" : "signin.providerApi"));
    if (!chooses(app)) {
      return {
        title: c.t("signin.title"),
        sections: [
          note(filled(c.t("signin.customIntro"), { config: "GET /config", methods: "auth.methods" })),
          apiOffers(c),
          { title: c.t("signin.appEmail"), text: c.t("signin.apiOwnEmail") },
          { title: null, facts: [await guide(c, c.t("signin.guideSignIn"), "my-own-api")] },
        ],
        children: [provider],
      };
    }
    const emailOff = !wordpress(app) && !emailSignInPossible(app) && (chosenSignInMethods(app) ?? []).includes("email");
    const stuck = emailOff ? await c.store.countHostedEmailOnlyUsers(app.id) : 0;
    const source = sourceName(app);
    const rules = hasRules(app) ? hostedSettings(app) : null;
    const methods = methodsOf(app);
    return {
      title: c.t("signin.title"),
      sections: [
        note(c.t(wordpress(app) ? "signin.introWordpress" : ownApi(app) ? "signin.introOwnApi" : "signin.introHosted")),
        ...(app.backend === "setup_requested" ? [note(c.t("signin.waiting"), "info")] : []),
        ...(emailOff ? [note([source ? c.t("signin.emailOffNamed", { source }) : c.t("signin.emailOffUnnamed"), stuck > 0 && c.t("signin.emailOnlyUsers", { count: stuck }), filled(c.t("signin.emailAgain"))].filter(Boolean).join(" "), "warn")] : []),
        ...[whatsappWarning(c), mailWarning(c)].filter((s): s is Section => s !== null),
      ],
      children: [
        ...(ownApi(app) ? [provider, child(c.t("signin.forDeveloper"), { collection: "sign-in-developer" })] : []),
        manyWays(app) ? child(c.t("signin.howSignIn"), { collection: "sign-in-ways" }, c.t("signin.waysCount", { count: waysOn(app) })) : child(c.t("signin.howSignIn"), { collection: "sign-in-methods" }, c.t(METHOD_LABEL[signInMethodsChoice(methods)])),
        ...(rules ? [child(c.t("signin.rules"), { collection: "sign-in-rules" }, c.t(rules.signupAllowed ? "signin.signupsOpen" : "signin.signupsClosed"))] : []),
        child(c.t("signin.whatsappTitle"), { collection: "sign-in-whatsapp" }, whatsappState(c).label),
        child(c.t("signin.appEmail"), { collection: "sign-in-mail" }, mailState(c).label),
      ],
    };
  },
  acts: {
    check_api: {
      permission: "apps",
      action: async (data) => {
        const { result, error } = await checkApiAction({ result: null }, data);
        return result ? { ok: true, values: { checks: JSON.stringify(result.checks) } } : { message: error ?? "Not found." };
      },
      data: (c, _id, _values, data) => data.set("apiBaseUrl", c.app.apiBaseUrl ?? ""),
      shows: (c, done) => [
        {
          title: c.t("signin.checkApi"),
          lines: (JSON.parse(done?.values?.checks ?? "[]") as { label: string; ok: boolean; detail?: string }[]).map((x) => ({ title: c.k(x.label), detail: x.detail ? c.k(x.detail) : null, status: state(c.t(x.ok ? "setup.passed" : "setup.failed"), x.ok ? "good" : "bad") })),
        },
      ],
    },
  },
};

/** A page reached from App sign-in. */
const part = { group: "people", permission: "settings", modern: true, listed: false, single: true } as const;
/** What each choice means, under the list of them. */
const meanings = (c: Content, choices: readonly (readonly [DashKey, string])[]) => choices.map(([label, text]) => `${c.t(label)}: ${text}`).join("\n");

const provider: Collection = {
  ...part,
  id: "sign-in-provider",
  icon: "key",
  has: ownApi,
  label: (c) => c.t("signin.whoSigns"),
  form: async (c) => ({
    values: { signInBy: yallappSignsIn(c.app) ? "yallapp" : "api" },
    fields: [
      field.select("signInBy", c.t("signin.whoSigns"), [{ value: "api", label: c.t("signin.providerApi") }, { value: "yallapp", label: c.t("signin.providerYallapp") }], {
        hint: meanings(c, [["signin.providerApi", c.t("signin.providerApiHint")], ["signin.providerYallapp", c.t("signin.providerYallappHint")]]),
      }),
    ],
  }),
  save: { action: saves(saveSignInProviderAction) },
};

const methods: Collection = {
  ...part,
  id: "sign-in-methods",
  icon: "login",
  has: (app) => chooses(app) && !manyWays(app),
  label: (c) => c.t("signin.howSignIn"),
  form: async (c) => {
    const { app } = c;
    const wp = wordpress(app);
    const email = emailSignInPossible(app);
    const why = emailSignInNote(app);
    const way = chosenEmailSignIn(app);
    const choices = (["phone", "email", "both"] as const).filter((m) => m === "phone" || email);
    const label: Record<(typeof choices)[number], DashKey> = { phone: "signin.methodPhone", email: "signin.methodEmail", both: "signin.methodBoth" };
    const emailHint = c.t(wp ? "signin.emailHintWordpress" : "signin.emailHintHosted");
    const hints = { phone: c.t("signin.methodPhoneHint"), email: emailHint, both: c.t("signin.methodBothHint") };
    const now = signInMethodsChoice(methodsOf(app));
    return {
      values: { methods: email ? now : "phone", emailSignIn: way ?? "password" },
      fields: [
        field.select("methods", c.t("signin.howSignIn"), choices.map((m) => ({ value: m, label: c.t(label[m]) })), { hint: [meanings(c, choices.map((m) => [label[m], hints[m]] as const)), why && c.k(why)].filter(Boolean).join("\n\n") }),
        ...(wp
          ? [
              field.select("emailSignIn", c.t("signin.emailWorks"), [{ value: "code", label: c.t("signin.emailCode") }, { value: "password", label: c.t("signin.emailPasswordWay") }], {
                when: { field: "methods", is: ["email", "both"] },
                hint: meanings(c, [["signin.emailCode", c.t("signin.emailCodeHint")], ["signin.emailPasswordWay", c.t("signin.emailPasswordWayHint")]]),
              }),
              field.info("state", c.t(chosenSignInMethods(app) === null ? "signin.wpNotChosen" : way ? "signin.wpChosen" : "signin.wpChosenNoWay")),
            ]
          : []),
      ],
    };
  },
  save: { action: saves(saveSignInMethodsAction) },
};

const WAYS: readonly { name: string; label: DashKey; hint: DashKey; email?: boolean }[] = [
  { name: "code_phone", label: "signin.wayPhoneCode", hint: "signin.wayPhoneCodeHint" },
  { name: "code_email", label: "signin.wayEmailCode", hint: "signin.wayEmailCodeHint", email: true },
  { name: "password_email", label: "signin.wayEmailPassword", hint: "signin.wayEmailPasswordHint", email: true },
  { name: "password_phone", label: "signin.wayPhonePassword", hint: "signin.wayPhonePasswordHint" },
  { name: "password_username", label: "signin.wayUsernamePassword", hint: "signin.wayUsernamePasswordHint" },
];

const ways: Collection = {
  ...part,
  id: "sign-in-ways",
  icon: "login",
  has: (app) => chooses(app) && manyWays(app),
  label: (c) => c.t("signin.howSignIn"),
  form: async (c) => {
    const email = emailSignInPossible(c.app);
    const why = emailSignInNote(c.app);
    return {
      values: studioWays(c.app),
      fields: [
        field.info("intro", c.t("signin.studioWaysIntro")),
        ...section(c.t("signin.waysLegend"), WAYS.filter((w) => email || !w.email).map((w) => field.switch(w.name, c.t(w.label), { hint: c.t(w.hint) }))),
        field.select("recovery", c.t("signin.recoveryLegend"), [...(email ? [{ value: "email", label: c.t("signin.recoveryEmail") }] : []), { value: "phone", label: c.t("signin.recoveryPhone") }], { when: { field: "password_username", is: ["on"] } }),
        ...(why ? [field.info("why", c.k(why))] : []),
        field.info("passwords", c.t("signin.passwordsNote")),
      ],
    };
  },
  save: { action: saidAt(saves(saveStudioSignInAction), [[/^ways$/, "code_phone"]]) },
};

const rules: Collection = {
  ...part,
  id: "sign-in-rules",
  icon: "tune",
  has: hasRules,
  label: (c) => c.t("signin.rules"),
  head: async (c) => [note(c.t("signin.rulesLine"))],
  form: async (c) => {
    const code = appCountryCode(c.app, c.owner.client.country, await c.store.getDeliverySettings(c.app.id));
    const ways = hostedSignInMethods(c.app);
    const emailOnly = ways.length === 1 && ways[0] === "email";
    return {
      values: { ...hostedSettingsValues(hostedSettings(c.app)), defaultCountryCode: code.code.replace(/^\+/, "") },
      fields: [
        ...section(c.t("signin.newCustomers"), [
          field.switch("signupAllowed", c.t("signin.signupAllowed")),
          field.checks("ask", c.t("signin.askAlso"), [{ value: "askEmail", label: c.t("common.email") }, { value: "askCity", label: c.t("signin.city") }]),
        ]),
        ...section(c.t("signin.phoneDevices"), [
          field.whole("defaultCountryCode", c.t("signin.countryCode"), { required: true, hint: c.t(code.source === "shop" ? "signin.countryCodeFromShop" : code.source === "owner" ? "signin.countryCodeFromOwner" : "signin.countryCodeHint") }),
          field.whole("deviceLimit", c.t("signin.devices"), { required: true, hint: c.t("signin.devicesHint") }),
        ]),
        ...section(c.t("signin.helpTerms"), [field.phone("supportWhatsapp", c.t("signin.supportWhatsapp"), { hint: c.t("signin.supportHint") }), field.url("termsUrl", c.t("signin.termsPage"), { hint: c.t("signin.termsHint") })]),
        ...section(c.t("signin.review"), [
          field.info("review", [c.t("signin.reviewText"), c.t(emailOnly ? "signin.reviewEmailOnly" : "signin.reviewSetEmail"), c.t("signin.reviewGive")].join(" ")),
          field.info("auto", c.t("signin.reviewAuto")),
          field.phone("reviewPhone", c.t("signin.reviewPhone")),
          field.email("reviewEmail", c.t("signin.reviewEmail")),
          field.text("reviewCode", c.t("signin.reviewCode"), { max: 6 }),
        ]),
      ],
    };
  },
  save: { action: saves(saveAppSignInAction) },
};

function whatsappWarning(c: Content): Section | null {
  const at = whatsappFailed(c.app);
  return at ? { title: c.t("signin.whatsappTitle"), text: c.t("signin.whatsappFailed", { date: day(c, at)! }), tone: "warn" } : null;
}

const whatsapp: Collection = {
  ...part,
  id: "sign-in-whatsapp",
  icon: "chat",
  has: chooses,
  label: (c) => c.t("signin.whatsappTitle"),
  head: async (c) => {
    const sender = whatsappOf(c.app);
    const warning = whatsappWarning(c);
    const who = !sender ? c.t("signin.whatsappYallapp") : sender.instanceId ? c.t("signin.whatsappOwn", { last4: sender.keyLast4, instance: sender.instanceId }) : c.t("signin.whatsappOwnAny", { last4: sender.keyLast4 });
    return [...(warning ? [warning] : []), note([who, wordpress(c.app) && c.t("signin.whatsappWordpress")].filter(Boolean).join(" "))];
  },
  form: async (c) => {
    const sender = whatsappOf(c.app);
    return {
      values: { apiKey: "", instanceId: sender?.instanceId ?? "" },
      fields: [
        field.secret("apiKey", c.t("signin.wabekKey"), { required: true, hint: [sender && `•••• ${sender.keyLast4}`, c.t(sender ? "signin.wabekKeyReplace" : "signin.wabekKeyHint")].filter(Boolean).join("\n") }),
        field.text("instanceId", c.t("signin.instanceId"), { hint: c.t("signin.instanceHint") }),
      ],
    };
  },
  save: { action: saves(saveAppWhatsappAction) },
  tools: (c) =>
    whatsappOf(c.app)
      ? [
          { id: "test", label: c.t("signin.sendTestCode"), fields: [field.phone("phone", c.t("signin.testCodeTo"), { required: true })], values: { phone: c.owner.client.whatsapp ?? "" } },
          { id: "remove", label: c.t("signin.useYallappNumber") },
        ]
      : [],
  acts: { test: { action: saves(testAppWhatsappAction) }, remove: { action: removeAppWhatsappAction } },
};

function mailWarning(c: Content): Section | null {
  const at = mailFailed(c.app);
  const reason = c.app.hostedSettings?.mailFailedReason;
  if (!at) return null;
  return { title: c.t("signin.appEmail"), text: reason ? c.t("signin.mailFailedReason", { date: day(c, at)!, reason: c.k(reason) }) : c.t("signin.mailFailed", { date: day(c, at)! }), tone: "warn" };
}

/** The server of each service, under its own names: the phone shows the chosen one's, filled in as the dashboard fills them. */
const SERVER = ["host", "port", "security"] as const;

const mail: Collection = {
  ...part,
  id: "sign-in-mail",
  icon: "mail",
  has: chooses,
  label: (c) => c.t("signin.appEmail"),
  head: async (c) => {
    const saved = mailOf(c.app);
    const warning = mailWarning(c);
    const who = saved ? filled(c.t("signin.mailOwn"), { from: `${saved.fromName} <${saved.fromAddress}>`, host: saved.host }) : c.t("signin.mailYallapp");
    return [...(warning ? [warning] : []), note(`${who} ${c.t(wordpress(c.app) ? "signin.mailWordpress" : "signin.mailHosted")}`)];
  },
  form: async (c) => {
    const v = appMailFormValues(c.app);
    const saved = mailOf(c.app) !== null;
    const own = { field: "service", is: MAIL_PRESETS.map((p) => p.id as string) };
    const securities: MailSecurity[] = isProduction() ? ["ssl", "starttls"] : ["ssl", "starttls", "none"];
    const server: Record<string, string> = {};
    const fields: Field[] = MAIL_PRESETS.flatMap((p) => {
      const when = { field: "service", is: [p.id as string] };
      const mine = saved && v.preset === p.id;
      server[`host_${p.id}`] = mine ? v.host : p.host;
      server[`port_${p.id}`] = mine ? v.port : String(p.ports[0]?.port ?? "");
      server[`security_${p.id}`] = mine ? v.security : (p.ports[0]?.security ?? "ssl");
      const name = c.k(p.name);
      return section(`${c.t("signin.serverSettings")}: ${name}`, [
        field.text(`host_${p.id}`, c.t("signin.server"), { required: true, when, hint: p.id === "custom" ? c.t("signin.fromService") : c.t("signin.filledIn", { name }) }),
        field.whole(`port_${p.id}`, c.t("signin.port"), { required: true, when, hint: c.t("signin.portHint") }),
        field.select(`security_${p.id}`, c.t("signin.security"), securities.map((s) => ({ value: s, label: c.k(SECURITY_LABELS[s]) })), { when }),
      ]);
    });
    return {
      values: { service: v.sender === "own" ? v.preset : "yallapp", username: v.username, password: "", fromName: v.fromName, fromAddress: v.fromAddress, replyTo: v.replyTo, ...server },
      fields: [
        field.select("service", c.t("signin.whoSendsEmail"), [{ value: "yallapp", label: c.t("signin.sentByYallapp") }, ...MAIL_PRESETS.map((p) => ({ value: p.id, label: `${c.t("signin.ownServer")}: ${c.k(p.name)} (${c.k(p.hint)})` }))], {
          hint: meanings(c, [["signin.sentByYallapp", c.t("signin.sentByYallappHint")], ["signin.ownServer", c.t("signin.ownServerHint")]]),
        }),
        ...MAIL_PRESETS.map((p) =>
          field.info(`steps_${p.id}`, [c.t("signin.howToSetUp", { name: c.k(p.name) }), ...p.steps.map((step, i) => `${i + 1}. ${c.k(step)}`), `${c.t("signin.username")}: ${c.k(p.usernameHint)}`, `${c.t("signin.password")}: ${c.k(p.passwordHint)}`].join("\n"), { when: { field: "service", is: [p.id] } }),
        ),
        field.text("username", c.t("signin.username"), { required: true, when: own }),
        field.secret("password", c.t("signin.password"), { required: !saved, when: own, hint: (saved ? [c.t("signin.passwordSaved"), c.t("signin.passwordHintSaved", { hint: "" }).trim()] : [c.t("signin.passwordHint", { hint: "" }).trim()]).join("\n") }),
        field.text("fromName", c.t("signin.fromName"), { required: true, max: 80, when: own, hint: c.t("signin.fromNameHint") }),
        field.email("fromAddress", c.t("signin.fromAddress"), { required: true, when: own, hint: c.t("signin.fromAddressHint") }),
        field.email("replyTo", c.t("signin.replyTo"), { when: own, hint: c.t("signin.replyToHint") }),
        ...fields,
      ],
    };
  },
  save: {
    action: async (data) => {
      const service = String(data.get("preset") ?? "google");
      const said = await saveAppMailAction({}, data);
      return said.errors ? { ...said, errors: Object.fromEntries(Object.entries(said.errors).map(([name, text]) => [(SERVER as readonly string[]).includes(name) ? `${name}_${service}` : name === "sender" ? "service" : name, text])) } : said;
    },
    data: (_c, sent, _id, data) => {
      const service = sent.values.service ?? "yallapp";
      const preset = mailPreset(service);
      data.set("sender", preset ? "own" : "yallapp");
      data.set("preset", preset?.id ?? "google");
      for (const name of SERVER) data.set(name, preset ? (sent.values[`${name}_${preset.id}`] ?? "") : "");
    },
  },
  tools: (c) => (mailOf(c.app) ? [{ id: "test", label: c.t("signin.sendTestEmail"), confirm: c.t("signin.testEmailNote"), fields: [field.email("to", c.t("signin.testEmailTo"), { required: true })], values: { to: c.owner.user.email } }] : []),
  acts: { test: { action: saves(testAppMailAction) } },
};

// For the developer of an own API that Yallapp signs people in to

const tokens = (app: App) => ownApi(app) && yallappSignsIn(app);
const DELETED = ["account.deleted"] as const;
const deletionsOf = (c: Content) => c.store.listApiWebhooks(c.app.id, 20, [...DELETED]);
const NOTICE_TONE: Record<"delivered" | "failed" | "pending", Tone> = { delivered: "good", failed: "bad", pending: "neutral" };

const developer: Collection = {
  id: "sign-in-developer",
  icon: "hub",
  group: "people",
  permission: "settings",
  modern: true,
  listed: false,
  page: true,
  has: tokens,
  label: (c) => c.t("signin.forDeveloper"),
  detail: async (c) => {
    const base = c.owner.deps.baseUrl;
    const notices = await deletionsOf(c);
    return {
      title: c.t("signin.forDeveloper"),
      sections: [
        {
          title: null,
          text: filled(c.t("signin.devIntro"), { code: "Authorization: Bearer" }),
          facts: [
            fact(c.t("signin.jwks"), jwksUrl(base, c.app.id), "code"),
            fact(c.t("signin.issuer"), tokenIssuer(base), "code"),
            fact(c.t("signin.audience"), c.app.id, "code"),
            fact(c.t("signin.signInAddress"), hostedApiUrl(base, c.app.id), "code"),
            await guide(c, c.t("signin.guideSignIn"), "my-own-api"),
          ],
        },
        { title: c.t("signin.testToken"), text: c.t("signin.testTokenText"), actions: [{ id: "token", label: c.t("signin.copyToken"), tone: "primary" }] },
        { title: c.t("signin.replaceKey"), text: c.t("signin.keyText"), actions: [{ id: "key", label: c.t("signin.replaceKey") }] },
        {
          title: c.t("signin.deletions"),
          text: [filled(c.t("signin.deletionsText"), { code: `POST ${c.app.apiBaseUrl ? webhookUrl(c.app.apiBaseUrl) : WEBHOOK_PATH}`, del: "DELETE /me" }), notices.length ? null : c.t("signin.noDeletions")].filter(Boolean).join("\n\n"),
          facts: [await guide(c, c.t("signin.checkNotice"), "my-own-api")],
        },
      ],
      children: notices.length ? [{ ...child(c.t("signin.deletions"), { collection: "account-deletions" }), count: notices.length }] : [],
    };
  },
  acts: {
    token: {
      action: async () => {
        const made = await testTokenAction();
        return made.token ? { ok: true, values: { token: made.token, until: made.expiresAt ?? "" } } : { message: made.error ?? "Not found." };
      },
      shows: (c, made) => {
        const path = signedInPath(c.app.appType);
        const tryUrl = path && c.app.apiBaseUrl ? `${c.app.apiBaseUrl.replace(/\/+$/, "")}${path}` : null;
        return [
          {
            title: c.t("signin.testToken"),
            text: [c.t("signin.worksUntil", { time: dayTime(c, made?.values?.until, zoneOf(c.app, c.owner.client)) ?? "" }), tryUrl && filled(c.t("signin.tryIt"), { code: `curl -H "Authorization: Bearer $TOKEN" ${tryUrl}` })].filter(Boolean).join("\n\n"),
            facts: [fact(c.t("signin.testToken"), made?.values?.token, "code")],
          },
        ];
      },
    },
    key: { action: replaceSigningKeyAction },
  },
};

const deletions: Collection = {
  id: "account-deletions",
  icon: "delete_forever",
  group: "people",
  permission: "settings",
  modern: true,
  listed: false,
  has: tokens,
  label: (c) => c.t("signin.deletions"),
  empty: (c) => c.t("signin.noDeletions"),
  list: async (c) =>
    (await deletionsOf(c)).map((w) => ({ id: w.id, title: filled(c.t("signin.deletionUser"), { code: w.subject }), subtitle: day(c, w.createdAt), status: state(c.k(webhookStateText(w)), NOTICE_TONE[w.status]), waiting: w.status === "failed" })),
  detail: async (c, id) => {
    const w = (await deletionsOf(c)).find((x) => x.id === id);
    if (!w) return null;
    return {
      title: filled(c.t("signin.deletionUser"), { code: w.subject }),
      subtitle: day(c, w.createdAt),
      sections: [note(c.k(webhookStateText(w)), NOTICE_TONE[w.status])],
      actions: w.status === "failed" ? [{ id: "again", label: c.t("signin.sendAgain"), tone: "primary" }] : [],
    };
  },
  acts: { again: { action: saves(resendWebhookAction) } },
};

export const SIGN_IN: readonly Collection[] = [signIn, provider, methods, ways, rules, whatsapp, mail, developer, deletions];
