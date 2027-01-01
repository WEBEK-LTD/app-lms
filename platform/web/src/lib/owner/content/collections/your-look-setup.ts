import { checkApiAction, chooseAppTypeAction, connectPlatformAction, disconnectPlatformAction, releaseSiteAction, saveBrandingAction, saveWebsiteAction, uploadAssetAction } from "@/app/actions/dashboard";
import { saveStaffAppAction } from "@/app/actions/staff-app";
import type { DashKey } from "@/i18n/dashboard";
import { failedApiCheck } from "../../../app/api-check-notice";
import { appLabel, licensePageName } from "../../../app/label";
import { ENGINES, kindOf, KINDS, ownContentTitle, ownContentWords, type WebsiteChoice } from "../../../app/kinds";
import { SETUP_STEPS, STEP_LABEL, stepStatus } from "../../../app/setup";
import { siteMatch, siteRunsLine } from "../../../app/site-match";
import { wordsLangOf } from "../../../app/start-language";
import { RULES } from "../../../build-config/types";
import { customAppOf } from "../../../custom-apps";
import type { App } from "../../../data/types";
import { appUrl, encryptionKey } from "../../../env";
import { FREE_FONT_COUNT } from "../../../fonts/catalog";
import type { FormState } from "../../../forms";
import { platformValues, type PlatformDefinition } from "../../../hosted/connectors/platforms";
import { platformDefinitions } from "../../../hosted/connectors/registry";
import { chosenSignInMethods, codeDeliveryText, emailOffWarning, emailOnlyUsersAtRisk, platformKeepsEmail } from "../../../hosted/sign-in-methods";
import { hostedApiUrl } from "../../../hosted/urls";
import { normalizeSiteUrl } from "../../../license/site-url";
import { designFitsApp, designsForApp, findDesign } from "../../../pages/designs/catalog";
import { designLayout, loadLayout } from "../../../pages/layout";
import { APP_TEMPLATES } from "../../../pages/types";
import { staffAppKindOf, staffAppNameOf, staffAppOnPlan, staffAppPlaceOf } from "../../../school/staff-app";
import { platformSetting } from "../../../settings/platform";
import { appWords } from "../../../studio/app-words";
import { chosenProjectDesign, projectDesignId, projectTemplateLayout, projectTemplateOf, projectTemplatePicture, projectTemplatesFor } from "../../../studio/project-templates";
import { isStudioProject, STUDIO_ONLY_KINDS } from "../../../studio/section";
import { mayUseRegularEditor } from "../../../regular-editor";
import { appTypeOn, getSwitches, noWebsiteFor, websiteOf, websiteOn } from "../../../switches";
import { teamCan } from "../../../team/permissions";
import { day, fact, field, section } from "../build";
import type { Act, Action, Collection, Content, Field, Option, Runs, Section, To } from "../types";
import { named } from "./your-look-design";
import { appName, note, ourPagesOf, pill, says, standingOf, words } from "./your-parts";

/** 326 App setup's first steps (Dashboard › App setup): where the app's content comes from, and its name, icon, logo, colours and design. */

// ——— The steps ———

const STEP_AT: Partial<Record<(typeof SETUP_STEPS)[number], To>> = { website: { collection: "app-source" }, branding: { collection: "app-identity" }, listing: { collection: "store-listing" }, publishing: { collection: "store-accounts" } };
const COMING: Partial<Record<(typeof SETUP_STEPS)[number], DashKey>> = { website: "setup.upWebsite", branding: "setup.upBranding", listing: "setup.upListing", publishing: "setup.upPublishing" };

