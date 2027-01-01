import { saveStudioScreensAction } from "@/app/actions/studio-screens";
import type { DashKey } from "@/i18n/dashboard";
import { formatList } from "@/i18n/format";
import { screenTextForms } from "../../../demo/screen-text-forms";
import type { FormState } from "../../../forms";
import { appLanguageName } from "../../../i18n/language-names";
import { iconLabel } from "../../../pages/icon-labels";
import { screenTextState, screenWordsIn } from "../../../pages/template-translations";
import type { CheckoutLook } from "../../../studio/checkout-look";
import * as CS from "../../../studio/course-screens";
import { darkBackground, newLaunch, withLook } from "../../../studio/launch";
import { SYSTEM_LOOKS, SYSTEM_SCREENS, systemLookFor, type SystemScreensLook } from "../../../studio/premium-chrome";
import * as S from "../../../studio/screens";
import type { AccountMenuEntry, LaunchBackground, LaunchLook, ScreenTexts, SettingsAlert, SignInLook, StudioScreens } from "../../../studio/screens";
import { followedLook, withOwnScreens, withOwnSignIn, withSignInFollowing } from "../../../studio/sign-in-look";
import { field, section } from "../build";
import type { Act, Action, Collection, Content, Field, Option, Section } from "../types";
import { Answers, applied, controlsOf, formOf, iconOptions, inside, put, shownUrl, titled, when, type Control, type WordsPlace } from "./your-studio-controls";
import { doing, draftOf, gone, movesBy, Refused, removesBy, savesBy, studioOnly, wrong, type Ask } from "./your-studio-draft";
import { pageTitle } from "./your-studio-kit";

/**
 * 326 Studio › Screens: the launch screen, the system screens' look, a
 * store's checkout, sign-in, the account menu and an academy's courses, in
 * forms of their own. The page saves them all at once; each form here sends
 * the saved ones with its part changed.
 */

interface Here {
  c: Content;
  screens: StudioScreens;
  place: WordsPlace;
  courses: boolean;
  store: boolean;
}

async function hereOf(c: Content): Promise<Here> {
  const draft = await draftOf(c);
  return { c, screens: S.draftScreensOf(c.app) ?? {}, place: { lang: draft.main, main: draft.main, languages: draft.languages }, courses: c.app.appType === "lms", store: c.app.appType === "store" };
}

const clean = (texts: ScreenTexts | undefined): ScreenTexts => Object.fromEntries(Object.entries(texts ?? {}).filter(([, v]) => v.trim()));

/** Saves the screens with one part of them changed. */
const saving = (change: (h: Here, ask: Ask) => StudioScreens | Promise<StudioScreens>) => async (ask: Ask): Promise<FormState> => {
  const h = await hereOf(ask.c);
  const next = await change(h, ask);
  if (next === h.screens) return { ok: true, message: ask.c.t("phoneStudio.savedLive") };
  const data = new FormData();
  data.set("screens", JSON.stringify(next));
  return saveStudioScreensAction({}, data);
};
const changesScreens = (change: (h: Here, ask: Ask) => StudioScreens | Promise<StudioScreens>): Act => doing(saving(change));

// Words in each language, with what the app shows in it

function worded<T extends object>(h: Here, key: keyof T & string, label: (language: string) => string, more: { max: number; long?: boolean } & Partial<Field>): Control<T> {
  const control = controlsOf<T>(h.c, h.place).texts(key, label, { ...more, languages: h.place.languages });
  const words = screenWordsIn(h.screens, screenTextForms(), h.c.app.appName);
  return {
    ...control,
    fields: (t) => {
      const texts = (t[key] as ScreenTexts | undefined) ?? {};
      return control.fields(t).map((f) => {
        const lang = f.name.slice(key.length + 1);
        if (lang === h.place.main || !texts[h.place.main]?.trim()) return f;
        const state = screenTextState(texts, lang, h.place.main, { appName: h.c.app.appName, more: words });
        const said = h.c.t(state === "own" ? "studio.textOwn" : state === "template" ? "studio.textYallapp" : "studio.textFollows", { lang: appLanguageName(lang, h.c.lang) });
        return { ...f, hint: f.hint ? `${f.hint}\n${said}` : said };
      });
    },
  };
}
const inLanguage = (c: Content, key: DashKey) => (language: string) => c.t(key, { language });
const named = (c: Content, prefix: string, values: readonly string[]): Option[] => values.map((value) => ({ value, label: c.tk(`${prefix}${value}`) }));
const textFact = (label: string, texts: ScreenTexts | undefined) => {
  const all = Object.values(clean(texts));
  return all.length ? { label, value: all.join("\n") } : null;
};

// The launch screen

function backgroundControls(h: Here, launch: LaunchLook, dark: boolean): Control<LaunchBackground>[] {
  const { t } = h.c;
  const f = controlsOf<LaunchBackground>(h.c, h.place);
  const own = { hint: t("studio.launchLookOwn") };
  return [
    f.choose("type", t("studio.launchBackground"), named(h.c, "studio.launchBg_", S.LAUNCH_BACKGROUNDS), { keepStart: true }),
    ...when<LaunchBackground>("type", ["color"], [f.colour("color", t("studio.launchColor"), own)]),
    ...when<LaunchBackground>("type", ["gradient"], [f.colour("from", t("studio.launchFrom"), { hint: t("studio.launchMain") }), f.colour("to", t("studio.launchTo"), { hint: t("studio.launchSecond") }), f.choose("direction", t("studio.launchDirection"), named(h.c, "studio.launchDir_", S.LAUNCH_DIRECTIONS), { keepStart: true })]),
    ...when<LaunchBackground>("type", ["photo"], [f.photo("image_url", t("studio.launchPhoto"), { hint: t("studio.launchNoPhoto") }), f.number("overlay", t("studio.launchOverlay"), { min: 0, max: S.LAUNCH_LIMITS.overlay, fallback: S.LAUNCH_DEFAULT_OVERLAY[launch.look][dark ? "dark" : "light"], whole: true, unit: "%" })]),
    ...when<LaunchBackground>("type", S.LAUNCH_BACKGROUNDS, [f.colour("text_color", t("studio.launchTextColor"), { hint: t("studio.launchTextAuto") })]),
  ];
}

/** In dark: the look's own, or a background of its own (one choice, so that its fields go with it). */
function darkControl(h: Here, launch: LaunchLook): Control<LaunchLook> {
  const inner = inside<LaunchLook, "background_dark">("background_dark", backgroundControls(h, launch, true), darkBackground(launch));
  const type = "background_dark.type";
  return {
    ...inner,
    fields: (l) => section(h.c.t("studio.launchInDark"), inner.fields(l).map((f) => (f.name === type ? { ...f, options: [{ value: "", label: h.c.t("studio.launchDarkOwn") }, ...(f.options ?? [])] } : f))),
    values: (l) => ({ ...inner.values!(l), ...(l.background_dark ? {} : { [type]: "" }) }),
    apply: async (l, v) => {
      if (!v.text(type)) return l.background_dark ? { ...l, background_dark: null } : l;
      return inner.apply!(l.background_dark ? l : { ...l, background_dark: darkBackground(l) }, v);
    },
  };
}

