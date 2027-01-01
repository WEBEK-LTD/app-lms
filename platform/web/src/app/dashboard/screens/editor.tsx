"use client";

import { useActionState, useMemo, useState, type ReactNode, Fragment } from "react";
import { saveStudioScreensAction } from "@/app/actions/studio-screens";
import { useDashT } from "@/components/dashboard-i18n";
import { FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { MediaPicker } from "@/components/media-picker";
import { btn } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { initialFormState } from "@/lib/forms";
import { PAGE_ICONS } from "@/lib/pages/icons";
import { iconLabel } from "@/lib/pages/icon-labels";
import {
  ACCOUNT_HEADERS,
  ACCOUNT_ITEMS,
  COURSE_CARD_FACTS,
  COURSE_CARD_STYLES,
  SCREEN_LOOKS,
  type ScreenLookKey,
  type ScreenLooks,
  COURSE_PAGE_BARS,
  COURSE_PAGE_COVERS,
  COURSE_PAGE_FACTS,
  COURSE_PAGE_TABS,
  REQUIRED_ACCOUNT_ITEMS,
  SCREEN_LIMITS,
  SIGN_IN_STYLES,
  type AccountHeader,
  type AccountItemKey,
  type AccountMenuEntry,
  type CourseCardFact,
  type CourseCardLook,
  type CourseCardStyle,
  type CoursePageLook,
  type ScreenTexts,
  type SignInLook,
  type SignInStyle,
  type StudioScreens,
  type SettingsLook,
  type SearchLook,
  menuWithAllItems,
} from "@/lib/studio/screens";
import { MoreScreensSection } from "./more-screens-section";
import type { LaunchBrand } from "./launch-preview";
import { LaunchSection } from "./launch-section";
import { newLaunch } from "@/lib/studio/launch";
// 130.21 The system screens' premium look.
import { LOOK_NAMES, SystemSection } from "./system-section";
// 132.6 Sign-in, the code and a new account as the app draws them; the account in the system screens' look.
import { AuthPreview, previewTheme, ScaledPhone, type AuthScreen } from "./auth-preview";
// 132.9 Each look as a picture to choose from, in the dashboard's light or dark.
import { LookChoice } from "./look-choice";
import { useSiteDark } from "@/components/theme-switch";
import { chromeWords } from "@/lib/studio/premium-chrome-words";
import { SystemScreen } from "@/components/studio/premium-chrome";
// 131.25 The store's checkout look.
import { CheckoutSection } from "./checkout-section";
import type { CheckoutLook } from "@/lib/studio/checkout-look";
import { systemLookFor, type SystemLook, type SystemScreensLook } from "@/lib/studio/premium-chrome";
import { authLookOf, followedLook, withOwnScreens } from "@/lib/studio/sign-in-look";
// 130.52 Studio's course screens.
import { CourseScreensSection } from "./course-screens-section";
import type { CourseScreens } from "@/lib/studio/course-screens";
import type { PickableEntry } from "@/lib/hosted/pages/pickable";
import { keepChoice } from "@/lib/keep-choice";
import { ScreenTextState, ScreenWordsProvider } from "./screen-text-state";
import type { WordForms } from "@/lib/pages/template-translations";

/** 181 No template words given. */
const NO_WORDS: readonly WordForms[] = [];

/** 118.3 The night look's card colour when the owner keeps the default. */
const NIGHT_GOLD = "#D9B36C";
const NIGHT_ACCENTS = [NIGHT_GOLD, "#C9CED6", "#E8A27C", "#8FD1B8"] as const;

const HEADER_NAMES: Record<AccountHeader, DashKey> = {
  plain: "studio.menuTopPlain",
  card: "studio.menuTopCard",
  cover: "studio.menuTopCover",
  tiles: "studio.menuTopTiles",
  night: "studio.menuTopNight",
  academy: "studio.menuTopAcademy",
  ledger: "studio.menuTopLedger",
};
const HEADER_HINTS: Record<AccountHeader, DashKey> = {
  plain: "studio.menuTopPlainHint",
  card: "studio.menuTopCardHint",
  cover: "studio.menuTopCoverHint",
  tiles: "studio.menuTopTilesHint",
  night: "studio.menuTopNightHint",
  academy: "studio.menuTopAcademyHint",
  ledger: "studio.menuTopLedgerHint",
};

/** The app's own icon for each entry, for the list and the preview. */
const ITEM_ICONS: Record<AccountItemKey, IconName> = {
  orders: "receipt_long",
  points: "star",
  groups: "groups",
  certificates: "workspace_premium",
  memberships: "card_membership",
  quiz_results: "quiz",
  live_classes: "live_tv",
  learning_paths: "route",
  achievements: "emoji_events",
  wishlist: "favorite",
  downloads: "download",
  my_courses: "school",
  restaurant: "restaurant",
  teachers: "groups",
  teacher: "person",
  teach: "school",
  shipments: "local_shipping",
  food_orders: "receipt_long",
  rides: "local_taxi",
  chat: "chat",
  notifications: "notifications",
  edit_profile: "badge",
  password: "key",
  devices: "devices",
  language: "translate",
  appearance: "dark_mode",
  settings: "settings",
  help: "help",
  privacy: "description",
  terms: "description",
};

const STYLE_WORDS: Record<SignInStyle, { label: DashKey; hint: DashKey }> = {
  classic: { label: "studio.styleClassic", hint: "studio.styleClassicHint" },
  photo: { label: "studio.stylePhoto", hint: "studio.stylePhotoHint" },
  card: { label: "studio.styleCard", hint: "studio.styleCardHint" },
  minimal: { label: "studio.styleMinimal", hint: "studio.styleMinimalHint" },
  premium: { label: "studio.stylePremium", hint: "studio.stylePremiumHint" },
  band: { label: "studio.styleBand", hint: "studio.styleBandHint" },
};

type Entry = AccountMenuEntry & { uid: string };

/** The saved entries, then every entry the app knows that isn't there, in its order. */
function startingEntries(saved: AccountMenuEntry[] | undefined): Entry[] {
  const seen = new Set((saved ?? []).map((e) => e.key));
  return menuWithAllItems(saved).map((e, i) => ({ ...e, uid: seen.has(e.key) ? `${e.key}-${i}` : e.key }));
}

const clean = (texts: ScreenTexts): ScreenTexts => Object.fromEntries(Object.entries(texts).filter(([, v]) => v.trim()));

/**
 * 118.3 Studio › Sign-in & account: the sign-in screen's look and the
 * account menu, with a preview of both. Saved as one; the app shows it at
 * its next start.
 */
export function ScreensEditor({
  initial,
  languages,
  pages,
  appName,
  color,
  courses = false,
  brand,
  sampleCourses,
  store = false,
  appType = null,
  mainLanguage = null,
  templateWords = NO_WORDS,
}: {
  initial: StudioScreens | null;
  languages: { code: string; name: string }[];
  pages: { slug: string; title: string }[];
  appName: string;
  color: string;
  /** 122 An academy: its courses' card is designed here too. */
  courses?: boolean;
  /** 124.15 The project's colours, name, logo and icon, for the launch screen's preview. */
  brand?: LaunchBrand;
  /** 130.52 The courses the course screens' drawings show, by language (the project's, else the samples). */
  sampleCourses?: Record<string, PickableEntry[]>;
  /** 131.25 A store: its checkout's look is chosen here too. */
  store?: boolean;
  /** 295.10 What runs the app: its account's drawing shows that kind's own entries. */
  appType?: string | null;
  /** 181 The app's main language, and Yallapp's words its screens use: what each other language shows, marked. */
  mainLanguage?: string | null;
  templateWords?: readonly WordForms[];
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveStudioScreensAction, initialFormState);
  const [look, setLook] = useState<SignInLook>(initial?.sign_in ?? { style: "classic", image_url: null, title: {}, subtitle: {}, show_logo: true });
  const [header, setHeader] = useState<AccountHeader>(initial?.account_menu?.header ?? "plain");
  const [accent, setAccent] = useState<string>(initial?.account_menu?.accent ?? NIGHT_GOLD);
  const [entries, setEntries] = useState<Entry[]>(() => startingEntries(initial?.account_menu?.items));
  const [open, setOpen] = useState<string | null>(null);
  // 258 C The menu's icons on tiles; Settings' cards; the search page.
  const [listTiles, setListTiles] = useState(initial?.account_menu?.list === "tiles");
  const [settingsLook, setSettingsLook] = useState<SettingsLook | null>(initial?.settings ?? null);
  const [searchLook, setSearchLook] = useState<SearchLook | null>(initial?.search ?? null);
  const [previewLang, setPreviewLang] = useState(languages[0]?.code ?? "en");
  // 119 Every look in light and dark mode: the preview shows either.
  const [previewDark, setPreviewDark] = useState(false);
  // 122 The courses' card.
  const [card, setCard] = useState<CourseCardLook>(initial?.course_card ?? { style: "classic", hide: [] });
  // 123 The screens drawn in a look of their own.
  const [looks, setLooks] = useState<ScreenLooks>(initial?.looks ?? {});
  const [coursePage, setCoursePage] = useState<CoursePageLook>(initial?.course_page ?? { cover: "classic", bar: "classic", hide: [] });
  // 124.15 The launch screen: saved once the owner has designed it.
  const [launch, setLaunch] = useState(() => initial?.launch ?? newLaunch());
  const [launchOwn, setLaunchOwn] = useState(!!initial?.launch);
  // 130.21 The system screens' premium look; null, the app's own.
  const [system, setSystem] = useState<SystemScreensLook | null>(initial?.system ?? null);
  // 130.52 The course screens' look; null, as before.
  const [courseLook, setCourseLook] = useState<CourseScreens | null>(initial?.courses ?? null);
  // 313 The shop's look comes with the design and stays with it.
  const shopLook = initial?.shop ?? null;
  // 131.25 The checkout's look; null, as before.
  const [checkout, setCheckout] = useState<CheckoutLook | null>(initial?.checkout ?? null);
  // 132.6 Which screen the preview shows: sign-in, the code or a new account.
  const [previewAuth, setPreviewAuth] = useState<AuthScreen>("sign_in");
  // 132.9 The pictures follow the dashboard's light or dark; the photo a photo look takes when it has none of its own (the template's).
  const siteDark = useSiteDark();
  const [lastPhoto, setLastPhoto] = useState<string | null>(initial?.sign_in?.image_url ?? initial?.system?.image_url ?? null);
  // 132.6 With a system screens' look, sign-in (and the code, and a new account) follows it unless given its own; the account too.
  const signInChrome = systemLookFor(system, "sign_in");
  const accountChrome = systemLookFor(system, "account");
  // 258 C Groups and tiles show under the plain, card and ledger tops (the others draw their own page).
  const grouping = !accountChrome && (header === "plain" || header === "card" || header === "ledger");
  const pickSignInStyle = (style: SignInStyle) => {
    // A look with a photo takes the one the project had (the template's) when it has none of its own.
    setLook((l) => ({ ...l, style, image_url: style === "photo" || style === "card" || style === "premium" ? (l.image_url ?? lastPhoto) : l.image_url }));
    // Sign-in and the code screen alike (a new account follows sign-in).
    if (system) setSystem(withOwnScreens(system, { sign_in: "classic", code: "classic" }));
  };
  const followSignIn = () => {
    if (system) setSystem(withOwnScreens(system, { sign_in: null, code: null }));
  };
  const pickHeader = (h: AccountHeader) => {
    setHeader(h);
    if (system) setSystem(withOwnScreens(system, { account: "classic" }));
  };
  // What the app draws sign-in in (lib/studio/sign-in-look.ts, as the app's AuthLook): the preview draws the same.
  const drawn = authLookOf({ sign_in: look, system }, previewAuth === "code" ? "code" : "sign_in");
  const chromePhoto = signInChrome === "photo" || signInChrome === "petal";
  const shownPhoto = signInChrome ? (system?.image_url ?? look.image_url ?? null) : look.image_url;

  const screens: StudioScreens = useMemo(
    () => ({
      sign_in: { ...look, title: clean(look.title), subtitle: clean(look.subtitle), ...(look.note ? { note: clean(look.note) } : {}), ...(look.email_label ? { email_label: clean(look.email_label) } : {}), ...(look.register_url?.trim() ? { register_url: look.register_url.trim() } : { register_url: null }) },
      account_menu: {
        header,
        ...(header === "night" && accent.toUpperCase() !== NIGHT_GOLD ? { accent: accent.toUpperCase() } : {}),
        items: entries.map(({ uid: _uid, ...e }) => {
          void _uid;
          const section = e.section ? clean(e.section) : {};
          const { section: _s, ...rest } = e;
          void _s;
          return { ...rest, label: clean(e.label), ...(Object.keys(section).length ? { section } : {}) };
        }),
        ...(listTiles ? { list: "tiles" as const } : {}),
      },
      // 258 C
      ...(settingsLook ? { settings: { look: "cards" as const, alerts: settingsLook.alerts.map((a) => ({ ...a, title: clean(a.title), line: clean(a.line) })) } } : {}),
      ...(courses && searchLook ? { search: { suggestions: searchLook.suggestions.map(clean).filter((w) => Object.keys(w).length) } } : {}),
      ...(courses ? { course_card: card, course_page: coursePage } : {}),
      ...(Object.keys(courses ? looks : looks.notifications ? { notifications: looks.notifications } : {}).length ? { looks: courses ? looks : { notifications: looks.notifications } } : {}),
      ...(launchOwn ? { launch: { ...launch, title: clean(launch.title), subtitle: clean(launch.subtitle) } } : {}),
      // 130.21
      ...(system ? { system } : {}),
      // 130.52
      ...(courses && courseLook ? { courses: courseLook } : {}),
      // 131.25
      ...(store && checkout ? { checkout } : {}),
      // 313
      ...(store && shopLook ? { shop: shopLook } : {}),
    }),
    [look, header, accent, entries, listTiles, settingsLook, searchLook, courses, card, coursePage, looks, launch, launchOwn, system, courseLook, store, checkout, shopLook],
  );

  const move = (index: number, by: number) =>
    setEntries((list) => {
      const next = [...list];
      const target = index + by;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  const patch = (uid: string, change: Partial<Entry>) => setEntries((list) => list.map((e) => (e.uid === uid ? { ...e, ...change } : e)));
  const links = entries.filter((e) => e.key === "link").length;
  const nameOf = (e: Entry) => e.label[previewLang] || Object.values(e.label)[0] || (e.key === "link" ? t("studio.ownEntry") : t(`studio.item_${e.key}` as DashKey));
  const iconOf = (e: Entry): IconName => (e.icon ?? (e.key === "link" ? "link" : ITEM_ICONS[e.key])) as IconName;
  // As the app picks them (textFor): the language's, else the first; none, the app's own words.
  const shownTitle = look.title[previewLang] || Object.values(look.title).find((v) => v.trim()) || null;
  const shownSubtitle = look.subtitle[previewLang] || Object.values(look.subtitle).find((v) => v.trim()) || null;
  const logoUrl = brand?.logoUrl ?? brand?.iconUrl ?? null;
  const main = brand?.main ?? color;
  const second = brand?.second ?? null;

  // 132.9 The pictures of the looks, made once per change of what they show (the same drawing as the preview).
  const signInPictures = useMemo(() => {
    const base = { screen: "sign_in" as const, title: shownTitle, subtitle: shownSubtitle, appName, color: main, second, dark: siteDark, lang: previewLang, logoUrl, thumb: true };
    const out: Partial<Record<SignInStyle | "system", ReactNode>> = {};
    for (const style of SIGN_IN_STYLES) {
      out[style] = (
        <ScaledPhone>
          <AuthPreview {...base} look={{ ...look, style }} chrome={null} photo={look.image_url ?? lastPhoto} placeholder />
        </ScaledPhone>
      );
    }
    if (system) {
      out.system = (
        <ScaledPhone>
          <AuthPreview {...base} look={look} chrome={followedLook(system, "sign_in")} photo={system.image_url ?? look.image_url ?? null} />
        </ScaledPhone>
      );
    }
    return out;
  }, [shownTitle, shownSubtitle, appName, main, second, siteDark, previewLang, logoUrl, look, lastPhoto, system]);
  const shownEntries = useMemo(() => entries.filter((e) => !e.hidden), [entries]);
  const menuPictures = useMemo(() => {
    const out: Partial<Record<AccountHeader | "system", ReactNode>> = {};
    for (const h of ACCOUNT_HEADERS) {
      out[h] = (
        <ScaledPhone>
          <MenuPreview entries={shownEntries} header={h} color={color} accent={accent} dark={siteDark} nameOf={nameOf} iconOf={iconOf} t={t} lang={previewLang} />
        </ScaledPhone>
      );
    }
    if (system) out.system = <SystemAccountPhone app={appType} look={followedLook(system, "account")} dark={siteDark} lang={previewLang} brand={main} accent={second} image={system.image_url ?? look.image_url ?? null} />;
    return out;
    // nameOf and iconOf follow previewLang and the entries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownEntries, color, accent, siteDark, previewLang, system, main, second, look.image_url, t]);

  const screenWords = useMemo(() => ({ main: mainLanguage, words: templateWords, appName }), [mainLanguage, templateWords, appName]);
  return (
    <ScreenWordsProvider value={screenWords}>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <form action={action} className="flex min-w-0 flex-col gap-6">
        <input type="hidden" name="screens" value={JSON.stringify(screens)} />
        <FormMessage message={state.message} ok={state.ok} />

        <LaunchSection
          launch={launch}
          onChange={(next) => {
            setLaunch(next);
            setLaunchOwn(true);
          }}
          brand={brand ?? { main: color, second: null, appName, logoUrl: null, iconUrl: null }}
          languages={languages}
          previewLang={previewLang}
        />

        {/* 130.21 The system screens' premium look. */}
        <SystemSection value={system} onChange={setSystem} />

        {/* 131.25 The store's checkout look. */}
        {store ? <CheckoutSection value={checkout} onChange={setCheckout} brand={brand?.main ?? color} lang={previewLang} dark={previewDark} languages={languages} /> : null}

        <section aria-labelledby="h-sign-in-look" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-sign-in-look" className="m-0 text-lg font-bold">
            {t("studio.signInLook")}
          </h2>
          {system && signInChrome ? <p className="m-0 text-sm text-muted">{t("studio.signInOwnNote")}</p> : null}
          {/* 132.9 Each look as a picture, drawn as the app draws it in the app's language, logo, colours and photo; 132.6 with a system screens' look, following it first. */}
          <fieldset className="m-0 grid grid-cols-2 gap-3 border-0 p-0 sm:grid-cols-3" data-sign-in-looks="">
            <legend className="sr-only">{t("studio.signInLook")}</legend>
            {system ? (
              <LookChoice
                name="sign_in_style"
                value="system"
                testId="system"
                checked={Boolean(signInChrome)}
                onChange={followSignIn}
                title={t("studio.followSystem", { look: t(LOOK_NAMES[followedLook(system, "sign_in")]) })}
                hint={t("studio.signInFollowHint")}
                picture={signInPictures.system}
              />
            ) : null}
            {SIGN_IN_STYLES.map((style) => (
              <LookChoice
                key={style}
                name="sign_in_style"
                value={style}
                checked={!signInChrome && look.style === style}
                onChange={() => pickSignInStyle(style)}
                title={t(STYLE_WORDS[style].label)}
                hint={t(STYLE_WORDS[style].hint)}
                picture={signInPictures[style]}
              />
            ))}
          </fieldset>

          {!signInChrome && (look.style === "photo" || look.style === "card" || look.style === "premium") ? (
            <div className="flex flex-wrap items-center gap-3">
              {look.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={look.image_url} alt="" className="h-20 w-14 rounded-lg object-cover" />
              ) : null}
              <MediaPicker
                kind="image"
                library
                onPick={(url) => {
                  setLook((l) => ({ ...l, image_url: url }));
                  setLastPhoto(url);
                }}
                label={t("studio.signInPhoto")}
              />
              {look.image_url ? (
                <button type="button" className={`${btn.ghost} h-10 text-sm`} onClick={() => setLook((l) => ({ ...l, image_url: null }))}>
                  {t("studio.removePhoto")}
                </button>
              ) : null}
            </div>
          ) : null}
          {/* 132.6 Following the Photo hero or Petal look: the photo behind the welcome is the look's (the app draws it first). */}
          {system && signInChrome && chromePhoto ? (
            <div className="flex flex-wrap items-center gap-3" data-sign-in-chrome-photo="">
              {shownPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shownPhoto} alt="" className="h-20 w-14 rounded-lg object-cover" />
              ) : null}
              <MediaPicker kind="image" library onPick={(url) => setSystem({ ...system, image_url: url })} label={t("studio.signInPhoto")} />
              {shownPhoto ? (
                <button
                  type="button"
                  className={`${btn.ghost} h-10 text-sm`}
                  onClick={() => {
                    setSystem({ ...system, image_url: null });
                    // A photo or card look keeps needing its photo: without one it is the classic look, as the app draws it.
                    setLook((l) => ({ ...l, image_url: null, style: l.style === "photo" || l.style === "card" ? "classic" : l.style }));
                  }}
                >
                  {t("studio.removePhoto")}
                </button>
              ) : null}
              <span className="text-sm text-muted">{t("studio.signInFollowPhoto")}</span>
            </div>
          ) : null}

          <div className="flex flex-col gap-3">
            <span className="text-[15px] font-bold">{t("studio.welcomeTitle")}</span>
            <span className="text-sm text-muted">{t("studio.welcomeHint")}</span>
            {languages.map((l) => (
              <div key={l.code} className="grid gap-2 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">{t("studio.welcomeIn", { language: l.name })}</span>
                  <input
                    className="h-11 rounded-[10px] border border-line-strong px-3"
                    maxLength={SCREEN_LIMITS.title}
                    value={look.title[l.code] ?? ""}
                    onChange={(e) => setLook((v) => ({ ...v, title: { ...v.title, [l.code]: e.target.value } }))}
                  />
                  <ScreenTextState texts={look.title} lang={l.code} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">{t("studio.welcomeSubtitleIn", { language: l.name })}</span>
                  <input
                    className="h-11 rounded-[10px] border border-line-strong px-3"
                    maxLength={SCREEN_LIMITS.subtitle}
                    value={look.subtitle[l.code] ?? ""}
                    onChange={(e) => setLook((v) => ({ ...v, subtitle: { ...v.subtitle, [l.code]: e.target.value } }))}
                  />
                  <ScreenTextState texts={look.subtitle} lang={l.code} />
                </label>
              </div>
            ))}
          </div>
          {/* 258 The band: a line under the form, and the page's colours under the band. */}
          {look.style === "band" ? (
            <div className="flex flex-col gap-3" data-sign-in-band-fields="">
              <span className="text-[15px] font-bold">{t("studio.bandNote")}</span>
              <span className="text-sm text-muted">{t("studio.bandNoteHint")}</span>
              {languages.map((l) => (
                <label key={l.code} className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">{t("studio.bandNoteIn", { language: l.name })}</span>
                  <input
                    className="h-11 rounded-[10px] border border-line-strong px-3"
                    maxLength={SCREEN_LIMITS.subtitle}
                    value={look.note?.[l.code] ?? ""}
                    onChange={(e) => setLook((v) => ({ ...v, note: { ...(v.note ?? {}), [l.code]: e.target.value } }))}
                  />
                </label>
              ))}
              {/* 258 The first field's name, and the page Create account opens. */}
              <span className="text-[15px] font-bold">{t("studio.bandEmailLabel")}</span>
              <span className="text-sm text-muted">{t("studio.bandEmailLabelHint")}</span>
              {languages.map((l) => (
                <label key={`email-${l.code}`} className="flex flex-col gap-1 text-sm">
                  <span className="font-semibold">{t("studio.bandNoteIn", { language: l.name })}</span>
                  <input
                    className="h-11 rounded-[10px] border border-line-strong px-3"
                    maxLength={SCREEN_LIMITS.label}
                    value={look.email_label?.[l.code] ?? ""}
                    onChange={(e) => setLook((v) => ({ ...v, email_label: { ...(v.email_label ?? {}), [l.code]: e.target.value } }))}
                    data-band-email-label={l.code}
                  />
                </label>
              ))}
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-[15px] font-bold">{t("studio.bandRegister")}</span>
                <span className="text-sm text-muted">{t("studio.bandRegisterHint")}</span>
                <input
                  type="url"
                  dir="ltr"
                  placeholder="https://"
                  className="h-11 rounded-[10px] border border-line-strong px-3"
                  value={look.register_url ?? ""}
                  onChange={(e) => setLook((v) => ({ ...v, register_url: e.target.value }))}
                  data-band-register=""
                />
              </label>
              <div className="flex flex-wrap gap-4">
                {(["background", "dark_background", "accent", "dark_accent"] as const).map((key) => (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <span className="font-semibold">{t(key === "background" ? "studio.bandPage" : key === "dark_background" ? "studio.bandPageDark" : key === "accent" ? "studio.bandLinks" : "studio.bandLinksDark")}</span>
                    <input type="color" value={look[key] ?? (key === "background" ? "#FFFFFF" : key === "dark_background" ? "#14121F" : "#2F6EA3")} onChange={(e) => setLook((v) => ({ ...v, [key]: e.target.value.toUpperCase() }))} className="h-8 w-11 cursor-pointer rounded-md border border-line-strong bg-white p-0.5" />
                    {look[key] ? (
                      <button type="button" onClick={() => setLook((v) => ({ ...v, [key]: null }))} className="rounded-md border border-line-strong bg-white px-2 py-0.5 text-xs">
                        {t("studio.liveLookAccentReset")}
                      </button>
                    ) : null}
                  </label>
                ))}
              </div>
            </div>
          ) : null}
          <label className="flex cursor-pointer items-center gap-2.5 text-[15px]">
            <input type="checkbox" checked={look.show_logo} ref={keepChoice} onChange={(e) => setLook((l) => ({ ...l, show_logo: e.target.checked }))} className="h-4 w-4 accent-midnight" />
            {t("studio.showLogo")}
          </label>
        </section>

        <section aria-labelledby="h-account-menu" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-account-menu" className="m-0 text-lg font-bold">
            {t("studio.accountMenu")}
          </h2>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-[15px] font-bold">{t("studio.menuTop")}</legend>
            {/* 132.9 Each top as a picture of the menu, as the app draws it; 132.6 with a system screens' look, following it first. */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-menu-looks="">
              {system ? (
                <LookChoice
                  name="menu_header"
                  value="system"
                  testId="system"
                  checked={Boolean(accountChrome)}
                  onChange={() => setSystem(withOwnScreens(system, { account: null }))}
                  title={t("studio.followSystem", { look: t(LOOK_NAMES[followedLook(system, "account")]) })}
                  hint={t("studio.menuTopFollowHint")}
                  picture={menuPictures.system}
                />
              ) : null}
              {ACCOUNT_HEADERS.map((h) => (
                <LookChoice
                  key={h}
                  name="menu_header"
                  value={h}
                  checked={!accountChrome && header === h}
                  onChange={() => pickHeader(h)}
                  title={t(HEADER_NAMES[h])}
                  hint={t(HEADER_HINTS[h])}
                  picture={menuPictures[h]}
                />
              ))}
            </div>
          </fieldset>
          {header === "night" ? (
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 text-[15px] font-bold">{t("studio.nightAccent")}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {NIGHT_ACCENTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccent(c)}
                    aria-label={c}
                    aria-pressed={accent.toUpperCase() === c}
                    className={`h-9 w-9 rounded-full border-2 ${accent.toUpperCase() === c ? "border-midnight" : "border-transparent"}`}
                    style={{ background: c }}
                  />
                ))}
                <label className="flex items-center gap-2 text-sm">
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-line bg-white" />
                  {t("studio.nightAccentOwn")}
                </label>
              </div>
            </fieldset>
          ) : null}
          {/* 258 C The entries' icons on soft tiles, the groups' headings in small capitals. */}
          <label className="flex items-start gap-2 text-sm" hidden={!grouping}>
            <input type="checkbox" data-menu-list="tiles" className="mt-1" checked={listTiles} ref={keepChoice} onChange={(e) => setListTiles(e.target.checked)} />
            <span>
              <span className="font-semibold">{t("studio.menuListTiles")}</span>
              <span className="block text-muted">{t("studio.menuListTilesHint")}</span>
            </span>
          </label>
          <p className="m-0 text-sm text-muted">{t("studio.menuNote")}</p>
          <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {entries.map((e, i) => {
              const required = e.key !== "link" && REQUIRED_ACCOUNT_ITEMS.includes(e.key);
              const expanded = open === e.uid;
              return (
                <li key={e.uid} className={`rounded-xl border border-line ${e.hidden ? "bg-ivory opacity-70" : "bg-white"}`}>
                  <div className="flex items-center gap-2 p-2">
                    <Icon name={iconOf(e)} size={22} />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{nameOf(e)}</span>
                    <button type="button" className={`${btn.ghost} h-9 px-2`} aria-label={t("studio.moveUp")} onClick={() => move(i, -1)} disabled={i === 0}>
                      <Icon name="arrow_upward" size={18} />
                    </button>
                    <button type="button" className={`${btn.ghost} h-9 px-2`} aria-label={t("studio.moveDown")} onClick={() => move(i, 1)} disabled={i === entries.length - 1}>
                      <Icon name="arrow_downward" size={18} />
                    </button>
                    {required ? (
                      <span className="text-xs text-muted">{t("studio.alwaysShown")}</span>
                    ) : (
                      <button type="button" className={`${btn.ghost} h-9 px-2 text-sm`} aria-pressed={e.hidden} onClick={() => patch(e.uid, { hidden: !e.hidden })}>
                        {t(e.hidden ? "studio.showItem" : "studio.hideItem")}
                      </button>
                    )}
                    <button type="button" className={`${btn.ghost} h-9 px-2`} aria-expanded={expanded} aria-label={t("studio.editItem")} onClick={() => setOpen(expanded ? null : e.uid)}>
                      <Icon name="edit" size={18} />
                    </button>
                  </div>
                  {expanded ? (
                    <div className="flex flex-col gap-3 border-t border-line px-3 py-3">
                      {languages.map((l) => (
                        <label key={l.code} className="flex flex-col gap-1 text-sm">
                          <span className="font-semibold">{t("studio.itemNameIn", { language: l.name })}</span>
                          <input
                            className="h-10 rounded-[10px] border border-line-strong px-3"
                            maxLength={SCREEN_LIMITS.label}
                            value={e.label[l.code] ?? ""}
                            onChange={(ev) => patch(e.uid, { label: { ...e.label, [l.code]: ev.target.value } })}
                          />
                          <ScreenTextState texts={e.label} lang={l.code} />
                        </label>
                      ))}
                      {/* 258 C A heading that starts a group at this entry. */}
                      {(grouping ? languages : []).map((l) => (
                        <label key={`section-${l.code}`} className="flex flex-col gap-1 text-sm">
                          <span className="font-semibold">{t("studio.itemSectionIn", { language: l.name })}</span>
                          <input
                            data-entry-section={`${e.key}-${l.code}`}
                            className="h-10 rounded-[10px] border border-line-strong px-3"
                            maxLength={SCREEN_LIMITS.label}
                            value={e.section?.[l.code] ?? ""}
                            onChange={(ev) => patch(e.uid, { section: { ...(e.section ?? {}), [l.code]: ev.target.value } })}
                          />
                        </label>
                      ))}
                      <label className="flex flex-col gap-1 text-sm">
                        <span className="font-semibold">{t("studio.itemIcon")}</span>
                        <select className="h-10 rounded-[10px] border border-line-strong px-2" value={e.icon ?? ""} ref={keepChoice} onChange={(ev) => patch(e.uid, { icon: ev.target.value || null })}>
                          <option value="">{t("studio.appIcon")}</option>
                          {PAGE_ICONS.map((name) => (
                            <option key={name} value={name}>
                              {iconLabel(name, (key) => t(key))}
                            </option>
                          ))}
                        </select>
                      </label>
                      {e.key === "link" ? (
                        <>
                          <label className="flex flex-col gap-1 text-sm">
                            <span className="font-semibold">{t("studio.linkUrl")}</span>
                            <input
                              dir="ltr"
                              className="h-10 rounded-[10px] border border-line-strong px-3"
                              placeholder="https://"
                              value={e.url ?? ""}
                              onChange={(ev) => patch(e.uid, { url: ev.target.value, page_slug: null })}
                            />
                          </label>
                          <label className="flex flex-col gap-1 text-sm">
                            <span className="font-semibold">{t("studio.linkPage")}</span>
                            <select className="h-10 rounded-[10px] border border-line-strong px-2" value={e.page_slug ?? ""} ref={keepChoice} onChange={(ev) => patch(e.uid, { page_slug: ev.target.value || null, url: ev.target.value ? null : e.url })}>
                              <option value="">{t("studio.noPage")}</option>
                              {pages.map((p) => (
                                <option key={p.slug} value={p.slug}>
                                  {p.title}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button type="button" className={`${btn.danger} h-10 self-start text-sm`} onClick={() => setEntries((list) => list.filter((x) => x.uid !== e.uid))}>
                            {t("studio.removeEntry")}
                          </button>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            className={`${btn.secondary} h-10 self-start text-sm`}
            disabled={links >= SCREEN_LIMITS.links}
            onClick={() => {
              const uid = `link-${Date.now()}`;
              setEntries((list) => [...list, { key: "link", hidden: false, label: {}, icon: "link", url: "", uid }]);
              setOpen(uid);
            }}
          >
            <Icon name="add" size={18} />
            {t("studio.addEntry")}
          </button>
          <p className="m-0 text-sm text-muted">{t("studio.signOutLast")}</p>
        </section>

        {/* 130.52 The academy's course screens in one premium look. */}
        {courses ? (
          <CourseScreensSection
            value={courseLook}
            onChange={setCourseLook}
            languages={languages}
            brand={brand?.main ?? color}
            accent={brand?.second ?? null}
            courses={sampleCourses?.[previewLang] ?? sampleCourses?.en ?? []}
            lang={previewLang}
            dark={previewDark}
          />
        ) : null}
        {courses ? (
          <section aria-labelledby="h-looks" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 id="h-looks" className="m-0 text-lg font-bold">
                {t("studio.looksTitle")}
              </h2>
              <p className="m-0 text-sm text-muted">{t("studio.looksText")}</p>
            </div>
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="sr-only">{t("studio.looksTitle")}</legend>
              {(Object.keys(SCREEN_LOOKS) as ScreenLookKey[]).filter((key) => key !== "notifications").map((key) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    data-screen-look={key}
                    checked={looks[key] === SCREEN_LOOKS[key]}
                    ref={keepChoice}
                    onChange={(e) => {
                      const next: Record<string, string> = { ...looks };
                      if (e.target.checked) next[key] = SCREEN_LOOKS[key];
                      else delete next[key];
                      setLooks(next as ScreenLooks);
                    }}
                  />
                  {t(`studio.look_${key}` as DashKey)}
                </label>
              ))}
              {/* 258 B Or the catalog as a contact sheet (Bedo Pro's Courses). */}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  data-screen-look="catalog-sheet"
                  checked={looks.catalog === "sheet"}
                  ref={keepChoice}
                  onChange={(e) => {
                    const next: Record<string, string> = { ...looks };
                    if (e.target.checked) next.catalog = "sheet";
                    else delete next.catalog;
                    setLooks(next as ScreenLooks);
                  }}
                />
                {t("studio.look_catalog_sheet")}
              </label>
              {/* 258 B And My courses as the contact sheet's (Bedo Pro's My learning). */}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  data-screen-look="my-courses-sheet"
                  checked={looks.my_courses === "sheet"}
                  ref={keepChoice}
                  onChange={(e) => {
                    const next: Record<string, string> = { ...looks };
                    if (e.target.checked) next.my_courses = "sheet";
                    else delete next.my_courses;
                    setLooks(next as ScreenLooks);
                  }}
                />
                {t("studio.look_my_courses_sheet")}
              </label>
            </fieldset>
          </section>
        ) : null}

        {/* 258 C Settings' cards, the notifications' groups and the search page. */}
        <MoreScreensSection languages={languages} courses={!!courses} settings={settingsLook} onSettings={setSettingsLook} looks={looks} onLooks={setLooks} search={searchLook} onSearch={setSearchLook} />

        {courses ? (
          <section aria-labelledby="h-course-card" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 id="h-course-card" className="m-0 text-lg font-bold">
                {t("studio.courseCardTitle")}
              </h2>
              <p className="m-0 text-sm text-muted">{t("studio.courseCardText")}</p>
            </div>
            <div role="radiogroup" aria-label={t("studio.courseCardTitle")} className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {COURSE_CARD_STYLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={card.style === s}
                  data-course-card-style={s}
                  onClick={() => setCard({ ...card, style: s })}
                  className="flex flex-col gap-2 rounded-xl border p-2.5 text-start text-sm"
                  style={card.style === s ? { borderColor: color, boxShadow: `0 0 0 2px ${color}` } : undefined}
                >
                  <CourseCardSample style={s} color={color} dark={false} hide={card.hide} radius={card.radius} />
                  <span className="font-bold">{t(`studio.courseCard_${s}` as DashKey)}</span>
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-sm font-bold">
              {t("studio.courseCardCorners")}
              <input type="range" min={0} max={32} value={card.radius ?? 16} onChange={(e) => setCard({ ...card, radius: Number(e.target.value) })} aria-valuetext={`${card.radius ?? 16}px`} />
            </label>
            <fieldset className="m-0 flex flex-wrap gap-x-5 gap-y-2 border-0 p-0">
              <legend className="mb-1.5 text-sm font-bold">{t("studio.courseCardShows")}</legend>
              {COURSE_CARD_FACTS.map((f) => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!card.hide.includes(f)} ref={keepChoice} onChange={(e) => setCard({ ...card, hide: e.target.checked ? card.hide.filter((x) => x !== f) : [...card.hide, f] })} />
                  {t(`studio.courseFact_${f}` as DashKey)}
                </label>
              ))}
            </fieldset>
          </section>
        ) : null}

        {courses ? (
          <section aria-labelledby="h-course-page" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 id="h-course-page" className="m-0 text-lg font-bold">
                {t("studio.coursePageTitle")}
              </h2>
              <p className="m-0 text-sm text-muted">{t("studio.coursePageText")}</p>
            </div>
            {(
              [
                ["cover", COURSE_PAGE_COVERS, "studio.coursePageCover"],
                ["bar", COURSE_PAGE_BARS, "studio.coursePageBar"],
              ] as const
            ).map(([field, options, label]) => (
              <div key={field} role="radiogroup" aria-label={t(label as DashKey)} className="flex flex-col gap-1.5">
                <span className="text-sm font-bold">{t(label as DashKey)}</span>
                <div className="flex flex-wrap gap-2">
                  {options.map((o) => (
                    <button key={o} type="button" role="radio" aria-checked={coursePage[field] === o} data-course-page={`${field}-${o}`} onClick={() => setCoursePage({ ...coursePage, [field]: o })} className="rounded-lg border px-3 py-1.5 text-sm" style={coursePage[field] === o ? { borderColor: color, boxShadow: `0 0 0 2px ${color}`, fontWeight: 700 } : undefined}>
                      {t(`studio.coursePage_${field}_${o}` as DashKey)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" data-course-page="look-premium" checked={coursePage.look === "premium"} ref={keepChoice} onChange={(e) => setCoursePage({ ...coursePage, look: e.target.checked ? "premium" : undefined })} />
              {t("studio.coursePagePremium")}
            </label>
            <label className="flex flex-col gap-1 text-sm font-bold">
              {t("studio.coursePageFirst")}
              <select className="h-10 rounded-lg border border-line-strong px-2 font-normal" value={coursePage.first_tab ?? ""} ref={keepChoice} onChange={(e) => setCoursePage({ ...coursePage, first_tab: (e.target.value || undefined) as CoursePageLook["first_tab"] })}>
                <option value="">{t("studio.coursePageFirstAuto")}</option>
                {COURSE_PAGE_TABS.map((tab) => (
                  <option key={tab} value={tab}>
                    {t(`studio.coursePageTab_${tab}` as DashKey)}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="m-0 flex flex-wrap gap-x-5 gap-y-2 border-0 p-0">
              <legend className="mb-1.5 text-sm font-bold">{t("studio.coursePageShows")}</legend>
              {COURSE_PAGE_FACTS.map((f) => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!coursePage.hide.includes(f)} ref={keepChoice} onChange={(e) => setCoursePage({ ...coursePage, hide: e.target.checked ? coursePage.hide.filter((x) => x !== f) : [...coursePage.hide, f] })} />
                  {t(`studio.coursePageFact_${f}` as DashKey)}
                </label>
              ))}
            </fieldset>
          </section>
        ) : null}

        <div className="flex flex-wrap justify-end gap-3">
          <SubmitButton variant="secondary" className="h-11" name="back_to_own" value="1">
            {t("studio.backToAppOwn")}
          </SubmitButton>
          <SubmitButton className="h-11" pendingText={t("common.saving")}>
            {t("common.save")}
          </SubmitButton>
        </div>
      </form>

      <aside aria-label={t("studio.preview")} className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
        <div className="flex items-center justify-between gap-2">
          <h2 className="m-0 text-base font-bold">{t("studio.preview")}</h2>
          <div role="group" aria-label={t("studio.previewMode")} className="flex rounded-lg border border-line-strong p-0.5 text-sm">
            {[false, true].map((d) => (
              <button key={String(d)} type="button" aria-pressed={previewDark === d} onClick={() => setPreviewDark(d)} className={`h-8 rounded-md px-2.5 ${previewDark === d ? "bg-midnight font-bold text-white" : ""}`}>
                {t(d ? "studio.previewDark" : "studio.previewLight")}
              </button>
            ))}
          </div>
          {languages.length > 1 ? (
            <select aria-label={t("studio.previewLanguage")} className="h-9 rounded-lg border border-line-strong px-2 text-sm" value={previewLang} onChange={(e) => setPreviewLang(e.target.value)}>
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          ) : null}
        </div>
        {/* 132.6 Sign-in, the code and a new account: the three screens in the look they have. */}
        <div role="group" aria-label={t("studio.previewScreens")} className="flex self-start rounded-lg border border-line-strong p-0.5 text-sm">
          {(["sign_in", "code", "signup"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={previewAuth === s} data-preview-auth={s} onClick={() => setPreviewAuth(s)} className={`h-8 rounded-md px-2.5 ${previewAuth === s ? "bg-midnight font-bold text-white" : ""}`}>
              {t(s === "sign_in" ? "studio.previewTabSignIn" : s === "code" ? "studio.previewTabCode" : "studio.previewTabSignup")}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <AuthPreview
            screen={previewAuth}
            look={drawn.kind === "own" ? { ...look, style: drawn.style } : look}
            chrome={drawn.kind === "system" ? drawn.look : null}
            photo={drawn.image}
            title={shownTitle}
            subtitle={shownSubtitle}
            appName={appName}
            color={main}
            second={second}
            dark={previewDark}
            lang={previewLang}
            logoUrl={logoUrl}
          />
          {accountChrome ? (
            // 130.21 The account in the system screens' look, as Studio's canvas draws it, made small.
            <SystemAccountPhone app={appType} look={accountChrome} dark={previewDark} lang={previewLang} brand={main} accent={second} image={system?.image_url ?? look.image_url ?? null} testId="menu-preview" />
          ) : (
            <MenuPreview entries={shownEntries} header={header} color={color} accent={accent} dark={previewDark} nameOf={nameOf} iconOf={iconOf} t={t} lang={previewLang} testId="menu-preview" listTiles={listTiles && grouping} />
          )}
        </div>
      </aside>
    </div>
    </ScreenWordsProvider>
  );
}

/** 130.21 The account in the system screens' look, as Studio's canvas draws it (components/studio/premium-chrome.tsx), in a phone made small. */
function SystemAccountPhone({ app, look, dark, lang, brand, accent, image, testId }: { app: string | null; look: SystemLook; dark: boolean; lang: string; brand: string; accent: string | null; image: string | null; testId?: string }) {
  return (
    <ScaledPhone width={390}>
      <div className="relative aspect-[9/19] overflow-hidden rounded-[54px] border-[12px] border-midnight" data-testid={testId} data-header={`system-${look}`} data-dark={dark ? "" : undefined} dir={lang === "ar" ? "rtl" : "ltr"}>
        {/* The screen fills the phone: under a short one the page behind showed, dark in the dashboard's dark theme. */}
        <div className="absolute inset-0 flex flex-col">
          <SystemScreen screen="account" app={app} look={look} dark={dark} lang={lang} brand={brand} accent={accent} image={image} title={null} hidesTitle={false} top={44} />
        </div>
      </div>
    </ScaledPhone>
  );
}

function MenuPreview({
  entries,
  header: own,
  color,
  accent,
  dark,
  nameOf,
  iconOf,
  t,
  lang,
  testId,
  listTiles = false,
}: {
  /** 132.9 The app language shown: the sample person's name and Sign out in the app's words, its reading direction. */
  lang: string;
  testId?: string;
  /** 258 C The entries' icons on soft tiles, in their groups. */
  listTiles?: boolean;
  entries: Entry[];
  header: AccountHeader;
  color: string;
  accent: string;
  dark: boolean;
  nameOf: (e: Entry) => string;
  iconOf: (e: Entry) => IconName;
  t: ReturnType<typeof useDashT>;
}) {
  // 258 C The ledger drawn as the card on the main colour.
  const header = own === "ledger" ? "card" : own;
  const night = header === "night";
  // 132.9 The app's own words for the sample person and signing out.
  const w = chromeWords(lang);
  // 119 The premium look: a dark page in dark mode, a warm light one in light mode; its card stays dark.
  const th = night ? (dark ? { page: "#0D1210", surface: "#141B18", text: "#F2F4F3", muted: "#A3ADA8", line: "#222B27" } : { page: "#F6F2EA", surface: "#FFFFFF", text: "#1C1A16", muted: "#6B6457", line: "#E9E1D0" }) : previewTheme(dark);
  const required = (e: Entry) => e.key !== "link" && REQUIRED_ACCOUNT_ITEMS.includes(e.key);
  const quick = header === "cover" || header === "night" ? entries.filter((e) => !required(e) && e.key !== "link").slice(0, 3) : [];
  const tiles = header === "tiles" ? entries.filter((e) => !required(e) && e.key !== "link").slice(0, 4) : [];
  const banner = header === "tiles" ? entries.find((e) => e.key === "link") : undefined;
  const listed = entries.filter((e) => !quick.includes(e) && !tiles.includes(e) && e !== banner);
  const deepAccent = night && !dark ? darken(accent) : accent;
  const name = (
    <span className="flex min-w-0 flex-col">
      <span className="truncate font-extrabold">{w.sampleName}</span>
      <span style={{ color: header === "card" ? undefined : th.muted, opacity: header === "card" ? 0.8 : 1 }}>+20 100 000 0000</span>
    </span>
  );
  return (
    <div className="relative aspect-[9/19] overflow-hidden rounded-[22px] border-[5px] border-midnight text-[10px]" style={{ background: th.page, color: th.text }} data-testid={testId} data-header={header} data-dark={dark ? "" : undefined} dir={lang === "ar" ? "rtl" : "ltr"}>
      {header === "cover" ? <div className="absolute inset-x-0 top-0 h-16" style={{ background: color }} /> : null}
      <div className="relative flex flex-col gap-2 p-2">
        {header === "cover" ? (
          <div className="mt-7 flex flex-col items-center rounded-xl px-2 pt-1 pb-1.5 text-center shadow-sm" style={{ background: th.surface }}>
            <span className="-mt-5 h-8 w-8 rounded-full border-2" style={{ borderColor: th.surface, background: dark ? "#3A4440" : "#D9D3C7" }} />
            {name}
            <span className="mt-1 flex w-full justify-around border-t pt-1" style={{ borderColor: th.line }}>
              {quick.map((e) => (
                <span key={e.uid} className="flex min-w-0 flex-col items-center">
                  <Icon name={iconOf(e)} size={12} />
                  <span className="max-w-[48px] truncate text-[8px]">{nameOf(e)}</span>
                </span>
              ))}
            </span>
          </div>
        ) : header === "tiles" ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-6 w-6 rounded-lg" style={{ background: color }} />
              {name}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {tiles.map((e) => (
                <span key={e.uid} className="flex flex-col gap-1 rounded-lg p-1.5" style={{ background: th.surface }}>
                  <Icon name={iconOf(e)} size={12} />
                  <span className="truncate font-semibold">{nameOf(e)}</span>
                </span>
              ))}
            </div>
            {banner ? (
              <span className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold text-white" style={{ background: color }}>
                <Icon name={iconOf(banner)} size={12} />
                <span className="truncate">{nameOf(banner)}</span>
              </span>
            ) : null}
          </>
        ) : header === "academy" ? (
          <>
            {/* 123 The student's card in gold on dark, then the entries and the switches. */}
            <div className="flex flex-col gap-1 rounded-xl p-1.5 text-white" style={{ background: "linear-gradient(225deg,#1C1710,#3A2D18,#6E5427)" }} data-testid="menu-preview-academy">
              <span className="flex items-center gap-1.5">
                <span className="h-6 w-6 rounded-full border-2" style={{ borderColor: accent, background: "#3A3326" }} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-extrabold">{w.sampleName}</span>
                  <span className="opacity-70">+20 100 000 0000</span>
                </span>
              </span>
              <span className="text-[8px]" style={{ color: accent }}>
                4 · 2 · 38
              </span>
            </div>
          </>
        ) : night ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-6 w-6 rounded-full border" style={{ borderColor: deepAccent }} />
              {name}
            </div>
            <div className="flex h-14 flex-col justify-between rounded-xl border p-1.5" style={{ background: "#18211D", borderColor: "#2A3530" }}>
              <span className="text-[8px] text-[#A3ADA8]">{t("studio.previewMemberCard")}</span>
              <span className="text-[13px] font-extrabold" style={{ color: accent }}>
                {w.sampleName}
              </span>
            </div>
            <span className="grid grid-cols-3 gap-1">
              {quick.map((e) => (
                <span key={e.uid} className="flex min-w-0 flex-col items-center rounded-lg border p-1" style={{ background: th.surface, borderColor: th.line, color: deepAccent }}>
                  <Icon name={iconOf(e)} size={12} />
                  <span className="max-w-full truncate text-[8px]" style={{ color: th.text }}>
                    {nameOf(e)}
                  </span>
                </span>
              ))}
            </span>
          </>
        ) : (
          <div className={`flex items-center gap-1.5 rounded-xl p-2 ${header === "card" ? "text-white" : ""}`} style={header === "card" ? { background: color } : undefined}>
            <span className="h-6 w-6 rounded-full" style={{ background: dark ? "#3A4440" : "#D9D3C7" }} />
            {name}
          </div>
        )}
        <div className={`flex flex-col overflow-hidden rounded-xl ${night ? "border" : ""}`} style={{ background: th.surface, borderColor: th.line }}>
          {listed.slice(0, header === "plain" || header === "card" ? 9 : 5).map((e) => {
            // 258 C A group's heading where an entry starts one (the plain, card and ledger tops).
            const grouped = header === "plain" || header === "card";
            const section = grouped ? (e.section?.[lang] ?? Object.values(e.section ?? {})[0] ?? "").trim() : "";
            return (
              <Fragment key={e.uid}>
                {section ? (
                  <span className="px-2 pt-2 pb-0.5 text-[8px] font-extrabold tracking-wider uppercase" style={{ color: th.muted }} data-menu-preview-section="">
                    {section}
                  </span>
                ) : null}
                <span className="flex items-center gap-1.5 border-b px-2 py-1.5" style={{ borderColor: th.line }}>
                  {grouped && listTiles ? (
                    <span className="inline-flex h-5 w-5 flex-none items-center justify-center rounded-md" style={{ background: `color-mix(in srgb, ${accent} 16%, transparent)`, color: accent }} data-menu-preview-tile="">
                      <Icon name={iconOf(e)} size={12} />
                    </span>
                  ) : (
                    <Icon name={iconOf(e)} size={13} />
                  )}
                  <span className="truncate">{nameOf(e)}</span>
                </span>
              </Fragment>
            );
          })}
        </div>
        <span className="block rounded-xl px-2 py-1.5 font-bold" style={{ background: th.surface, color: dark ? "#F0907F" : "#B42318" }}>
          {w.rows.logOut}
        </span>
      </div>
    </div>
  );
}

/** 119 The premium look's accent on a light page: deeper, so icons stay easy to see. */
function darken(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(c * 0.62).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

/** 122 A course card in the look chosen, as the app draws it: in light or dark, the facts left out. */
function CourseCardSample({ style, color, dark, hide, radius }: { style: CourseCardStyle; color: string; dark: boolean; hide: CourseCardFact[]; radius?: number }) {
  const r = radius ?? (style === "rich" || style === "cover" ? 18 : 12);
  const ink = dark ? "#F3F1EC" : "#15131A";
  const mute = dark ? "#9A98A2" : "#6E6A72";
  const cardBg = dark ? "#151823" : "#FFFFFF";
  const pic = `linear-gradient(135deg, ${color}, #2F4FB5 60%, #F2C879)`;
  const shows = (f: CourseCardFact) => !hide.includes(f);
  const meta = [shows("teacher") ? "Reem S." : null, shows("lessons") ? "20" : null].filter(Boolean).join(" · ");
  const line = (w: string, h = 6, c = mute) => <span style={{ display: "block", width: w, height: h, borderRadius: 3, background: c, opacity: 0.55 }} />;
  if (style === "cover") {
    return (
      <span aria-hidden="true" style={{ position: "relative", display: "block", height: 74, borderRadius: Math.min(r, 20), background: pic, overflow: "hidden" }}>
        <span style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,transparent 30%,rgba(0,0,0,.6))" }} />
        <span style={{ position: "absolute", insetInline: 8, bottom: 8, display: "flex", flexDirection: "column", gap: 4 }}>
          {line("70%", 7, "#fff")}
          <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 9, color: "#fff" }}>
            <span>{meta}</span>
            {shows("price") ? <span style={{ background: "#fff", color: "#15131A", borderRadius: 5, padding: "1px 4px", fontWeight: 800 }}>390</span> : null}
          </span>
        </span>
      </span>
    );
  }
  if (style === "tile") {
    return (
      <span aria-hidden="true" style={{ display: "flex", flexDirection: "column", gap: 4, padding: 5, borderRadius: 10, background: cardBg, border: "1px solid rgba(127,127,127,.2)" }}>
        <span style={{ height: 38, borderRadius: Math.min(r, 14), background: pic }} />
        {line("80%", 6, ink)}
        <span style={{ fontSize: 8.5, color: mute }}>{meta}</span>
        {shows("price") ? <span style={{ fontSize: 9, fontWeight: 800, color }}>390</span> : null}
      </span>
    );
  }
  const big = style === "rich";
  return (
    <span aria-hidden="true" style={{ display: "flex", gap: 6, padding: 5, borderRadius: 10, background: cardBg, border: "1px solid rgba(127,127,127,.2)", alignItems: "center" }}>
      <span style={{ width: big ? 42 : 36, height: big ? 42 : 36, flex: "none", borderRadius: Math.min(r, 14), background: pic }} />
      <span style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 0 }}>
        {big && shows("rating") ? <span style={{ fontSize: 8.5, color: "#E5A00D" }}>★ 4.8</span> : null}
        {line("85%", 6, ink)}
        <span style={{ fontSize: 8.5, color: mute, whiteSpace: "nowrap", overflow: "hidden" }}>{meta}</span>
        {shows("price") ? <span style={{ fontSize: 9, fontWeight: 800, color: big ? color : ink }}>390</span> : null}
      </span>
    </span>
  );
}