/** Where the app is in its setup, and what its plan says of it. */
async function setupHead(c: Content): Promise<Section[]> {
  const s = await standingOf(c);
  const status = stepStatus(c.app, s.plan, s.plans);
  const complete = Object.values(status).every(Boolean);
  const [builds, custom] = await Promise.all([c.store.listBuildsByApp(c.app.id, 1), customAppOf(c.store, c.app)]);
  return [
    ...(custom ? [note(c.t("customApps.usesOwnLine"), "info", c.t("customApps.usesOwn", { name: custom.name }))] : []),
    ...(s.state === "expired" ? [note(c.t("phoneLook.planEnded"), "warn")] : s.state === "pending" && c.owner.client.status === "active" ? [note(c.t("phoneLook.waiting", { app: appName(c) }), "warn")] : []),
    {
      title: c.t("setup.steps"),
      text: `${c.t("setup.planLine", { app: appName(c), plan: s.info ? c.k(s.info.name) : c.t("overview.noPlan") })}\n${c.t(complete ? (builds.length ? "setup.completeBuilds" : "setup.complete") : "setup.firstBuild")}`,
      lines: SETUP_STEPS.filter((step) => step !== "app-type").map((step) => ({ title: c.k(STEP_LABEL[step]), ...(status[step] ? {} : { detail: c.t(COMING[step]!) }), status: status[step] ? pill(c.t("phoneLook.done"), "success") : pill(c.t("phoneLook.toDo"), "neutral"), to: STEP_AT[step] })),
    },
  ];
}

/** 116 A school's or academy's staff: in an app of their own, or in the main one. */
async function staffHead(c: Content): Promise<Section[]> {
  const kind = staffAppKindOf(c.app);
  if (!kind) return [];
  const academy = kind === "academy";
  const place = staffAppPlaceOf(c.app);
  const name = staffAppNameOf(c.app);
  const { info } = await standingOf(c);
  return [
    {
      title: c.t("builds.staffWhereTitle"),
      text: [c.t(academy ? "builds.staffWhereTextAcademy" : "builds.staffWhereText"), !c.app.staffApp && place === "same" ? c.t("builds.staffSwitchNote", { name }) : null, staffAppOnPlan(c.app, info) || c.app.demo === true ? null : c.t("builds.staffOff")].filter(Boolean).join("\n"),
      facts: [fact(c.t("builds.staffChoice"), c.t(place === "bundle" ? "builds.staffChoiceBundle" : "builds.staffChoiceSame"))],
      actions: [
        {
          id: "staff-app",
          label: c.t("phoneLook.change"),
          fields: [
            field.select("staffApp", c.t("builds.staffChoice"), [{ value: "bundle", label: c.t("builds.staffChoiceBundle") }, { value: "same", label: c.t("builds.staffChoiceSame") }]),
            field.info("bundle", c.t(academy ? "builds.staffChoiceBundleHintAcademy" : "builds.staffChoiceBundleHint", { name }), { when: { field: "staffApp", is: ["bundle"] } }),
            field.info("same", c.t("builds.staffChoiceSameHint"), { when: { field: "staffApp", is: ["same"] } }),
          ],
          values: { staffApp: place },
        },
      ],
    },
  ];
}

/** What the app is made for: another kind for a regular app, as the App type step has it. A Studio project's is chosen when it's made. */
async function typeHead(c: Content): Promise<Section[]> {
  const now = kindOf(c.app);
  const may = !isStudioProject(c.app) && mayChoose(c) && (await mayUseRegularEditor(c.store, c.owner.client, c.owner.apps));
  const [switches, { plan }] = await Promise.all([getSwitches(c.store), standingOf(c)]);
  const kinds = may ? KINDS.filter((k) => !STUDIO_ONLY_KINDS.has(k.id) && (k.engine === c.app.appType || appTypeOn(switches, k.engine, plan))) : [];
  return [
    {
      title: c.t("setup.appType"),
      facts: [fact(c.t("setup.appType"), c.k(now.name))],
      actions: [
        kinds.length > 1 && {
          id: "app-type",
          label: c.t("overview.changeType"),
          confirm: c.t("phoneLook.changeTypeAsk"),
          fields: [
            field.select("kind", c.t("setup.whatKind"), kinds.map((k) => ({ value: k.id, label: c.k(k.name) })), { required: true, hint: c.t("setup.whatKindText") }),
            ...kinds.map((k) => field.info(`about_${k.id}`, `${c.k(k.description)}\n${c.k(k.requires)}`, { when: { field: "kind", is: [k.id] } })),
          ],
          values: { kind: now.id },
        },
      ],
    },
  ];
}

// ——— Where the content comes from ———