function launchControls(h: Here, launch: LaunchLook): Control<LaunchLook>[] {
  const { c } = h;
  const { t } = c;
  const f = controlsOf<LaunchLook>(c, h.place);
  return [
    { fields: () => [field.select("look", t("studio.launchLook"), named(c, "studio.launch_", S.LAUNCH_LOOKS))], values: (l) => ({ look: l.look }) },
    ...titled<LaunchLook>(`${t("studio.launchBackground")} · ${t("studio.launchInLight")}`, [inside<LaunchLook, "background">("background", backgroundControls(h, launch, false))]),
    darkControl(h, launch),
    ...titled<LaunchLook>(t("studio.launchLogo"), [
      f.choose("logo", t("studio.launchLogo"), named(c, "studio.launchLogo_", S.LAUNCH_LOGOS), { keepStart: true }),
      ...when<LaunchLook>("logo", ["picture"], [f.photo("logo_url", t("studio.launchPicture"))]),
      f.choose("logo_size", t("studio.launchSize"), S.LAUNCH_LOGO_SIZES.map((value) => ({ value, label: value.toUpperCase() })), { keepStart: true }),
      f.choose("logo_shape", t("studio.launchShape"), named(c, "studio.launchShape_", S.LAUNCH_LOGO_SHAPES), { keepStart: true }),
    ]),
    ...titled<LaunchLook>(t("phoneStudio.launchWords"), [worded<LaunchLook>(h, "title", inLanguage(c, "studio.launchTitleIn"), { max: S.LAUNCH_LIMITS.title }), worded<LaunchLook>(h, "subtitle", inLanguage(c, "studio.launchLineIn"), { max: S.LAUNCH_LIMITS.subtitle })]),
    ...titled<LaunchLook>(t("studio.launchLoader"), [f.choose("loader", t("studio.launchLoader"), named(c, "studio.launchLoader_", S.LAUNCH_LOADERS), { keepStart: true }), f.choose("theme", t("studio.launchTheme"), named(c, "studio.launchTheme_", S.LAUNCH_THEMES), { keepStart: true })]),
    ...titled<LaunchLook>(t("studio.launchColors"), [f.colour("main_color", t("studio.launchMain"), { hint: t("studio.launchProjectColors") }), f.colour("second_color", t("studio.launchSecond"), { hint: t("studio.launchProjectColors") })]),
    // Last: what follows the look (its loading sign, its background) is then what was sent.
    {
      fields: () => [],
      apply: (l, v) => {
        const look = S.LAUNCH_LOOKS.find((x) => x === v.text("look"));
        return !look || look === l.look ? l : withLook({ ...l, background: { ...S.defaultLaunchBackground(l.look), ...l.background } }, look);
      },
    },
  ];
}

// The system screens' look

function systemForm(h: Here): { fields: Field[]; values: Record<string, string>; pictures: ReturnType<typeof formOf>["pictures"] } {
  const { t, tk } = h.c;
  const system = h.screens.system ?? null;
  const looks = SYSTEM_LOOKS.map((value) => ({ value: value as string, label: tk(`studio.chromeLook_${value}`) }));
  const photo = formOf<SystemScreensLook>(system ?? { look: "photo" }, when<SystemScreensLook>("look", SYSTEM_LOOKS, [controlsOf<SystemScreensLook>(h.c, h.place).photo("image_url", t("studio.chromePhoto"), { hint: t("studio.chromeSystemPhotoHint") })]));
  const each = SYSTEM_SCREENS.map((key) => field.select(`screen.${key}`, t(`studio.chromeScreen_${key}`), [{ value: "", label: t("studio.chromeSystemSame") }, { value: "classic", label: t("studio.chromeLookClassic") }, ...looks], { when: { field: "look", is: [...SYSTEM_LOOKS] } }));
  return {
    fields: [
      field.select("look", t("studio.chromeSystemLook"), [{ value: "", label: t("studio.chromeLookClassic") }, ...looks], { hint: [t("studio.chromeLookClassicHint"), ...SYSTEM_LOOKS.map((l) => `${tk(`studio.chromeLook_${l}`)}: ${tk(`studio.chromeLookHint_${l}`)}`)].join("\n") }),
      ...photo.fields,
      ...section(t("studio.chromeSystemEach"), each),
    ],
    values: { ...photo.values, look: system?.look ?? "", ...Object.fromEntries(SYSTEM_SCREENS.map((key) => [`screen.${key}`, system?.screens?.[key] ?? ""])) },
    pictures: photo.pictures,
  };
}

async function withSystem(h: Here, { sent }: Ask): Promise<StudioScreens> {
  const look = SYSTEM_LOOKS.find((l) => l === sent.values.look);
  if (!look) return h.screens.system ? { ...h.screens, system: null } : h.screens;
  const was: SystemScreensLook = { ...(h.screens.system ?? {}), look };
  const pictured = await applied<SystemScreensLook>(was, [controlsOf<SystemScreensLook>(h.c, h.place).photo("image_url", "")], new Answers(h.c, sent));
  const screens: NonNullable<SystemScreensLook["screens"]> = {};
  for (const key of SYSTEM_SCREENS) {
    const own = sent.values[`screen.${key}`];
    if (own && own !== look && (own === "classic" || (SYSTEM_LOOKS as readonly string[]).includes(own))) screens[key] = own as (typeof screens)[typeof key];
  }
  return { ...h.screens, system: put(pictured, "screens", Object.keys(screens).length ? screens : undefined) };
}

// A store's checkout

function checkoutControls(h: Here): Control<CheckoutLook>[] {
  const { c } = h;
  const { t } = c;
  const f = controlsOf<CheckoutLook>(c, h.place);
  return [
    {
      fields: () => [field.select("look", t("studio.coTitle"), [{ value: "", label: t("studio.coLookNone") }, { value: "gift", label: t("studio.coLook_gift") }], { hint: `${t("studio.coLookNone")}: ${t("studio.coLookNoneHint")}\n${t("studio.coLook_gift")}: ${t("studio.coLookHint_gift")}` })],
      values: (x) => ({ look: x.look ?? "" }),
      apply: (x, v) => (v.text("look") === (x.look ?? "") ? x : v.text("look") === "gift" ? { ...x, look: "gift", mode: "gift" } : put(x, "look", undefined)),
    },
    ...when<CheckoutLook>("look", ["gift"], [{ ...f.colour("accent", t("studio.coAccent"), { hint: t("studio.coAccentOwn") }), apply: (x, v) => {
      const next = f.colour("accent", "").apply!(x, v) as CheckoutLook;
      return next !== x && !next.accent ? put(next, "dark_accent", undefined) : next;
    } }]),
    ...titled<CheckoutLook>(t("studio.coTitles"), ([["addons_title", "studio.coTitle_addons"], ["card_title", "studio.coTitle_card"], ["delivery_title", "studio.coTitle_delivery"]] as const).map(([key, label]) => worded<CheckoutLook>(h, key, (language) => `${t(label)} · ${language}`, { max: 40, hint: t("studio.coTitlesHint") }))),
  ];
}

// Sign-in

const SIGN_IN: SignInLook = { style: "classic", image_url: null, title: {}, subtitle: {}, show_logo: true };
const STYLE_KEYS = { classic: "Classic", photo: "Photo", card: "Card", minimal: "Minimal", premium: "Premium", band: "Band" } as const;
const PICTURED = ["photo", "card", "premium"];
const styleName = (c: Content, style: S.SignInStyle) => c.t(`studio.style${STYLE_KEYS[style]}`);
const followed = (h: Here, screen: "sign_in" | "account") => h.c.t("studio.followSystem", { look: h.c.tk(`studio.chromeLook_${followedLook(h.screens.system!, screen)}`) });
const signInStyle = (h: Here) => (systemLookFor(h.screens.system, "sign_in") ? "system" : (h.screens.sign_in?.style ?? "classic"));

function signInControls(h: Here): Control<SignInLook>[] {
  const { c } = h;
  const { t } = c;
  const f = controlsOf<SignInLook>(c, h.place);
  const band = (["background", "dark_background", "accent", "dark_accent"] as const).map((key) => f.colour(key, t(key === "background" ? "studio.bandPage" : key === "dark_background" ? "studio.bandPageDark" : key === "accent" ? "studio.bandLinks" : "studio.bandLinksDark")));
  const follows = signInStyle(h) === "system";
  return [
    {
      fields: () => [
        field.select("style", t("studio.signInLook"), [...(h.screens.system ? [{ value: "system", label: followed(h, "sign_in") }] : []), ...S.SIGN_IN_STYLES.map((value) => ({ value, label: styleName(c, value) }))], {
          hint: [...(h.screens.system ? [t("studio.signInFollowHint")] : []), ...(follows ? [t("studio.signInOwnNote")] : []), ...S.SIGN_IN_STYLES.map((s) => `${styleName(c, s)}: ${t(`studio.style${STYLE_KEYS[s]}Hint`)}`)].join("\n"),
        }),
      ],
      values: () => ({ style: signInStyle(h) }),
    },
    ...when<SignInLook>("style", PICTURED, [f.photo("image_url", t("studio.signInPhoto"))]),
    ...titled<SignInLook>(t("studio.welcomeTitle"), [worded<SignInLook>(h, "title", inLanguage(c, "studio.welcomeIn"), { max: S.SCREEN_LIMITS.title, hint: t("studio.welcomeHint") }), worded<SignInLook>(h, "subtitle", inLanguage(c, "studio.welcomeSubtitleIn"), { max: S.SCREEN_LIMITS.subtitle })]),
    f.flag("show_logo", t("studio.showLogo"), { on: true, off: false, start: true }),
    ...when<SignInLook>("style", ["band"], [
      worded<SignInLook>(h, "note", (language) => `${t("studio.bandNote")} · ${language}`, { max: S.SCREEN_LIMITS.subtitle, hint: t("studio.bandNoteHint") }),
      worded<SignInLook>(h, "email_label", (language) => `${t("studio.bandEmailLabel")} · ${language}`, { max: S.SCREEN_LIMITS.label, hint: t("studio.bandEmailLabelHint") }),
      f.plain("register_url", t("studio.bandRegister"), { type: "url", hint: t("studio.bandRegisterHint") }),
      ...band,
    ]),
  ];
}

async function withSignIn(h: Here, { c, sent }: Ask): Promise<StudioScreens> {
  const style = sent.values.style ?? "";
  const was = h.screens.sign_in ?? SIGN_IN;
  let next = await applied<SignInLook>(was, signInControls(h), new Answers(c, sent));
  if (style === "system") {
    if (!h.screens.system) throw wrong("style", c.t("phoneStudio.choose"));
    return withSignInFollowing(next === was ? h.screens : { ...h.screens, sign_in: next });
  }
  const own = S.SIGN_IN_STYLES.find((s) => s === style);
  if (!own) throw wrong("style", c.t("phoneStudio.choose"));
  // A look with a photo takes the one the project had when it has none of its own.
  if (PICTURED.includes(own) && !next.image_url && own !== was.style && h.screens.system?.image_url) next = { ...next, image_url: h.screens.system.image_url };
  if (next === was && own === signInStyle(h)) return h.screens;
  return withOwnSignIn({ ...h.screens, sign_in: next }, own);
}

// The account menu's top

const HEADER_KEYS = { plain: "Plain", card: "Card", cover: "Cover", tiles: "Tiles", night: "Night", academy: "Academy", ledger: "Ledger" } as const;
const GROUPED = ["plain", "card", "ledger"];
const NIGHT_GOLD = "#D9B36C";
const headerOf = (h: Here) => (systemLookFor(h.screens.system, "account") ? "system" : (h.screens.account_menu?.header ?? "plain"));
const headerName = (c: Content, header: S.AccountHeader) => c.t(`studio.menuTop${HEADER_KEYS[header]}`);
const itemsOf = (h: Here): AccountMenuEntry[] => S.menuWithAllItems(h.screens.account_menu?.items);

function menuForm(h: Here) {
  const { t } = h.c;
  const menu = h.screens.account_menu;
  return {
    fields: [
      field.select("header", t("studio.menuTop"), [...(h.screens.system ? [{ value: "system", label: followed(h, "account") }] : []), ...S.ACCOUNT_HEADERS.map((value) => ({ value, label: headerName(h.c, value) }))], {
        hint: [...(h.screens.system ? [t("studio.menuTopFollowHint")] : []), ...S.ACCOUNT_HEADERS.map((x) => `${headerName(h.c, x)}: ${t(`studio.menuTop${HEADER_KEYS[x]}Hint`)}`)].join("\n"),
      }),
      field.colour("accent", t("studio.nightAccent"), { when: { field: "header", is: ["night"] } }),
      field.switch("tiles", t("studio.menuListTiles"), { hint: t("studio.menuListTilesHint"), when: { field: "header", is: GROUPED } }),
    ],
    values: { header: headerOf(h), accent: menu?.accent ?? NIGHT_GOLD, tiles: menu?.list === "tiles" ? "on" : "" },
  };
}