const CHOICES = ["wordpress", "shopify", "platform", "catalog", "custom_api", "setup_requested"] as const satisfies readonly WebsiteChoice[];
const CHOICE_TEXT: Record<string, [DashKey, DashKey]> = { wordpress: ["setup.wordpress", "setup.wordpressText"], shopify: ["setup.shopify", "setup.shopifyText"], custom_api: ["setup.customApi", "setup.customApiText"], setup_requested: ["setup.noWordpress", "setup.noWordpressText"] };
const mayChoose = (c: Content) => teamCan(c.owner.access, "apps", c.app.id);
const PARTNERS = platformDefinitions().filter((p) => p.oauth);
const nameOf = (platform: string, name: string) => `p_${platform}_${name}`;

/** What is offered now: switched-off websites and platforms aren't, except the app's own. */
async function offer(c: Content) {
  const [switches, { plan }] = await Promise.all([getSwitches(c.store), standingOf(c)]);
  const current = websiteOf(c.app);
  const on = (website: string) => (c.app.websiteDoneAt !== null && website === current) || (website === "wordpress" && c.app.backend === "setup_requested") || websiteOn(switches, website, plan);
  const engine = ENGINES[c.app.appType];
  const platforms = platformDefinitions().filter((p) => p.appType === c.app.appType && on(p.id));
  const choices = CHOICES.filter((b) => engine.websites.includes(b) && (b === "platform" ? platforms.length > 0 : on(b === "catalog" ? noWebsiteFor(c.app.appType) : b)));
  return { choices, platforms, engine, switchedOff: c.app.websiteDoneAt !== null && !websiteOn(switches, current, plan) };
}

const choiceNow = (app: App): string => (app.backend !== "hosted" ? app.backend : app.connector?.kind === "shopify" ? "shopify" : app.connector?.kind === "platform" ? `platform:${app.connector.platform}` : "catalog");

/** The store connected through Yallapp's partner app, or that it can't be yet. */
async function partner(c: Content, p: PlatformDefinition) {
  const connected = c.app.connector?.kind === "platform" && c.app.connector.platform === p.id;
  return { available: (await platformSetting(c.store, p.oauth!.settingKey)) !== null, store: connected ? p.oauth!.storeName(platformValues(c.app, encryptionKey()) ?? {}) : null, connected };
}

async function plugin(c: Content): Promise<Section[]> {
  if (c.app.backend !== "wordpress" && c.app.backend !== "setup_requested") return [];
  const license = await c.store.getLicenseForApp(c.app.clientId, c.app.id);
  const activation = license ? await c.store.getActivation(license.id) : null;
  const here = activation && c.app.siteUrl && normalizeSiteUrl(c.app.siteUrl) === activation.siteUrl;
  const match = activation && here ? siteMatch(c.app, activation) : null;
  const page = c.k(licensePageName(c.app));
  const guide = (await ourPagesOf(c))("/guides/install-plugin");
  return [
    {
      title: c.t("setup.pluginConnection"),
      tone: here ? "good" : activation ? "warn" : "neutral",
      text: [here ? (activation.pluginVersion ? c.t("setup.connectedPlugin", { version: activation.pluginVersion }) : c.t("setup.connected")) : activation ? words(c, "setup.otherSite", { site: activation.siteUrl, page }) : words(c, "setup.notConnected", { page }), match?.reported ? c.k(siteRunsLine(match)) : null].filter(Boolean).join("\n"),
      facts: [!activation && guide ? { label: c.t("phoneLook.installGuide"), value: guide, kind: "link" } : null, activation ? { label: page, value: activation.siteUrl, to: { collection: "your-plan" } } : null],
      actions: [activation && { id: "release", label: c.t("license.release"), tone: "danger", confirm: c.t("license.releaseText") }],
    },
    ...(match?.warning ? [note([c.k(match.warning), match.suggestion ? c.k(match.suggestion) : null].filter(Boolean).join(" "), "warn")] : []),
  ];
}

const source: Collection = {
  id: "app-source",
  icon: "hub",
  group: "app",
  permission: "settings",
  // 60 Where the content comes from is the owner's choice.
  change: "apps",
  modern: true,
  single: true,
  label: (c) => c.t("studio.navSource"),
  head: async (c) => {
    const { switchedOff } = await offer(c);
    const failed = await failedApiCheck(c.store, c.app);
    return [
      ...(await setupHead(c)),
      ...(await typeHead(c)),
      ...(switchedOff ? [note(c.t("setup.switchedOff"), "warn")] : []),
      ...(c.app.backend === "hosted" && !c.app.connector ? [note(c.t("setup.movedHosted"))] : []),
      ...(failed ? [note(c.k(failed.body), "warn", c.k(failed.title))] : []),
      ...(mayChoose(c) ? await plugin(c) : []),
      ...(c.app.backend === "setup_requested" ? [note(c.app.setupRequestedAt ? c.t("setup.askedOn", { date: day(c, c.app.setupRequestedAt)! }) : c.t("setup.willMessage"))] : []),
      ...(await staffHead(c)),
    ];
  },
  tools: async (c) => {
    if (!mayChoose(c)) return [];
    const { choices, platforms } = await offer(c);
    const stores = await Promise.all(platforms.filter((p) => p.oauth).map(async (p) => ({ p, ...(await partner(c, p)) })));
    return [
      choices.includes("custom_api") && { id: "check-api", label: `${c.t("setup.checkApi")}: ${c.t("setup.runCheck")}`, withForm: true },
      ...stores.flatMap(({ p, available, connected }): Action[] => [
        ...(available ? [{ id: `connect-${p.id}`, label: c.t(connected ? "setup.connectAnother" : "setup.connectWith", { platform: p.name }), tone: "primary" as const, withForm: true }] : []),
        ...(connected ? [{ id: `disconnect-${p.id}`, label: `${c.t("setup.disconnect")}: ${p.name}`, tone: "danger" as const, confirm: c.t("phoneLook.disconnectAsk", { platform: p.name }) }] : []),
      ]),
    ];
  },
  form: async (c) => {
    if (!mayChoose(c)) return { fields: [field.info("owner", c.t("team.ownerOnly"))], values: {} };
    const { choices, platforms, engine } = await offer(c);
    const app = c.app;
    const own = ownContentWords(app);
    const atRisk = await emailOnlyUsersAtRisk(c.store, app);
    const saved = app.connector?.kind === "platform" ? { id: app.connector.platform as string, settings: app.connector.settings, all: platformValues(app, encryptionKey()) ?? {} } : null;
    const shopify = app.connector?.kind === "shopify" ? app.connector : null;
    const only = (...is: string[]) => ({ when: { field: "choice", is } });
    const replace = c.t("setup.savedReplace");
    const options: Option[] = [];
    const fields: Field[] = [];
    for (const b of choices) {
      if (b === "platform") {
        for (const p of platforms) {
          const at = `platform:${p.id}`;
          options.push({ value: at, label: p.name });
          fields.push(field.info(`about_${p.id}`, c.k(p.summary), only(at)));
          if (p.oauth) {
            const { available, store } = await partner(c, p);
            fields.push(field.info(`partner_${p.id}`, store ? words(c, "setup.connectedTo", { store }) : available ? c.t("phoneLook.approve", { platform: p.name }) : c.t("setup.notAvailableText", { platform: p.name }), only(at)));
          }
          for (const f of p.fields) {
            const keptSecret = saved?.id === p.id && f.secret && Boolean(saved.all[f.name]);
            const label = c.k(f.label);
            fields.push((f.secret ? field.secret : field.text)(nameOf(p.id, f.name), f.optional ? c.t("setup.optionalField", { label }) : label, { hint: [keptSecret ? replace : null, c.k(f.hint)].filter(Boolean).join("\n"), required: !f.optional && !keptSecret, max: 2000, ...only(at) }));
          }
        }
        continue;
      }
      const text = b === "catalog" ? [c.k(ownContentTitle(app.appType)), c.k(own.text)] : CHOICE_TEXT[b]!.map((key) => c.t(key));
      options.push({ value: b, label: text[0]! });
      fields.push(field.info(`about_${b}`, [text[1], b === "catalog" && choices.includes("wordpress") ? c.t("setup.notWordpressHint") : null].filter(Boolean).join("\n"), only(b)));
    }
    const any = (...is: string[]) => is.filter((b) => options.some((o) => o.value === b));
    const sites = any("wordpress", "shopify", "custom_api");
    fields.push(
      ...(choices.includes("catalog") ? [field.info("own_sign_in", [c.t("setup.signInWith", { next: c.k(own.next), how: c.k(codeDeliveryText(chosenSignInMethods(app) ?? ["phone"])) }).replaceAll("**", ""), app.backend === "hosted" && !app.connector?.kind.match(/^(shopify|platform)$/) ? c.t("setup.apiAddress").replace("<code></code>", hostedApiUrl(appUrl(), app.id)) : null].filter(Boolean).join("\n"), only("catalog"))] : []),
      ...(sites.length ? [field.url("siteUrl", c.t("setup.yourWebsite"), { required: true, hint: `${c.t("setup.httpsHint")} ${engine.sitePlaceholder}`, ...only(...sites) })] : []),
      ...(choices.includes("shopify")
        ? [
            field.text("shopDomain", c.t("setup.shopifyAddress"), { required: true, max: 255, hint: `${c.t("setup.shopifyAddressHint")} your-shop.myshopify.com`, ...only("shopify") }),
            field.secret("storefrontToken", c.t("setup.storefrontToken"), { required: !shopify, hint: [shopify ? replace : null, c.t("setup.storefrontHint")].filter(Boolean).join("\n"), ...only("shopify") }),
            field.secret("adminToken", c.t("setup.adminToken"), { hint: [shopify?.adminTokenEncrypted ? replace : null, c.t("setup.adminTokenHint")].filter(Boolean).join("\n"), ...only("shopify") }),
            ...(shopify?.adminTokenEncrypted ? [field.switch("removeAdminToken", c.t("setup.removeAdmin"), only("shopify"))] : []),
          ]
        : []),
      ...(choices.includes("custom_api") ? [field.url("apiBaseUrl", c.t("setup.yourApi"), { required: true, hint: `${words(c, "setup.yourApiHint")} https://api.your-site.com/yallapp/v1`, ...only("custom_api") }), field.info("check", c.t("setup.checkText"), only("custom_api"))] : []),
      ...(choices.includes("setup_requested")
        ? [field.url("currentUrl", c.t("setup.currentOptional"), { hint: c.t("setup.currentHint"), ...only("setup_requested") }), field.long("setupNote", c.t("setup.anything"), { max: 1000, hint: c.t("setup.anythingPlaceholder", { items: c.k(engine.words.items) }), ...only("setup_requested") })]
        : []),
      // 19 A connected platform signs in by phone only: who signed up by email couldn't any more.
      ...(atRisk > 0 ? [field.switch("confirmEmailOff", c.t("setup.understand"), { hint: c.k(emailOffWarning(atRisk)), ...only(...any("shopify", ...platforms.filter((p) => !platformKeepsEmail(p.id)).map((p) => `platform:${p.id}`))) })] : []),
    );
    const now = choiceNow(app);
    const site = app.siteUrl ?? (c.owner.apps[0]?.id === app.id ? c.owner.client.siteUrl : "") ?? "";
    return {
      fields: [...section(c.t("setup.contentFrom"), [field.select("choice", c.t("setup.contentFrom"), options, { required: true })]), ...fields],
      values: {
        choice: options.some((o) => o.value === now) ? now : (options[0]?.value ?? ""),
        siteUrl: site,
        currentUrl: site,
        shopDomain: shopify?.shopDomain ?? "",
        apiBaseUrl: app.apiBaseUrl ?? "",
        setupNote: app.setupNote ?? "",
        ...Object.fromEntries(platforms.flatMap((p) => p.fields.filter((f) => !f.secret).map((f) => [nameOf(p.id, f.name), saved?.id === p.id ? (saved.settings[f.name] ?? "") : ""]))),
      },
    };
  },
  save: {
    data: (_c, sent, _id, data) => platformForm(sent.values, data),
    action: async (data, who) => {
      const state = await saidAfter(async (form) => saveWebsiteAction({}, form))(data, who);
      if (!state) return state;
      const checked = "apiCheck" in state ? (state as { apiCheck?: { checks: { ok: boolean; label: string; detail: string | null }[] } }).apiCheck : undefined;
      if (checked) return { ok: true, message: [who.k(state.message ?? ""), ...checked.checks.filter((x) => !x.ok).map((x) => `• ${who.k(x.label)}${x.detail ? `: ${who.k(x.detail)}` : ""}`)].join("\n") };
      // "Our team will message you": done, though the form stays on its page.
      if (state.message && !state.errors && !state.values && data.get("backend") === "setup_requested") return { ok: true, message: state.message };
      return platformErrors(state, data);
    },
  },
  acts: {
    "app-type": { action: says(async (data) => chooseAppTypeAction(data), (to, who) => (/unavailable=1/.test(to) ? { ok: false, message: who.t("setup.unavailable") } : { ok: true, message: who.t("phoneLook.typeSaved") })) },
    release: { action: says(async () => releaseSiteAction(), (_to, who) => ({ ok: true, message: who.t("license.released") })), permission: "billing" },
    "staff-app": { action: says(async (data) => saveStaffAppAction(data), (_to, who) => ({ ok: true, message: who.t("builds.staffSaved") })), permission: "settings" },
    "check-api": {
      action: async (data) => {
        const { result, error } = await checkApiAction({ result: null }, data);
        return error ? { errors: { apiBaseUrl: error } } : ({ ok: true, message: undefined, result } as FormState);
      },
      shows: (c, state) => {
        const result = (state as { result?: { ok: boolean; checks: { ok: boolean; label: string; detail: string | null }[] } } | undefined)?.result;
        return result ? [{ title: c.t("setup.checkApi"), tone: result.ok ? "good" : "warn", lines: result.checks.map((x) => ({ title: c.k(x.label), detail: x.detail ? c.k(x.detail) : null, status: pill(c.t(x.ok ? "integrations.worked" : "integrations.failed"), x.ok ? "success" : "danger") })) }] : [];
      },
    },
    ...Object.fromEntries(
      PARTNERS.flatMap((p): [string, Act][] => [
        [
          `connect-${p.id}`,
          {
            data: (_c, _id, _v, data) => data.set("platform", p.id),
            // The platform's own approval page, in the browser: it can't be anywhere else.
            action: says(async (data) => platformErrors(await connectPlatformAction({}, data), data), (to) => (to.startsWith("https://") ? ({ ok: true, url: to } as FormState) : null)),
            shows: (c, state) => {
              const url = (state as { url?: string } | undefined)?.url;
              return url ? [{ title: p.name, text: c.t("phoneLook.approve", { platform: p.name }), facts: [{ label: c.t("phoneLook.openPlatform", { platform: p.name }), value: url, kind: "link" }] }] : [];
            },
          },
        ],
        [`disconnect-${p.id}`, { data: (_c, _id, _v, data) => data.set("platform", p.id), action: async (data) => disconnectPlatformAction({}, data) }],
      ]),
    ),
  },
};