function withMenu(h: Here, { c, sent }: Ask): StudioScreens {
  const chosen = sent.values.header ?? "";
  const was = h.screens.account_menu ?? null;
  const header = S.ACCOUNT_HEADERS.find((x) => x === chosen);
  if (!header && !(chosen === "system" && h.screens.system)) throw wrong("header", c.t("phoneStudio.choose"));
  const accent = (sent.values.accent ?? "").toUpperCase();
  if (header === "night" && accent && !/^#[0-9A-F]{6}$/.test(accent)) throw wrong("accent", c.t("phoneStudio.colour"));
  const { accent: _a, list: _l, ...rest } = was ?? { header: "plain" as const, items: [] };
  void [_a, _l];
  const shown = header ?? rest.header;
  const tiles = header && !GROUPED.includes(header) ? was?.list === "tiles" : sent.values.tiles === "on";
  const menu: S.AccountMenu = { ...rest, header: shown, items: itemsOf(h), ...(shown === "night" && accent && accent !== NIGHT_GOLD ? { accent } : {}), ...(tiles ? { list: "tiles" } : {}) };
  return { ...h.screens, account_menu: menu, ...(h.screens.system ? { system: withOwnScreens(h.screens.system, { account: header ? "classic" : null }) } : {}) };
}

// An academy's screens

type CourseScreens = CS.CourseScreens;

const courseLookControls = (h: Here): Control<CourseScreens>[] => {
  const { t, tk } = h.c;
  const f = controlsOf<CourseScreens>(h.c, h.place);
  return [
    {
      fields: () => [field.select("look", t("studio.csTitle"), [{ value: "", label: t("studio.csLookNone") }, ...named(h.c, "studio.csLook_", CS.COURSE_LOOKS)], { hint: [`${t("studio.csLookNone")}: ${t("studio.csLookNoneHint")}`, ...CS.COURSE_LOOKS.map((l) => `${tk(`studio.csLook_${l}`)}: ${tk(`studio.csLookHint_${l}`)}`)].join("\n") })],
      values: () => ({ look: h.screens.courses?.look ?? "" }),
    },
    ...when<CourseScreens>("look", CS.COURSE_LOOKS, [f.colour("accent", t("studio.csAccent"), { hint: t("studio.csAccentHint") }), f.flag("buttons", t("studio.csButtonsFlat"), { on: "flat" })]),
  ];
};

type Part = "card" | "page" | "lesson" | "my_courses";
const PARTS = { card: CS.CARD_PARTS, page: CS.PAGE_PARTS, lesson: CS.LESSON_PARTS, my_courses: CS.MINE_PARTS } as const;
const SCREEN_TITLES = { card: "card", page: "page", lesson: "lesson", my_courses: "mine" } as const;

/** One of the course screens in the look: each option is the look's own until another is chosen. */
function partControls(h: Here, part: Part): Control<CourseScreens>[] {
  const { c } = h;
  const { t, tk } = c;
  const value = h.screens.courses!;
  const own = CS.COURSE_LOOK_DEFAULTS[value.look][part] as Record<string, string | number>;
  const option = (name: string, values: readonly string[]): [string, Option[]] => [tk(`studio.csOpt_${part}_${name}`), [{ value: "", label: t("studio.csLooksOwn", { value: tk(`studio.csVal_${name}_${own[name]}`) }) }, ...named(c, `studio.csVal_${name}_`, values)]];
  const shows = PARTS[part].map((p) => ({ value: p as string, label: tk(`studio.csPart_${part}_${p}`) }));
  const resolved = CS.resolveCourseScreens(value);
  switch (part) {
    case "card": {
      const f = controlsOf<CS.CourseCardDesign>(c, h.place);
      return [inside<CourseScreens, "card">("card", [f.choose("layout", ...option("layout", CS.CARD_LAYOUTS)), f.choose("ratio", ...option("ratio", CS.CARD_RATIOS)), f.number("scrim", t("studio.csOpt_card_scrim"), { min: 0, max: CS.COURSE_SCREEN_LIMITS.scrim, fallback: resolved.card.scrim, whole: true, unit: "%" }), f.number("radius", t("studio.csOpt_card_radius"), { min: 0, max: CS.COURSE_SCREEN_LIMITS.radius, fallback: resolved.card.radius, whole: true, unit: "px" }), f.shows("hide", t("studio.csShows"), shows)], { hide: [] })];
    }
    case "page": {
      const f = controlsOf<CS.CoursePageDesign>(c, h.place);
      return [inside<CourseScreens, "page">("page", [f.choose("hero", ...option("hero", CS.PAGE_HEROES)), f.choose("bar", ...option("bar", CS.PAGE_BARS)), f.flag("text", t("studio.csTextMuted"), { on: "muted" }), f.shows("hide", t("studio.csShows"), shows), worded<CS.CoursePageDesign>(h, "cta", (language) => `${t("studio.csCta")} · ${language}`, { max: CS.COURSE_SCREEN_LIMITS.cta, hint: t("studio.csCtaHint") })], { hide: [] })];
    }
    case "lesson": {
      const f = controlsOf<CS.LessonDesign>(c, h.place);
      return [inside<CourseScreens, "lesson">("lesson", [f.choose("player", ...option("player", CS.LESSON_PLAYERS)), f.choose("progress", ...option("progress", CS.LESSON_PROGRESS)), f.flag("layout", t("studio.csLessonLedger"), { on: "ledger" }), f.flag("start", t("studio.csLessonPoster"), { on: "poster" }), f.shows("hide", t("studio.csShows"), shows)], { hide: [] })];
    }
    case "my_courses": {
      const f = controlsOf<CS.MyCoursesDesign>(c, h.place);
      return [inside<CourseScreens, "my_courses">("my_courses", [f.choose("layout", ...option("layout", CS.MINE_LAYOUTS)), f.choose("progress", ...option("progress", CS.MINE_PROGRESS)), f.shows("hide", t("studio.csShows"), shows), worded<CS.MyCoursesDesign>(h, "headline", (language) => `${t("studio.csHeadline")} · ${language}`, { max: CS.COURSE_SCREEN_LIMITS.headline, hint: t("studio.csHeadlineHint") })], { hide: [] })];
    }
  }
}
type Words = NonNullable<CourseScreens["words"]>;
const wordControls = (h: Here): Control<CourseScreens>[] => [inside<CourseScreens, "words">("words", CS.COURSE_WORDS.map((word) => worded<Words>(h, word, (language) => `${h.c.t(`studio.csWord_${word}`)} · ${language}`, { max: CS.COURSE_SCREEN_LIMITS.word })))];

const changesCourses = (controls: (h: Here) => Control<CourseScreens>[]) =>
  changesScreens(async (h, { c, sent }) => {
    const was = h.screens.courses;
    if (!was) throw gone(c);
    const next = await applied<CourseScreens>(was, controls(h), new Answers(c, sent));
    return next === was ? h.screens : { ...h.screens, courses: next };
  });

/** Each screen's own look, where the course look above leaves it. */
function looksForm(h: Here) {
  const { t } = h.c;
  const looks = h.screens.looks ?? {};
  const own = { value: "", label: t("studio.chromeLookClassic") };
  return {
    fields: [
      field.select("catalog", t("phoneStudio.catalogLook"), [own, { value: "explore", label: t("phoneStudio.catalogExplore") }, { value: "sheet", label: t("phoneStudio.contactSheet") }], { hint: `${t("studio.look_catalog")}\n${t("studio.look_catalog_sheet")}` }),
      field.select("my_courses", t("studio.csScreen_mine"), [own, { value: "premium", label: t("phoneStudio.premiumLook") }, { value: "sheet", label: t("phoneStudio.contactSheet") }], { hint: `${t("studio.look_my_courses")}\n${t("studio.look_my_courses_sheet")}` }),
      ...(["lesson", "code", "cart"] as const).map((key) => field.switch(key, t(`studio.look_${key}`))),
    ],
    values: { catalog: looks.catalog ?? "", my_courses: looks.my_courses ?? "", ...Object.fromEntries((["lesson", "code", "cart"] as const).map((key) => [key, looks[key] ? "on" : ""])) },
  };
}

const cardControls = (h: Here): Control<S.CourseCardLook>[] => {
  const f = controlsOf<S.CourseCardLook>(h.c, h.place);
  return [
    f.choose("style", h.c.t("studio.courseCardTitle"), named(h.c, "studio.courseCard_", S.COURSE_CARD_STYLES), { keepStart: true, hint: h.c.t("studio.courseCardText") }),
    f.number("radius", h.c.t("studio.courseCardCorners"), { min: 0, max: 32, fallback: 16, whole: true, unit: "px" }),
    f.shows("hide", h.c.t("studio.courseCardShows"), named(h.c, "studio.courseFact_", S.COURSE_CARD_FACTS)),
  ];
};
const pageControls = (h: Here): Control<S.CoursePageLook>[] => {
  const { t } = h.c;
  const f = controlsOf<S.CoursePageLook>(h.c, h.place);
  return [
    f.choose("cover", t("studio.coursePageCover"), named(h.c, "studio.coursePage_cover_", S.COURSE_PAGE_COVERS), { keepStart: true }),
    f.choose("bar", t("studio.coursePageBar"), named(h.c, "studio.coursePage_bar_", S.COURSE_PAGE_BARS), { keepStart: true }),
    f.flag("look", t("studio.coursePagePremium"), { on: "premium" }),
    f.choose("first_tab", t("studio.coursePageFirst"), [{ value: "", label: t("studio.coursePageFirstAuto") }, ...named(h.c, "studio.coursePageTab_", S.COURSE_PAGE_TABS)]),
    f.shows("hide", t("studio.coursePageShows"), named(h.c, "studio.coursePageFact_", S.COURSE_PAGE_FACTS)),
  ];
};
const CARD: S.CourseCardLook = { style: "classic", hide: [] };
const PAGE: S.CoursePageLook = { cover: "classic", bar: "classic", hide: [] };

// Settings, the notifications and the search

function moreForm(h: Here) {
  const { t } = h.c;
  const { languages } = h.place;
  const words = h.screens.search?.suggestions ?? [];
  return {
    fields: [
      field.switch("cards", t("studio.settingsCards"), { hint: t("studio.settingsCardsHint") }),
      field.switch("grouped", t("studio.look_notifications"), { hint: t("studio.look_notificationsHint") }),
      ...(h.courses
        ? [
            field.switch("search", t("studio.searchPage"), { hint: t("studio.searchPageHint") }),
            field.rows("words", t("phoneStudio.searchWords"), languages.map((l) => field.text(l, t("studio.searchWordIn", { language: appLanguageName(l, h.c.lang) }), { max: S.SCREEN_LIMITS.label })), S.SCREEN_LIMITS.suggestions, { when: { field: "search", is: ["on"] } }),
          ]
        : []),
    ],
    values: { cards: h.screens.settings ? "on" : "", grouped: h.screens.looks?.notifications ? "on" : "", search: h.screens.search ? "on" : "" },
    rows: { words: words.map((w) => Object.fromEntries(languages.map((l) => [l, w[l] ?? ""]))) },
  };
}

function withMore(h: Here, { sent }: Ask): StudioScreens {
  const { notifications: _n, ...looks } = h.screens.looks ?? {};
  void _n;
  const words = (sent.rows.words ?? []).map((row) => clean(Object.fromEntries(h.place.languages.map((l) => [l, (row[l] ?? "").trim()])))).filter((w) => Object.keys(w).length);
  return {
    ...h.screens,
    settings: sent.values.cards === "on" ? (h.screens.settings ?? { look: "cards", alerts: S.SETTINGS_ALERTS.map((key) => ({ key, hidden: false, title: {}, line: {} })) }) : null,
    looks: sent.values.grouped === "on" ? { ...looks, notifications: "grouped" } : looks,
    ...(h.courses ? { search: sent.values.search === "on" ? { suggestions: words } : null } : {}),
  };
}

// The page

const has: Collection["has"] = (app) => studioOnly(app) && S.studioScreensOn(app);
const common = { group: "app", permission: "settings", modern: true, has } as const;

export const screens: Collection = {
  ...common,
  id: "studio-screens",
  icon: "smartphone",
  page: true,
  label: (c) => c.t("studio.screensTitle"),
  detail: async (c) => {
    const h = await hereOf(c);
    const { t, tk } = c;
    const { screens: s } = h;
    const launch = s.launch ?? newLaunch();
    const own = t("studio.chromeLookClassic");
    const change = (id: string, form: Partial<Action>): Action => ({ id, label: t("phoneStudio.change"), ...form });
    const items = itemsOf(h);
    const sections: (Section | false)[] = [
      { title: null, text: t("studio.screensIntro") },
      {
        title: t("studio.launchTitle"),
        text: `${t("studio.launchText")}\n${t("studio.launchNote")}`,
        facts: [{ label: t("studio.launchLook"), value: s.launch ? tk(`studio.launch_${launch.look}`) : own }, { label: t("studio.launchBackground"), value: tk(`studio.launchBg_${launch.background.type}`) }, { label: t("studio.launchLoader"), value: tk(`studio.launchLoader_${launch.loader}`) }, textFact(t("phoneStudio.launchWords"), launch.title)],
        images: [shownUrl(c, launch.background.image_url), shownUrl(c, launch.background_dark?.image_url), shownUrl(c, launch.logo_url)],
        actions: [change("launch", formOf<LaunchLook>(launch, launchControls(h, launch)))],
      },
      {
        title: t("studio.chromeSystemTitle"),
        text: t("studio.chromeSystemText"),
        facts: [{ label: t("studio.chromeSystemLook"), value: s.system ? tk(`studio.chromeLook_${s.system.look}`) : own }, ...Object.entries(s.system?.screens ?? {}).map(([key, look]) => ({ label: tk(`studio.chromeScreen_${key}`), value: look === "classic" ? own : tk(`studio.chromeLook_${look}`) }))],
        images: [shownUrl(c, s.system?.image_url)],
        actions: [change("system", systemForm(h))],
      },
      h.store && {
        title: t("studio.coTitle"),
        text: t("studio.coText"),
        facts: [{ label: t("studio.chromeSystemLook"), value: t(s.checkout?.look === "gift" ? "studio.coLook_gift" : "studio.coLookNone") }, textFact(t("studio.coTitle_addons"), s.checkout?.addons_title), textFact(t("studio.coTitle_card"), s.checkout?.card_title), textFact(t("studio.coTitle_delivery"), s.checkout?.delivery_title)],
        actions: [change("checkout", formOf<CheckoutLook>(s.checkout ?? {}, checkoutControls(h)))],
      },
      {
        title: t("studio.signInLook"),
        facts: [{ label: t("phoneStudio.look"), value: signInStyle(h) === "system" ? followed(h, "sign_in") : styleName(c, s.sign_in?.style ?? "classic") }, textFact(t("studio.welcomeTitle"), s.sign_in?.title), textFact(t("phoneStudio.lineUnder"), s.sign_in?.subtitle)],
        images: [shownUrl(c, s.sign_in?.image_url)],
        actions: [change("sign_in", formOf<SignInLook>(s.sign_in ?? SIGN_IN, signInControls(h)))],
      },
      {
        title: t("studio.accountMenu"),
        text: `${t("studio.menuNote")}\n${t("studio.signOutLast")}`,
        facts: [{ label: t("studio.menuTop"), value: headerOf(h) === "system" ? followed(h, "account") : headerName(c, s.account_menu?.header ?? "plain") }, { label: t("phoneStudio.menuEntries"), value: t("phoneStudio.shownOf", { count: items.filter((e) => !e.hidden).length, total: items.length }), to: { collection: "studio-menu" } }],
        actions: [change("menu", menuForm(h))],
      },
    ];
    if (h.courses) {
      const courses = s.courses ?? null;
      const card = s.course_card ?? CARD;
      const page = s.course_page ?? PAGE;
      sections.push(
        { title: t("studio.csTitle"), text: t("studio.csText"), facts: [{ label: t("phoneStudio.look"), value: courses ? tk(`studio.csLook_${courses.look}`) : t("studio.csLookNone") }, courses?.accent ? { label: t("studio.csAccent"), value: courses.accent } : null], actions: [change("courses", formOf<CourseScreens>(courses ?? { look: "cinema" }, courseLookControls(h)))] },
        ...(courses
          ? [
              ...(["card", "page", "lesson", "my_courses"] as const).map((part) => ({ title: `${t("studio.csTitle")} · ${t(`studio.csScreen_${SCREEN_TITLES[part]}`)}`, actions: [change(`courses_${part}`, formOf<CourseScreens>(courses, partControls(h, part)))] })),
              { title: t("studio.csWords"), facts: CS.COURSE_WORDS.map((word) => textFact(t(`studio.csWord_${word}`), courses.words?.[word])), actions: [change("courses_words", formOf<CourseScreens>(courses, wordControls(h)))] },
            ]
          : []),
        { title: t("studio.looksTitle"), text: t("studio.looksText"), actions: [change("looks", looksForm(h))] },
        { title: t("studio.courseCardTitle"), text: t("studio.courseCardText"), facts: [{ label: t("phoneStudio.look"), value: tk(`studio.courseCard_${card.style}`) }, { label: t("studio.courseCardShows"), value: formatList(c.lang, S.COURSE_CARD_FACTS.filter((x) => !card.hide.includes(x)).map((x) => t(`studio.courseFact_${x}`))) }], actions: [change("course_card", formOf<S.CourseCardLook>(card, cardControls(h)))] },
        { title: t("studio.coursePageTitle"), text: t("studio.coursePageText"), facts: [{ label: t("studio.coursePageCover"), value: tk(`studio.coursePage_cover_${page.cover}`) }, { label: t("studio.coursePageBar"), value: tk(`studio.coursePage_bar_${page.bar}`) }], actions: [change("course_page", formOf<S.CoursePageLook>(page, pageControls(h)))] },
      );
    }
    sections.push({
      title: t("studio.moreScreensTitle"),
      text: t("studio.moreScreensText"),
      facts: [{ label: t("studio.settingsCards"), value: t(s.settings ? "phoneStudio.yes" : "phoneStudio.no") }, h.courses && s.settings ? { label: t("studio.settingsAlerts"), value: t("phoneStudio.numberOf", { count: alertsOf(h).filter((a) => !a.hidden).length }), to: { collection: "studio-alerts" } } : null, { label: t("phoneStudio.groupedNotifications"), value: t(s.looks?.notifications ? "phoneStudio.yes" : "phoneStudio.no") }, h.courses ? { label: t("studio.searchPage"), value: t(s.search ? "phoneStudio.yes" : "phoneStudio.no") } : null],
      actions: [change("more", moreForm(h))],
    });
    return { title: t("studio.screensTitle"), sections: sections.filter((x): x is Section => Boolean(x)), actions: [{ id: "back_to_own", label: t("studio.backToAppOwn"), tone: "danger", confirm: t("phoneStudio.backToOwnAsk") }] };
  },
  acts: {
    launch: changesScreens(async (h, { c, sent }) => {
      const was = h.screens.launch ?? newLaunch();
      return { ...h.screens, launch: await applied<LaunchLook>(was, launchControls(h, was), new Answers(c, sent)) };
    }),
    system: changesScreens(withSystem),
    checkout: changesScreens(async (h, { c, sent }) => {
      const was = h.screens.checkout ?? {};
      const next = await applied<CheckoutLook>(was, checkoutControls(h), new Answers(c, sent));
      if (next === was) return h.screens;
      const kept = Object.fromEntries(Object.entries(next).filter(([, v]) => typeof v !== "object" || v === null || Object.keys(v).length)) as CheckoutLook;
      return { ...h.screens, checkout: Object.keys(kept).length ? kept : null };
    }),
    sign_in: changesScreens(withSignIn),
    menu: changesScreens(withMenu),
    courses: changesScreens(async (h, { c, sent }) => {
      const look = CS.COURSE_LOOKS.find((l) => l === sent.values.look);
      if (!look) return h.screens.courses ? { ...h.screens, courses: null } : h.screens;
      return { ...h.screens, courses: await applied<CourseScreens>({ ...(h.screens.courses ?? {}), look }, courseLookControls(h), new Answers(c, sent)) };
    }),
    courses_card: changesCourses((h) => partControls(h, "card")),
    courses_page: changesCourses((h) => partControls(h, "page")),
    courses_lesson: changesCourses((h) => partControls(h, "lesson")),
    courses_my_courses: changesCourses((h) => partControls(h, "my_courses")),
    courses_words: changesCourses(wordControls),
    looks: changesScreens((h, { sent: { values: v } }) => {
      const looks: S.ScreenLooks = { ...(h.screens.looks?.notifications ? { notifications: "grouped" } : {}) };
      if (v.catalog === "explore" || v.catalog === "sheet") looks.catalog = v.catalog;
      if (v.my_courses === "premium" || v.my_courses === "sheet") looks.my_courses = v.my_courses;
      for (const key of ["lesson", "code", "cart"] as const) if (v[key] === "on") looks[key] = "premium";
      return { ...h.screens, looks };
    }),
    course_card: changesScreens(async (h, { c, sent }) => ({ ...h.screens, course_card: await applied<S.CourseCardLook>(h.screens.course_card ?? CARD, cardControls(h), new Answers(c, sent)) })),
    course_page: changesScreens(async (h, { c, sent }) => ({ ...h.screens, course_page: await applied<S.CoursePageLook>(h.screens.course_page ?? PAGE, pageControls(h), new Answers(c, sent)) })),
    more: changesScreens(withMore),
    back_to_own: doing(async () => {
      const data = new FormData();
      data.set("back_to_own", "1");
      return saveStudioScreensAction({}, data);
    }),
  },
};

// The account menu's entries

/** An entry of the app by its key, one of the owner's by its place among them. */
const entryId = (items: readonly AccountMenuEntry[], i: number) => (items[i]!.key === "link" ? `link:${items.slice(0, i).filter((e) => e.key === "link").length + 1}` : items[i]!.key);
const indexOf = (items: readonly AccountMenuEntry[], id: string) => items.findIndex((_, i) => entryId(items, i) === id);
const entryName = (h: Here, e: AccountMenuEntry) => e.label[h.c.lang] || e.label[h.place.main] || Object.values(e.label)[0] || h.c.t(e.key === "link" ? "studio.ownEntry" : `studio.item_${e.key}`);
const isRequired = (e: AccountMenuEntry) => e.key !== "link" && S.REQUIRED_ACCOUNT_ITEMS.includes(e.key);

const withItems = (h: Here, items: AccountMenuEntry[]): StudioScreens => ({ ...h.screens, account_menu: { ...(h.screens.account_menu ?? { header: "plain" }), items } });
const changesItems = (change: (items: AccountMenuEntry[], i: number, ask: Ask, h: Here) => AccountMenuEntry[] | Promise<AccountMenuEntry[]>) =>
  saving(async (h, ask) => {
    const items = itemsOf(h);
    const i = ask.id ? indexOf(items, ask.id) : -1;
    if (ask.id && i < 0) throw gone(ask.c);
    return withItems(h, await change(items, i, ask, h));
  });

async function entryControls(h: Here, e: AccountMenuEntry): Promise<Control<AccountMenuEntry>[]> {
  const { c } = h;
  const { t } = c;
  const f = controlsOf<AccountMenuEntry>(c, h.place);
  const draft = await draftOf(c);
  const goes = e.url ? "url" : e.page_slug ? "page" : "";
  return [
    worded<AccountMenuEntry>(h, "label", inLanguage(c, "studio.itemNameIn"), { max: S.SCREEN_LIMITS.label }),
    ...(GROUPED.includes(headerOf(h)) ? [worded<AccountMenuEntry>(h, "section", inLanguage(c, "studio.itemSectionIn"), { max: S.SCREEN_LIMITS.label })] : []),
    { fields: () => [field.select("icon", t("studio.itemIcon"), [{ value: "", label: t("studio.appIcon") }, ...iconOptions(c, false)])], values: (x) => ({ icon: x.icon ?? "" }), apply: (x, v) => (v.text("icon") === (x.icon ?? "") ? x : { ...x, icon: v.text("icon") || null }) },
    ...(e.key === "link"
      ? [
          { fields: () => [field.select("goes", t("phoneStudio.opens"), [{ value: "url", label: t("studio.linkUrl") }, { value: "page", label: t("studio.linkPage") }], { required: true })], values: () => ({ goes: goes || "url" }) },
          { fields: () => [field.url("url", t("studio.linkUrl"), { when: { field: "goes", is: ["url"] } })], values: (x: AccountMenuEntry) => ({ url: x.url ?? "" }) },
          {
            fields: () => [field.select("page_slug", t("studio.linkPage"), draft.layout.pages.map((p) => ({ value: p.slug, label: pageTitle(c, p, draft.main) })), { when: { field: "goes", is: ["page"] } })],
            values: (x: AccountMenuEntry) => ({ page_slug: x.page_slug ?? draft.layout.pages[0]?.slug ?? "" }),
            apply: (x: AccountMenuEntry, v: Answers) => (v.text("goes") === "page" ? { ...x, page_slug: v.text("page_slug") || null, url: null } : { ...x, url: v.text("url"), page_slug: null }),
          },
        ]
      : [f.info("own", t(isRequired(e) ? "studio.alwaysShown" : "phoneStudio.appEntry"))]),
  ];
}
const newEntry = (): AccountMenuEntry => ({ key: "link", hidden: false, label: {}, icon: "link", url: "" });

export const menu: Collection = {
  ...common,
  id: "studio-menu",
  icon: "list",
  listed: false,
  label: (c) => c.t("studio.accountMenu"),
  addLabel: (c) => c.t("studio.addEntry"),
  head: async (c) => [{ title: null, text: `${c.t("studio.menuNote")}\n${c.t("studio.signOutLast")}` }],
  bulk: (c) => [{ id: "hide", label: c.t("studio.hideItem") }, { id: "show", label: c.t("studio.showItem") }],
  list: async (c) => {
    const h = await hereOf(c);
    const items = itemsOf(h);
    return items.map((e, i) => ({ id: entryId(items, i), title: entryName(h, e), subtitle: Object.values(clean(e.section))[0] ?? null, icon: e.icon, status: isRequired(e) ? { label: c.t("studio.alwaysShown"), tone: "neutral" } : e.hidden ? { label: c.t("studio.hiddenInApp"), tone: "warn" } : null, meta: [e.key === "link" ? e.url || e.page_slug : null] }));
  },
  detail: async (c, id) => {
    const h = await hereOf(c);
    const e = itemsOf(h)[indexOf(itemsOf(h), id)];
    if (!e) return null;
    return {
      title: entryName(h, e),
      status: e.hidden ? { label: c.t("studio.hiddenInApp"), tone: "warn" } : null,
      sections: [{ title: null, text: isRequired(e) ? c.t("studio.alwaysShown") : null, facts: [textFact(c.t("phoneStudio.name"), e.label), textFact(c.t("phoneStudio.groupHeading"), e.section), e.icon ? { label: c.t("studio.itemIcon"), value: iconLabel(e.icon, (key) => c.t(key)) } : null, e.url ? { label: c.t("phoneStudio.opens"), value: e.url, kind: "link" } : e.page_slug ? { label: c.t("phoneStudio.opens"), value: e.page_slug, to: { collection: "studio-pages", item: e.page_slug } } : null] }],
      actions: isRequired(e) ? [] : [{ id: e.hidden ? "show" : "hide", label: c.t(e.hidden ? "studio.showItem" : "studio.hideItem") }],
      canDelete: e.key === "link",
      deleteText: c.t("studio.removeEntry"),
    };
  },
  form: async (c, id) => {
    const h = await hereOf(c);
    const items = itemsOf(h);
    if (!id && items.filter((e) => e.key === "link").length >= S.SCREEN_LIMITS.links) return { fields: [field.info("full", c.t("phoneStudio.fullList", { max: S.SCREEN_LIMITS.links }))], values: {} };
    const e = id ? items[indexOf(items, id)] : newEntry();
    return e ? formOf<AccountMenuEntry>(e, await entryControls(h, e)) : null;
  },
  save: savesBy(
    changesItems(async (items, i, { c, id, sent }, h) => {
      if (!id && items.filter((e) => e.key === "link").length >= S.SCREEN_LIMITS.links) throw new Refused(c.t("phoneStudio.fullList", { max: S.SCREEN_LIMITS.links }));
      const was = id ? items[i]! : newEntry();
      const next = await applied<AccountMenuEntry>(was, await entryControls(h, was), new Answers(c, sent));
      const made = { ...put(next, "section", Object.keys(clean(next.section)).length ? clean(next.section) : undefined), label: clean(next.label) };
      return id ? items.map((e, at) => (at === i ? made : e)) : [...items, made];
    }),
  ),
  remove: removesBy(
    changesItems((items, i, { c }) => {
      if (items[i]!.key !== "link") throw gone(c);
      return items.filter((_, at) => at !== i);
    }),
  ),
  move: movesBy(
    changesItems((items, i, { step }) => {
      const to = i + (step === "up" ? -1 : 1);
      if (to < 0 || to >= items.length) return items;
      const next = [...items];
      [next[i], next[to]] = [next[to]!, next[i]!];
      return next;
    }),
  ),
  acts: Object.fromEntries(
    (["hide", "show"] as const).map((way) => [
      way,
      doing(
        saving((h, ask) => {
          const items = itemsOf(h);
          const ids = new Set(ask.id ? [ask.id] : ask.items);
          return withItems(h, items.map((e, i) => (ids.has(entryId(items, i)) && !isRequired(e) ? { ...e, hidden: way === "hide" } : e)));
        }),
      ),
    ]),
  ),
};

// An academy's alerts in Settings

/** Every alert the app knows: the saved ones in their order, then the rest. */
const alertsOf = (h: Here): SettingsAlert[] => {
  const saved = h.screens.settings?.alerts ?? [];
  return [...saved, ...S.SETTINGS_ALERTS.filter((key) => !saved.some((a) => a.key === key)).map((key) => ({ key, hidden: false, title: {}, line: {} }))];
};
const changesAlerts = (change: (alerts: SettingsAlert[], i: number, ask: Ask, h: Here) => SettingsAlert[] | Promise<SettingsAlert[]>) =>
  saving(async (h, ask) => {
    const alerts = alertsOf(h);
    const i = alerts.findIndex((a) => a.key === ask.id);
    if (i < 0 || !h.screens.settings) throw gone(ask.c);
    return { ...h.screens, settings: { ...h.screens.settings, alerts: await change(alerts, i, ask, h) } };
  });
const alertControls = (h: Here): Control<SettingsAlert>[] => [worded<SettingsAlert>(h, "title", inLanguage(h.c, "studio.itemNameIn"), { max: S.SCREEN_LIMITS.label }), worded<SettingsAlert>(h, "line", inLanguage(h.c, "studio.alertLineIn"), { max: S.SCREEN_LIMITS.line })];

export const alerts: Collection = {
  ...common,
  id: "studio-alerts",
  icon: "notifications",
  listed: false,
  has: (app) => Boolean(has!(app)) && app.appType === "lms",
  label: (c) => c.t("studio.settingsAlerts"),
  list: async (c) => alertsOf(await hereOf(c)).map((a) => ({ id: a.key, title: c.t(`studio.alert_${a.key}`), subtitle: Object.values(clean(a.title))[0] ?? null, status: a.hidden ? { label: c.t("studio.hiddenInApp"), tone: "warn" } : null })),
  detail: async (c, id) => {
    const a = alertsOf(await hereOf(c)).find((x) => x.key === id);
    return a ? { title: c.t(`studio.alert_${a.key}`), sections: [{ title: null, facts: [textFact(c.t("phoneStudio.name"), a.title), textFact(c.t("phoneStudio.lineUnder"), a.line)] }], actions: [{ id: a.hidden ? "show" : "hide", label: c.t(a.hidden ? "studio.showItem" : "studio.hideItem") }] } : null;
  },
  form: async (c, id) => {
    const h = await hereOf(c);
    const a = alertsOf(h).find((x) => x.key === id);
    return a ? formOf<SettingsAlert>(a, alertControls(h)) : null;
  },
  save: savesBy(changesAlerts(async (all, i, { c, sent }, h) => {
    const next = await applied<SettingsAlert>(all[i]!, alertControls(h), new Answers(c, sent));
    return all.map((a, at) => (at === i ? next : a));
  })),
  move: movesBy(changesAlerts((all, i, { step }) => {
    const to = i + (step === "up" ? -1 : 1);
    if (to < 0 || to >= all.length) return all;
    const next = [...all];
    [next[i], next[to]] = [next[to]!, next[i]!];
    return next;
  })),
  acts: { hide: doing(changesAlerts((all, i) => all.map((a, at) => (at === i ? { ...a, hidden: true } : a)))), show: doing(changesAlerts((all, i) => all.map((a, at) => (at === i ? { ...a, hidden: false } : a)))) },
};