/** The form of the Website step from this one's: a platform is one of the choices here, its fields named apart. */
function platformForm(values: Record<string, string>, data: FormData): void {
  const choice = values.choice ?? "";
  const platform = choice.startsWith("platform:") ? choice.slice(9) : "";
  data.set("backend", platform ? "platform" : choice);
  if (platform) data.set("platform", platform);
  if (choice === "setup_requested") data.set("siteUrl", values.currentUrl ?? "");
  for (const [name, value] of Object.entries(values)) if (platform && name.startsWith(`p_${platform}_`)) data.set(`p_${name.slice(platform.length + 3)}`, value);
}

/** Its errors beside this form's own fields. */
function platformErrors(state: FormState, data: FormData): FormState {
  if (!state.errors) return state;
  const platform = String(data.get("platform") ?? "");
  const named = { backend: "choice", platform: "choice", ...(data.get("backend") === "setup_requested" ? { siteUrl: "currentUrl" } : {}) } as Record<string, string>;
  return { ...state, errors: Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [named[name] ?? (name.startsWith("p_") ? nameOf(platform, name.slice(2)) : name), text])) };
}

/** A step goes on to the next one, or to the build it started: said instead. */
const saidAfter = (action: Runs): Runs => says(action, (to, who) => (/[?&]started=/.test(to) ? { ok: true, message: who.t(/started=auto/.test(to) ? "phoneLook.buildSoon" : "phoneLook.buildStarted") } : /\/(setup|builds)(\?|$)/.test(to) ? { ok: true, message: who.t("phoneLook.stepSaved") } : null));

// ——— Name, icon, logo, colours and design ———

const TEMPLATE_TEXT = { classic: ["setup.classic", "setup.classicText"], bold: ["setup.bold", "setup.boldText"], minimal: ["setup.minimal", "setup.minimalText"] } as const;

interface Offered {
  id: string;
  name: string;
  text: string;
  picture: string | null;
}

async function designsOf(c: Content): Promise<{ list: Offered[]; now: string | null; established: boolean }> {
  const record = await loadLayout(c.store, c.app, c.now);
  const chosen = await findDesign(c.store, c.app.design);
  const projects = projectTemplatesFor(c.app).map((t) => ({ id: projectDesignId(t.id), name: c.tk(`studio.tpl_${t.id}`), text: c.tk(`studio.tplText_${t.id}`), picture: projectTemplatePicture(t) }));
  return {
    list: [...projects, ...(await designsForApp(c.store, c.app)).map((d) => ({ id: d.id, name: c.k(d.name), text: c.k(d.description), picture: null }))],
    now: chosenProjectDesign(c.app) ?? (chosen && (await designFitsApp(c.store, chosen, c.app)) ? chosen.id : null),
    // 99.2 An app with pages of its own can take a design's look only.
    established: record.published !== null || c.app.design != null || (!isStudioProject(c.app) && record.draft.pages.some((page) => page.studio)),
  };
}

/** What a design brings besides its pages: its template, font and (a whole project's) colour. */
async function bringsOf(c: Content, id: string): Promise<{ template: string; font: string; primary: string | null } | null> {
  const record = await loadLayout(c.store, c.app, c.now);
  const project = projectTemplateOf(c.app, id);
  const lang = wordsLangOf(record.draft.languages, c.lang);
  const design = project ? null : await findDesign(c.store, id);
  const layout = project ? await projectTemplateLayout(c.store, c.app, project, c.now, { w: appWords(lang, c.app.appName ?? ""), lang }) : design ? designLayout(c.app, design, record.draft, c.now) : null;
  return layout ? { template: layout.appearance.template, font: layout.appearance.font_family ?? layout.appearance.font, primary: project?.project?.primary ?? null } : null;
}

const identity: Collection = {
  id: "app-identity",
  icon: "badge",
  group: "app",
  permission: "settings",
  modern: true,
  single: true,
  label: (c) => c.t("studio.navIdentity"),
  head: async (c) => {
    const { list, now } = await designsOf(c);
    const design = list.find((d) => d.id === now);
    return [
      { title: appLabel(c.app) === "Untitled app" ? c.k("Untitled app") : appLabel(c.app), facts: [fact(c.t("setup.design"), design?.name)], images: [c.asset(c.app.iconAssetId), c.asset(c.app.logoAssetId)] },
      ...(list.some((d) => d.picture) ? [{ title: c.t("phoneLook.designs"), lines: list.filter((d) => d.picture).map((d) => ({ title: d.name, detail: d.text, image: d.picture!.startsWith("/") ? c.link(d.picture!) : d.picture })) }] : []),
    ];
  },
  form: async (c) => {
    const app = c.app;
    const { list, now, established } = await designsOf(c);
    const others = list.filter((d) => d.id !== now).map((d) => d.id);
    return {
      fields: [
        ...section(c.t("phoneLook.nameAndIcon"), [
          field.text("appName", c.t("setup.appName"), { required: true, max: RULES.appNameMax }),
          field.text("shortName", c.t("setup.shortName"), { required: true, max: RULES.shortNameMax, hint: c.t("setup.shortNamePlaceholder") }),
          field.file("icon", c.t(app.iconAssetId ? "phoneLook.replaceIcon" : "setup.appIcon"), { accept: [".png"], max: 5, required: !app.iconAssetId, hint: `PNG, ${c.t("setup.iconHint")}` }),
          field.file("logo", c.t(app.logoAssetId ? "phoneLook.replaceLogo" : "setup.logo"), { accept: [".png", ".svg"], max: 5, hint: `PNG, SVG. ${c.t("setup.logoHint")}` }),
        ]),
        ...section(c.t("pages.colours"), [field.colour("primaryColor", c.t("setup.primaryColor"), { required: true }), field.colour("splashColor", c.t("setup.splashColor"), { required: true })]),
        ...section(c.t("setup.design"), [
          field.select("design", c.t("setup.design"), [{ value: "", label: c.t("setup.keepPages") }, ...list.map((d) => ({ value: d.id, label: d.name }))], { hint: c.t("phoneLook.designHint") }),
          field.info("about_keep", c.t("setup.keepPagesText"), { when: { field: "design", is: [""] } }),
          ...list.map((d) => field.info(`about_${d.id}`, d.text, { when: { field: "design", is: [d.id] } })),
          established && others.length ? field.select("designMode", c.t("setup.designTake"), [{ value: "", label: c.t("phoneShop.chooseOne") }, { value: "all", label: c.t("setup.designTakeAll") }, { value: "look", label: c.t("setup.designTakeLook") }], { required: true, hint: c.t("phoneLook.designReplaces"), when: { field: "design", is: others } }) : null,
          now?.startsWith("studio-") ? field.switch("reapply", c.t("setup.designReapply"), { hint: c.t("phoneLook.designReplaces"), when: { field: "design", is: [now] } }) : null,
          field.select("template", c.t("setup.template"), APP_TEMPLATES.map((value) => ({ value, label: c.t("setup.templateOption", { name: c.t(TEMPLATE_TEXT[value][0]), text: c.t(TEMPLATE_TEXT[value][1]) }) }))),
          field.find("font", c.t("setup.font"), { collection: "app-fonts", filter: "free" }, { required: true, options: named([app.font]), hint: c.t("common.fontsHint", { count: FREE_FONT_COUNT }) }),
        ]),
      ],
      values: { appName: app.appName ?? "", shortName: app.shortName ?? "", primaryColor: app.primaryColor, splashColor: app.splashColor, design: now ?? "", designMode: "", template: app.template, font: app.font },
    };
  },
  save: {
    data: async (c, { values, files }, _id, data) => {
      const { now, established } = await designsOf(c);
      const switched = values.design && values.design !== now;
      if (switched && established && !values.designMode) data.set("undecided", "1");
      if (!values.designMode) data.set("designMode", "all");
      if (values.reapply === "on") data.set("reapply", "1");
      else data.delete("reapply");
      // A design brings its template, font and colour; one changed here as well is kept.
      const brings = switched ? await bringsOf(c, values.design!) : null;
      if (brings && values.template === c.app.template) data.set("template", brings.template);
      if (brings && values.font === c.app.font) data.set("font", brings.font);
      if (brings?.primary && values.primaryColor?.toUpperCase() === c.app.primaryColor.toUpperCase()) data.set("primaryColor", brings.primary);
      data.set("iconAssetId", c.app.iconAssetId ?? "");
      data.set("logoAssetId", c.app.logoAssetId ?? "");
      for (const name of ["icon", "logo"]) if (!files[name]) data.delete(name);
    },
    action: async (data, who) => {
      if (data.get("undecided")) return { errors: { designMode: "Choose what to take from the design." } };
      for (const kind of ["icon", "logo"] as const) {
        const file = data.get(kind);
        if (!(file instanceof File)) continue;
        const upload = new FormData();
        upload.set("kind", kind);
        upload.set("file", file);
        const r = await uploadAssetAction(upload);
        if (!r.ok) return { errors: { [kind]: r.error! } };
        data.set(`${kind}AssetId`, r.id!);
      }
      const state = await saidAfter(async (form) => saveBrandingAction({}, form))(data, who);
      if (!state?.errors) return state;
      const { iconAssetId, logoAssetId, ...errors } = state.errors;
      return { ...state, errors: { ...errors, ...(iconAssetId ? { icon: /uuid/i.test(iconAssetId) ? "Upload your app icon." : iconAssetId } : {}), ...(logoAssetId ? { logo: logoAssetId } : {}) } };
    },
  },
};

export const SETUP_COLLECTIONS: readonly Collection[] = [source, identity];
