import type { Action, LayoutTab, StudioHeader, StudioNode, StudioPage } from "../pages/types";
import type { AppFont } from "../build-config/types";
import { ar as arWords, en as enWords, tr as trWords } from "./app-words";
import { translating } from "./demo-templates";
import { newNodeId } from "./elements";
import { ACCOUNT_ITEMS, type AccountMenuEntry } from "./screens";

/** The account menu's entries, typed as the screens take them. */
const menuEntries = (entries: AccountMenuEntry[]): AccountMenuEntry[] => entries;
import { siteAddress, type TemplateProject } from "./academy";
import type { SectionContext, SectionWord } from "./sections";

/**
 * 258 Bedo Pro: the Australian Dental Academy's app (custom-apps/bedo-pro/, its
 * design) as a Studio template the main app draws, every page, element,
 * colour and word the owner's to change. Navy carries the brand, red is the
 * one action colour, sky the second voice; flat colours on a paper ground,
 * Plus Jakarta Sans (Cairo in Arabic). The home: the greeting with the date,
 * the course being taken on navy, the next live session, the program in its
 * two parts, the exam centre (the academy's mock exam, past results and free
 * lectures, its own pages in the app), the courses, why the academy, its
 * champions and its vision. Links open the academy's own pages only: never
 * a price, cart, checkout or call.
 */

const pad = (v: number, h: number) => ({ top: v, end: h, bottom: v, start: h });

/** Bedo Pro's colours (custom-apps/bedo-pro/lib/core/theme/tokens.dart), by day and by night. */
export const BEDO_COLORS = {
  navy: "#0A2A47",
  navyDeep: "#0F3C63",
  red: "#D4202B",
  sky: "#4B89BC",
  skyOnNavy: "#8DB9E0",
  mist: "#A9BBD0",
  paper: "#F4F7FA",
  surface: "#FFFFFF",
  ink: "#0A2A47",
  muted: "#56657A",
  faint: "#8A97A8",
  line: "#E3E8EF",
  redText: "#C41C26",
  skyText: "#2F6EA3",
  skyTint: "#E7F0F8",
  night: "#061B30",
  nightCard: "#0C2742",
  nightLine: "#1A3D5E",
  nightInk: "#F2F6FA",
  nightMuted: "#A9BBD0",
  nightRed: "#FF6B73",
  // 258 B A screen's title band (TitleBlock), by day and by night.
  band: "#EBF0F5",
  nightBand: "#08213A",
} as const;
const C = BEDO_COLORS;
export const BEDO_FONT: AppFont = "Plus Jakarta Sans";
export const BEDO_ARABIC_FONT = "Cairo";
/** The academy's site: the template's pages open its own (the mock exam, results, lectures). */
export const BEDO_SITE = "https://australiandentalacademy.com";

type BedoPhoto = "class" | "lab" | "osce" | "sim-lab" | "workshop" | "candidate" | "team";

/** One of the academy's photos (public/stories/bedo-pro) at the platform's address. */
export function bedoPhoto(ctx: Pick<SectionContext, "picture">, name: BedoPhoto | "crest"): string | null {
  const any = ctx.picture?.("photo.jpg");
  return any ? any.replace(/design-pictures\/photo\.jpg$/, `stories/bedo-pro/${name}.${name === "crest" ? "png" : "jpg"}`) : null;
}

/**
 * The sign-in's Create account: the registration page on the app's own
 * site (never another's). On the academy's site, its page in each of its
 * languages (the Arabic and Turkish pages have their own addresses); on
 * another site, the LMS's student registration page; with no site, none.
 */
export const BEDO_REGISTER: Record<"en" | "ar" | "tr", string> = {
  en: `${BEDO_SITE}/student-registration/`,
  ar: `${BEDO_SITE}/ar/${encodeURIComponent("تسجيل-الطلاب")}/`,
  tr: `${BEDO_SITE}/tr/ogrenci-kaydi/`,
};

export function bedoRegister(site: string | null): { register_url?: string; register_urls?: Record<string, string> } {
  const own = siteAddress(site);
  if (!own) return {};
  const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");
  if (host(own) === host(BEDO_SITE)) return { register_url: BEDO_REGISTER.en, register_urls: { ...BEDO_REGISTER } };
  return { register_url: `${own}/student-registration/` };
}

/**
 * An academy page in the language the template is written in: the site
 * keeps its Arabic and Turkish pages under /ar/ and /tr/ (one it has only
 * in English, it sends there).
 */
export function bedoSiteUrl(path: string, lang?: "en" | "ar" | "tr"): string {
  return `${BEDO_SITE}${lang === "ar" || lang === "tr" ? `/${lang}` : ""}${path}`;
}

/** An academy page opened in the app with its site's header and footer hidden, in the template's language. */
const sitePage = (path: string, lang?: "en" | "ar" | "tr"): Action => ({ type: "url", url: bedoSiteUrl(path, lang), open_in: "in_app" });
const courses: Action = { type: "screen", screen: "courses" };

/** One of the exam centre's pages (custom-apps/bedo-pro ExamIndexRow): its icon on a sky tile, its name and line, its number and a chevron. */
function bedoExamRow(ctx: SectionContext, n: string, icon: string, title: SectionWord, line: SectionWord, action: Action): StudioNode {
  const id = () => (ctx.newId ?? newNodeId)();
  const w = (word: SectionWord) => ctx.w(word);
  const text = (word: SectionWord, extra: Partial<StudioNode>): StudioNode => ({ id: id(), type: "text", text: w(word), ...extra });
  return {
    id: id(),
    type: "row",
    name: w(title),
    cross: "center",
    gap: 12,
    padding: pad(16, 16),
    action,
    children: [
      { id: id(), type: "icon", icon, icon_size: 20, color: C.skyText, dark_color: C.skyOnNavy, background: C.skyTint, dark_background: C.nightLine, radius: 12, width: 36, height: 36 },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 2,
        children: [
          text(title, { font: { size: 16, weight: 700, line_height: 1.25, letter_spacing: -0.25 }, color: C.ink, dark_color: C.nightInk }),
          text(line, { max_lines: 1, font: { size: 12.5, weight: 500, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted }),
        ],
      },
      { id: id(), type: "text", text: n, font: { size: 13, weight: 700, letter_spacing: -0.6 }, color: C.faint, dark_color: C.nightMuted },
      { id: id(), type: "icon", icon: "chevron_right", icon_size: 22, color: C.faint, dark_color: C.nightMuted },
    ],
  };
}

/** Bedo Pro's home, as the app draws it (custom-apps/bedo-pro/lib/features/home). */
export function bedoHome(ctx: SectionContext): StudioPage {
  const id = () => (ctx.newId ?? newNodeId)();
  const w = (word: SectionWord) => ctx.w(word);
  const text = (word: SectionWord, extra: Partial<StudioNode>): StudioNode => ({ id: id(), type: "text", text: w(word), ...extra });
  const crest = bedoPhoto(ctx, "crest");
  // A white card as the academy's app draws them: a hairline and a soft shadow by day.
  const card = { background: C.surface, dark_background: C.nightCard, border_color: C.line, dark_border_color: C.nightLine, border_width: 1, shadow: "soft" as const };
  // A section's heading (custom-apps/bedo-pro SectionHead): the red kicker over the title, "See all →" at its end when it opens a list.
  const head = (kicker: SectionWord, title: SectionWord, action?: Action): StudioNode => ({
    id: id(),
    type: "row",
    name: w(kicker),
    cross: "end",
    margin: { top: 44, bottom: 16 },
    children: [
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 8,
        children: [
          text(kicker, { font: { size: 11, weight: 800, letter_spacing: 1.6, line_height: 1.2, uppercase: true }, color: C.redText, dark_color: C.nightRed }),
          text(title, { font: { size: 23, weight: 700, line_height: 1.14, letter_spacing: -0.6 }, color: C.ink, dark_color: C.nightInk }),
        ],
      },
      ...(action
        ? [
            {
              id: id(),
              type: "row" as const,
              name: w("bpSeeAll"),
              cross: "center" as const,
              gap: 4,
              padding: { top: 0, end: 0, bottom: 3, start: 12 },
              action,
              children: [
                text("bpSeeAll", { font: { size: 14, weight: 700, line_height: 1.2, letter_spacing: -0.1 }, color: C.ink, dark_color: C.nightInk }),
                { id: id(), type: "icon" as const, icon: "arrow_forward", icon_size: 18, color: C.ink, dark_color: C.nightInk },
              ],
            },
          ]
        : []),
    ],
  });
  // ADC Part 1 on the card, Part 2 on navy: the part's number set huge with an arrow at its end, then at its foot the kind, the name and a line (custom-apps/bedo-pro PathwayPair).
  const part = (n: string, kind: SectionWord, title: SectionWord, line: SectionWord, navy: boolean): StudioNode => ({
    id: id(),
    type: "column",
    name: w(title),
    width: "fill",
    min_height: 232,
    align: "between",
    gap: 16,
    radius: 20,
    padding: pad(18, 18),
    ...(navy ? { background: C.navy, dark_background: C.navyDeep } : card),
    action: courses,
    children: [
      {
        id: id(),
        type: "row",
        cross: "start",
        align: "between",
        children: [
          { id: id(), type: "text", text: n, font: { size: 76, weight: 700, line_height: 0.86, letter_spacing: -3.4 }, color: navy ? C.skyOnNavy : C.red, dark_color: navy ? C.skyOnNavy : C.nightRed },
          { id: id(), type: "icon", icon: "arrow_outward", mirror: true, icon_size: 22, color: navy ? "#FFFFFF" : C.ink, dark_color: navy ? "#FFFFFF" : C.nightInk },
        ],
      },
      {
        id: id(),
        type: "column",
        gap: 6,
        children: [
          text(kind, { font: { size: 11, weight: 800, letter_spacing: 1.6, uppercase: true }, color: navy ? C.skyOnNavy : C.redText, dark_color: navy ? C.skyOnNavy : C.nightRed }),
          text(title, { font: { size: 17.5, weight: 700, line_height: 1.25, letter_spacing: -0.25 }, color: navy ? "#FFFFFF" : C.ink, dark_color: C.nightInk }),
          text(line, { font: { size: 12.5, weight: 500, line_height: 1.45 }, color: navy ? C.mist : C.muted, dark_color: C.nightMuted }),
        ],
      },
    ],
  });
  const examRow = (n: string, icon: string, title: SectionWord, line: SectionWord, action: Action): StudioNode => bedoExamRow(ctx, n, icon, title, line, action);
  const hairline: StudioNode = { id: id(), type: "divider", height: 1, background: C.line, dark_background: C.nightLine, margin: { start: 64 } };
  // Why the academy (custom-apps/bedo-pro WhyLedger): a ruled list, each reason's number in sky.
  const why = (n: string, title: SectionWord, line: SectionWord): StudioNode => ({
    id: id(),
    type: "column",
    name: w(title),
    children: [
      { id: id(), type: "divider", height: 1, background: C.line, dark_background: C.nightLine },
      {
        id: id(),
        type: "row",
        cross: "start",
        padding: pad(20, 0),
        children: [
          { id: id(), type: "text", text: n, width: 56, font: { size: 26, weight: 700, line_height: 1, letter_spacing: -1.2 }, color: C.skyText, dark_color: C.skyOnNavy },
          {
            id: id(),
            type: "column",
            width: "fill",
            gap: 6,
            children: [
              text(title, { font: { size: 17, weight: 700, line_height: 1.25, letter_spacing: -0.25 }, color: C.ink, dark_color: C.nightInk }),
              text(line, { font: { size: 14, weight: 500, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted }),
            ],
          },
        ],
      },
    ],
  });
  // A candidate's own words (custom-apps/bedo-pro Champions): the red quote mark, the words, their initials, name and where.
  const quote = (words: SectionWord, name: string, where: SectionWord): StudioNode => ({
    id: id(),
    type: "column",
    name,
    radius: 20,
    padding: { top: 16, end: 20, bottom: 20, start: 20 },
    margin: { top: 12 },
    ...card,
    children: [
      { id: id(), type: "text", text: "\u201C", font: { size: 54, weight: 700, line_height: 1 }, color: C.red, dark_color: C.nightRed },
      text(words, { font: { size: 15, line_height: 1.55 }, color: C.ink, dark_color: C.nightInk }),
      {
        id: id(),
        type: "row",
        cross: "center",
        gap: 12,
        margin: { top: 16 },
        children: [
          { id: id(), type: "text", text: name.split(" ").map((x) => x[0]).join(""), width: 38, height: 38, radius: 19, text_align: "center", padding: pad(10, 0), font: { size: 13, weight: 700 }, background: C.skyTint, dark_background: C.nightLine, color: C.skyText, dark_color: C.skyOnNavy },
          {
            id: id(),
            type: "column",
            width: "fill",
            children: [
              { id: id(), type: "text", text: name, font: { size: 14, weight: 700, line_height: 1.2 }, color: C.ink, dark_color: C.nightInk },
              text(where, { font: { size: 12, weight: 500, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted }),
            ],
          },
        ],
      },
    ],
  });
  return {
    // The masthead: the date over the greeting, the round search and bell; folded, the crest and the name on the page's colour.
    header: { type: "greeting", style: "masthead", title: w("bpWelcome"), buttons: ["search", "notifications"], background: C.paper, dark_background: C.night, color: C.ink, dark_color: C.nightInk, accent: C.muted, dark_accent: C.nightMuted },
    background: C.paper,
    dark_background: C.night,
    body: {
      id: id(),
      type: "column",
      padding: { top: 8, end: 20, bottom: 32, start: 20 },
      children: [
        // The course being taken, on navy, with its photo and the red Resume.
        {
          id: id(),
          type: "learning",
          name: w("bpContinue"),
          title: w("bpContinue"),
          text: w("bpResume"),
          learning: { section: "continue", style: "panel", accent: C.skyOnNavy },
          visibility: "signed_in",
          radius: 20,
          background: C.navy,
          dark_background: C.navyDeep,
          color: "#FFFFFF",
        },
        // Signed out: on navy, the academy's name, why to sign in, and the red Sign in (the Account screen asks for it).
        {
          id: id(),
          type: "column",
          name: w("bpSeeCourses"),
          visibility: "signed_out",
          radius: 20,
          background: C.navy,
          dark_background: C.navyDeep,
          gap: 10,
          padding: pad(22, 20),
          children: [
            text("bpAcademy", { font: { size: 11, weight: 800, letter_spacing: 1.4, uppercase: true }, color: C.skyOnNavy }),
            text("bpSeeCourses", { font: { size: 22, weight: 800, line_height: 1.15 }, color: "#FFFFFF" }),
            text("bpSeeCoursesLine", { font: { size: 13, line_height: 1.45 }, color: C.mist }),
            {
              id: id(),
              type: "button",
              text: w("bpSignInButton"),
              width: "fill",
              height: 52,
              radius: 14,
              background: C.red,
              color: "#FFFFFF",
              font: { weight: 800, size: 15 },
              margin: { top: 8 },
              icon: "arrow_forward",
              icon_position: "end",
              motion: { press: "shrink" },
              action: { type: "screen", screen: "account" },
            },
          ],
        },
        // The next live session with the lecturers.
        { id: id(), type: "learning", name: w("bpLive"), title: w("bpLive"), learning: { section: "live", style: "panel", accent: C.redText, dark_accent: C.nightRed, tint: "#FBE9EA", dark_tint: "#3A1A24", idle: C.skyText, dark_idle: C.skyOnNavy }, visibility: "signed_in", radius: 16, margin: { top: 12 }, ...card },
        // The program in its two parts.
        head("bpProgram", "bpOneProgram"),
        { id: id(), type: "row", name: w("bpOneProgram"), gap: 12, cross: "stretch", children: [part("1", "bpPart1Kind", "bpPart1", "bpPart1Line", false), part("2", "bpPart2Kind", "bpPart2", "bpPart2Line", true)] },
        // The exam centre: the mock exam on its photo with its Timed tag and its arrow, then its other pages.
        head("bpExams", "bpExamsLine", sitePage("/mock_exam/", ctx.lang)),
        {
          id: id(),
          type: "column",
          name: w("bpMock"),
          radius: 20,
          background: C.navy,
          dark_background: C.navyDeep,
          action: sitePage("/mock_exam/", ctx.lang),
          children: [
            {
              id: id(),
              type: "stack",
              height: 156,
              image_background_url: bedoPhoto(ctx, "sim-lab"),
              children: [
                // The Timed tag at the photo's top start, as wide as its words.
                {
                  id: id(),
                  type: "row",
                  width: "fill",
                  align: "start",
                  cross: "start",
                  padding: { top: 16, end: 16, bottom: 0, start: 16 },
                  children: [
                    {
                      id: id(),
                      type: "row",
                      cross: "center",
                      gap: 5,
                      radius: 10,
                      background: C.red,
                      padding: pad(6, 10),
                      width: "hug",
                      children: [
                        { id: id(), type: "icon", icon: "timer", icon_size: 15, color: "#FFFFFF" },
                        text("bpTimed", { font: { size: 11, weight: 800, letter_spacing: 1.6, uppercase: true }, color: "#FFFFFF" }),
                      ],
                    },
                  ],
                },
              ],
            },
            {
              id: id(),
              type: "row",
              cross: "center",
              gap: 12,
              padding: { top: 16, end: 16, bottom: 18, start: 20 },
              children: [
                {
                  id: id(),
                  type: "column",
                  width: "fill",
                  gap: 4,
                  children: [
                    text("bpMock", { font: { size: 22, weight: 700, line_height: 1.14, letter_spacing: -0.6 }, color: "#FFFFFF" }),
                    text("bpMockLine", { font: { size: 13, weight: 500, line_height: 1.45 }, color: C.mist }),
                  ],
                },
                { id: id(), type: "icon", icon: "north_east", mirror: true, icon_size: 22, color: C.navy, background: "#FFFFFF", radius: 23, width: 46, height: 46 },
              ],
            },
          ],
        },
        {
          id: id(),
          type: "column",
          name: w("bpExams"),
          radius: 16,
          margin: { top: 12 },
          ...card,
          children: [
            examRow("02", "history", "bpResults", "bpResultsLine", sitePage("/dashboard/my-past-results/", ctx.lang)),
            hairline,
            examRow("03", "verified_user", "bpVerify", "bpVerifyLine", { type: "url", url: "https://verificationacademy.com.tr/", open_in: "in_app" }),
            { ...hairline, id: id() },
            examRow("04", "co_present", "bpLectures", "bpLecturesLine", sitePage("/dashboard/free_lectures/", ctx.lang)),
          ],
        },
        // The courses as postcards: the photo, then the name and how it's taught under it.
        head("bpCourses", "bpCoursesLine", courses),
        {
          id: id(),
          type: "items",
          source: ctx.source ?? undefined,
          layout: "carousel",
          gap: 16,
          query: { limit: 6, category_id: null, featured: false, sort: "popular", ids: [] },
          card: {
            id: id(),
            type: "column",
            width: 214,
            children: [
              // 258 B Its photo with its part's tag at the top start and the red tick when the student is enrolled (custom-apps/bedo-pro Postcard).
              {
                id: id(),
                type: "stack",
                cross: "start",
                children: [
                  { id: id(), type: "image", bind: "image", width: "fill", height: 230, radius: 16 },
                  {
                    id: id(),
                    type: "row",
                    width: "fill",
                    align: "between",
                    cross: "start",
                    padding: pad(12, 12),
                    children: [
                      {
                        id: id(),
                        type: "row",
                        bind: "tag",
                        width: "hug",
                        radius: 10,
                        background: C.navy,
                        padding: pad(6, 10),
                        children: [{ id: id(), type: "text", bind: "tag", max_lines: 1, font: { size: 11, weight: 800, letter_spacing: 1.6, line_height: 1.2, uppercase: true }, color: "#FFFFFF" }],
                      },
                      { id: id(), type: "icon", bind: "enrolled", icon: "check", icon_size: 18, color: "#FFFFFF", background: C.red, radius: 15, width: 30, height: 30 },
                    ],
                  },
                ],
              },
              { id: id(), type: "text", bind: "title", max_lines: 2, margin: { top: 14 }, font: { size: 17, weight: 700, line_height: 1.25, letter_spacing: -0.25 }, color: C.ink, dark_color: C.nightInk },
              // 258 B Its format under its name (Onsite · 1.5 days), as the academy's app.
              { id: id(), type: "text", bind: "line", max_lines: 1, margin: { top: 4 }, font: { size: 13, weight: 500, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted },
            ],
          },
        },
        // Why the academy: four reasons, ruled.
        head("bpWhy", "bpWhyLine"),
        {
          id: id(),
          type: "column",
          name: w("bpWhy"),
          children: [
            why("01", "bpWhy1", "bpWhy1Line"),
            why("02", "bpWhy2", "bpWhy2Line"),
            why("03", "bpWhy3", "bpWhy3Line"),
            why("04", "bpWhy4", "bpWhy4Line"),
            { id: id(), type: "divider", height: 1, background: C.line, dark_background: C.nightLine },
          ],
        },
        // Its champions: its figures on navy, then two candidates' own words.
        head("bpChampions", "bpChampionsLine"),
        {
          id: id(),
          type: "row",
          name: w("bpChampions"),
          cross: "end",
          radius: 20,
          padding: pad(22, 22),
          background: C.navy,
          dark_background: C.navyDeep,
          children: [
            {
              id: id(),
              type: "column",
              width: "fill",
              gap: 6,
              children: [
                { id: id(), type: "text", text: "100%", font: { size: 64, weight: 700, line_height: 1, letter_spacing: -2.9 }, color: "#FFFFFF" },
                text("bpRecommend", { font: { size: 17, weight: 700, line_height: 1.25, letter_spacing: -0.25 }, color: C.skyOnNavy }),
              ],
            },
            {
              id: id(),
              type: "column",
              cross: "end",
              gap: 4,
              children: [
                { id: id(), type: "text", text: "349", font: { size: 30, weight: 700, line_height: 1, letter_spacing: -1.35 }, color: "#FFFFFF" },
                text("bpReviews", { width: 110, text_align: "end", font: { size: 12, weight: 500, line_height: 1.45 }, color: C.mist }),
              ],
            },
          ],
        },
        quote("bpQuote1", "Matias Martin", "bpQuote1Where"),
        quote("bpQuote2", "Haya Noor", "bpQuote2Where"),
        // Its vision, on navy with the crest.
        {
          id: id(),
          type: "column",
          name: w("bpVisionA"),
          radius: 20,
          padding: { top: 28, end: 22, bottom: 28, start: 22 },
          margin: { top: 44 },
          background: C.navy,
          dark_background: C.navyDeep,
          children: [
            ...(crest ? [{ id: id(), type: "image" as const, image_url: crest, width: 56, height: 56, fit: "contain" as const, margin: { bottom: 20 } }] : []),
            text("bpVisionA", { font: { size: 36, weight: 700, line_height: 1.02, letter_spacing: -1.7 }, color: "#FFFFFF" }),
            text("bpVisionB", { font: { size: 36, weight: 700, line_height: 1.02, letter_spacing: -1.7 }, color: C.skyOnNavy }),
            text("bpAcademyLine", { font: { size: 14, weight: 500, line_height: 1.45 }, color: C.mist, margin: { top: 16 } }),
          ],
        },
      ],
    },
  };
}

/**
 * 258 B A screen's title band (custom-apps/bedo-pro TitleBlock): its title
 * large over its line, on the pale band with a hairline at its foot.
 */
function titleBand(ctx: SectionContext, title: SectionWord, line: SectionWord | null): StudioHeader {
  return {
    type: "title",
    style: "band",
    title: ctx.w(title),
    ...(line ? { subtitle: ctx.w(line) } : {}),
    buttons: [],
    background: C.band,
    dark_background: C.nightBand,
    color: C.ink,
    dark_color: C.nightInk,
    accent: C.muted,
    dark_accent: C.nightMuted,
  };
}

/** 258 B The Courses and Learning tabs' pages: the academy's title bands over their screens, nothing else over them. */
function bedoTabPage(slug: string, page: StudioPage, made: SectionContext): StudioPage {
  const bands: Record<string, [SectionWord, SectionWord | null]> = {
    courses: ["bpCoursesTitle", "bpCoursesSub"],
    learning: ["bpMyLearning", "bpLearningSub"],
    // 258 C The account, settings and notifications under their bands too.
    account: ["bpAccountTitle", null],
    settings: ["bpSettingsTitle", null],
    notifications: ["bpNotificationsTitle", null],
  };
  const words = bands[slug];
  if (!words) return page;
  const { ctx, page: translated } = translating(made);
  // The account keeps its Sign out element; the others nothing over their screens.
  const kept = slug === "account" ? (page.body.children ?? []) : [];
  return translated({ ...page, header: titleBand(ctx, words[0], words[1]), body: { ...page.body, children: kept } });
}

/** 258 B The Exam centre (custom-apps/bedo-pro ExamsScreen): the mock exam on its plate, the results and verification, the free lectures, a line that the academy keeps them signed in. */
export function bedoExams(made: SectionContext): StudioPage {
  const { ctx, page } = translating(made);
  const id = () => (ctx.newId ?? newNodeId)();
  const w = (word: SectionWord) => ctx.w(word);
  const text = (word: SectionWord, extra: Partial<StudioNode>): StudioNode => ({ id: id(), type: "text", text: w(word), ...extra });
  const card = { background: C.surface, dark_background: C.nightCard, border_color: C.line, dark_border_color: C.nightLine, border_width: 1, shadow: "soft" as const };
  const hairline = (): StudioNode => ({ id: id(), type: "divider", height: 1, background: C.line, dark_background: C.nightLine, margin: { start: 64 } });
  return page({
    header: titleBand(ctx, "bpExams", "bpExamsSub"),
    background: C.paper,
    dark_background: C.night,
    body: {
      id: id(),
      type: "column",
      padding: { top: 28, end: 20, bottom: 44, start: 20 },
      children: [
        // The mock exam on navy: its photo, its number and kicker, its line, and the red button.
        {
          id: id(),
          type: "column",
          name: w("bpMock"),
          radius: 20,
          background: C.navy,
          dark_background: C.navyDeep,
          children: [
            { id: id(), type: "image", image_url: bedoPhoto(ctx, "sim-lab"), width: "fill", height: 200 },
            {
              id: id(),
              type: "column",
              padding: pad(22, 22),
              children: [
                {
                  id: id(),
                  type: "row",
                  cross: "center",
                  gap: 12,
                  children: [
                    { id: id(), type: "text", text: "01", font: { size: 14, weight: 700, letter_spacing: -0.6 }, color: C.skyOnNavy },
                    text("bpMockKicker", { width: "fill", max_lines: 1, font: { size: 11, weight: 800, letter_spacing: 1.6, line_height: 1.2, uppercase: true }, color: C.skyOnNavy }),
                  ],
                },
                text("bpMockLine", { margin: { top: 12 }, font: { size: 25, weight: 700, line_height: 1.14, letter_spacing: -0.6 }, color: "#FFFFFF" }),
                text("bpMockBody", { margin: { top: 8 }, font: { size: 14, weight: 500, line_height: 1.45 }, color: C.mist }),
                {
                  id: id(),
                  type: "button",
                  text: w("bpStartMock"),
                  width: "fill",
                  height: 56,
                  radius: 14,
                  background: C.red,
                  color: "#FFFFFF",
                  font: { weight: 700, size: 15.5 },
                  margin: { top: 20 },
                  icon: "arrow_forward",
                  icon_position: "end",
                  motion: { press: "shrink" },
                  action: sitePage("/mock_exam/", ctx.lang),
                },
              ],
            },
          ],
        },
        // The results and the verification portal, ruled.
        {
          id: id(),
          type: "column",
          name: w("bpResults"),
          radius: 20,
          margin: { top: 12 },
          ...card,
          children: [
            bedoExamRow(ctx, "02", "history", "bpResults", "bpResultsLine", sitePage("/dashboard/my-past-results/", ctx.lang)),
            hairline(),
            bedoExamRow(ctx, "03", "verified_user", "bpVerify", "bpVerifyLine", { type: "url", url: "https://verificationacademy.com.tr/", open_in: "in_app" }),
          ],
        },
        // The free lectures on their photo.
        {
          id: id(),
          type: "column",
          name: w("bpLectures"),
          radius: 20,
          margin: { top: 12 },
          action: sitePage("/dashboard/free_lectures/", ctx.lang),
          ...card,
          children: [
            { id: id(), type: "image", image_url: bedoPhoto(ctx, "class"), width: "fill", height: 150 },
            {
              id: id(),
              type: "row",
              cross: "start",
              gap: 12,
              padding: pad(20, 20),
              children: [
                { id: id(), type: "text", text: "04", font: { size: 14, weight: 700, letter_spacing: -0.6 }, color: C.skyText, dark_color: C.skyOnNavy },
                {
                  id: id(),
                  type: "column",
                  width: "fill",
                  gap: 4,
                  children: [
                    text("bpLectures", { font: { size: 19, weight: 700, line_height: 1.25, letter_spacing: -0.25 }, color: C.ink, dark_color: C.nightInk }),
                    text("bpLecturesLine", { font: { size: 13, weight: 500, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted }),
                  ],
                },
                { id: id(), type: "icon", icon: "arrow_outward", mirror: true, icon_size: 22, color: C.ink, dark_color: C.nightInk },
              ],
            },
          ],
        },
        // They stay signed in to the academy.
        {
          id: id(),
          type: "row",
          cross: "center",
          gap: 8,
          margin: { top: 28 },
          children: [
            { id: id(), type: "icon", icon: "lock", icon_size: 18, color: C.faint, dark_color: C.nightMuted },
            text("bpWebSignedIn", { width: "fill", font: { size: 13, weight: 500, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted }),
          ],
        },
      ],
    },
  });
}

/** The tabs as Bedo Pro has them: Home, Courses, Learning, Exams (the academy's exam centre, its own pages), Account. */
function bedoTabs(tabs: readonly LayoutTab[]): LayoutTab[] {
  // The project's main language: the one its first tab has no translation for (its label is in it).
  const own = tabs[0]?.translations ?? {};
  const main = (["en", "ar", "tr"] as const).find((l) => !(l in own)) ?? "en";
  const words = { en: enWords, ar: arWords, tr: trWords };
  // A tab's label in the main language, the others as its translations (lib/studio/app-words.ts).
  const named = (word: "bpTabLearning" | "bpTabExams") => ({
    label: words[main][word],
    translations: Object.fromEntries((["en", "ar", "tr"] as const).filter((l) => l !== main).map((l) => [l, { label: words[l][word] }])),
  });
  const out = structuredClone([...tabs]).map((t) =>
    t.id === "courses" ? { ...t, icon: "school" } : t.id === "learning" ? { ...t, ...named("bpTabLearning"), icon: "play_circle" } : t,
  );
  // 258 B The Exam centre, a page of its own (bedoExams).
  const exams: LayoutTab = { id: "exams", ...named("bpTabExams"), icon: "quiz", target: { type: "page", page_slug: "exams" } };
  const at = out.findIndex((t) => t.id === "account");
  out.splice(at === -1 ? out.length : at, 0, exams);
  return out;
}

export const BEDO_PROJECT: TemplateProject = {
  primary: C.navy,
  // The ledger bar: flat on the surface, a line over the open tab, the open tab in navy and the others quiet.
  tab_bar: {
    design: "ledger",
    radius: 0,
    margin: 0,
    labels: "always",
    background: C.surface,
    dark_background: C.nightCard,
    active: C.navy,
    dark_active: C.nightInk,
    inactive: C.faint,
    dark_inactive: C.nightMuted,
    // The short red line over the open tab.
    indicator: C.red,
    dark_indicator: C.red,
  },
  page_header: { background: C.paper, color: C.ink, dark_background: C.night, dark_color: C.nightInk },
  // 258 B Courses and Learning under their title bands, and the Exam centre.
  tab_page: bedoTabPage,
  pages: (ctx) => [{ slug: "exams", title: ctx.w("bpExams"), studio: bedoExams(ctx) }],
  bare_tab_pages: false,
  // The minimal template: the screens on white, as the academy's paper, not the classic ivory.
  appearance: { template: "minimal", secondary_color: C.red, font: BEDO_FONT, arabic_font: BEDO_ARABIC_FONT, dark_background: C.night, dark_surface: C.nightCard, light_background: C.paper, light_surface: C.surface, light_link: C.skyText },
  tabs: (tabs) => bedoTabs(tabs),
  screens: (platform, site) => {
    const base = platform.replace(/\/+$/, "");
    return {
      sign_in: {
        style: "band",
        image_url: `${base}/stories/bedo-pro/sim-lab.jpg`,
        title: { en: "Sign in.", ar: "تسجيل الدخول.", tr: "Giriş yap." },
        subtitle: {
          en: "Use your Australian Dental Academy student account.",
          ar: "استخدم حساب الطالب في الأكاديمية الأسترالية لطب الأسنان.",
          tr: "Australian Dental Academy öğrenci hesabını kullan.",
        },
        show_logo: true,
        // The line under the form, and the paper colour under the band.
        note: {
          en: "New to the academy? Your account is the one you use on the website.",
          ar: "جديد في الأكاديمية؟ حسابك هو نفسه الذي تستخدمه على الموقع.",
          tr: "Akademide yeni misin? Hesabın, sitede kullandığın hesaptır.",
        },
        // The first field as the academy's app names it, and its Create account: the site's registration page.
        email_label: { en: "Email or username", ar: "البريد الإلكتروني أو اسم المستخدم", tr: "E-posta veya kullanıcı adı" },
        ...bedoRegister(site ?? null),
        background: C.paper,
        dark_background: C.night,
        accent: C.skyText,
        dark_accent: C.skyOnNavy,
      },
      account_menu: {
        header: "ledger",
        // 258 C The academy's groups (Learning, Account, App, The academy), each icon on a sky tile.
        list: "tiles",
        items: menuEntries([
          { key: "my_courses", hidden: false, label: { en: "My learning", ar: "تعلّمي", tr: "Öğrenimim" }, icon: "play_circle", section: { en: "Learning", ar: "التعلّم", tr: "Öğrenim" } },
          { key: "certificates", hidden: false, label: { en: "Certificates", ar: "الشهادات", tr: "Sertifikalar" }, icon: "workspace_premium" },
          { key: "link", hidden: false, label: { en: "Exam centre", ar: "مركز الاختبارات", tr: "Sınav merkezi" }, icon: "quiz", page_slug: "exams" },
          { key: "notifications", hidden: false, label: {}, icon: "notifications" },
          { key: "edit_profile", hidden: false, label: {}, icon: "badge", section: { en: "Account", ar: "حسابي", tr: "Hesap" } },
          { key: "password", hidden: false, label: {}, icon: "key" },
          { key: "devices", hidden: false, label: { en: "Devices", ar: "الأجهزة", tr: "Cihazlar" }, icon: "devices" },
          { key: "language", hidden: false, label: {}, icon: "translate", section: { en: "App", ar: "التطبيق", tr: "Uygulama" } },
          { key: "appearance", hidden: false, label: {}, icon: "contrast" },
          { key: "settings", hidden: false, label: {}, icon: "tune" },
          { key: "help", hidden: false, label: { en: "Help & contact", ar: "المساعدة والتواصل", tr: "Yardım ve iletişim" }, icon: "help", section: { en: "The academy", ar: "الأكاديمية", tr: "Akademi" } },
          { key: "privacy", hidden: false, label: { en: "Privacy & data", ar: "الخصوصية والبيانات", tr: "Gizlilik ve veriler" }, icon: "shield_lock" },
          { key: "terms", hidden: false, label: { en: "Terms", ar: "الشروط", tr: "Koşullar" }, icon: "gavel" },
          ...ACCOUNT_ITEMS.filter((key) => !["my_courses", "certificates", "notifications", "edit_profile", "password", "devices", "language", "appearance", "settings", "help", "privacy", "terms"].includes(key)).map((key) => ({ key, hidden: true, label: {}, icon: null })),
        ]),
      },
      // 258 C Settings as the academy's cards: the languages, the looks, two alerts with their lines.
      settings: {
        look: "cards",
        alerts: [
          { key: "daily_reminder", hidden: false, title: { en: "Study reminders", ar: "تذكيرات الدراسة", tr: "Çalışma hatırlatmaları" }, line: { en: "A nudge on days you haven’t studied.", ar: "تنبيه في الأيام التي لم تدرس فيها.", tr: "Çalışmadığın günlerde küçük bir hatırlatma." } },
          { key: "announcements", hidden: false, title: { en: "Live session alerts", ar: "تنبيهات الجلسات المباشرة", tr: "Canlı oturum uyarıları" }, line: { en: "Before a live session starts.", ar: "قبل بدء الجلسة المباشرة.", tr: "Canlı bir oturum başlamadan önce." } },
          { key: "new_lessons", hidden: true, title: {} as Record<string, string>, line: {} as Record<string, string> },
        ],
      },
      // 258 C The academy's search on its own page, with its subjects to try.
      search: {
        suggestions: [
          { en: "OSCE", ar: "OSCE", tr: "OSCE" },
          { en: "Technical", ar: "تقني", tr: "Teknik" },
          { en: "Endodontics", ar: "علاج الجذور", tr: "Endodonti" },
        ],
      },
      course_card: { style: "tile", radius: 16, hide: ["price"] },
      // 258 B The catalog as the academy's contact sheet: Part 1 and Part 2 on a switch, the lead course, the postcards.
      // 258 C The notifications under New and Earlier.
      looks: { catalog: "sheet", my_courses: "sheet", notifications: "grouped" },
      // 258 C Settings and notifications under the academy's title band; the account (its card), sign-in and its code keep their own.
      system: { look: "band", screens: { account: "classic", sign_in: "classic", code: "classic" } },
      // 258 B A course's page as the academy's: its photo with a sheet over it (its line, name and facts), the sections and a solid bar in red.
      courses: {
        look: "index",
        accent: C.red,
        buttons: "flat",
        page: { hero: "sheet", bar: "solid", text: "muted", hide: ["teacher", "reviews"] },
        // 258 B The lesson as the academy's: a close bar, the kicker over its name, an outlined Mark as done, Previous and Next at the foot.
        lesson: { layout: "ledger", start: "poster", player: "cinema", progress: "segments", hide: ["notes", "resources", "up_next"] },
        // 258 B The academy's own words for them (custom-apps/bedo-pro strings).
        words: {
          about: { en: "About this course", ar: "عن هذه الدورة", tr: "Bu kurs hakkında" },
          locked_title: { en: "Open to enrolled students", ar: "متاحة للطلاب المسجّلين", tr: "Kayıtlı öğrencilere açık" },
          locked_line: { en: "Your lessons appear here once the academy adds you to this course.", ar: "تظهر دروسك هنا بعد أن تضيفك الأكاديمية إلى هذه الدورة.", tr: "Akademi seni bu kursa eklediğinde derslerin burada görünür." },
          in_progress: { en: "In progress", ar: "قيد التعلّم", tr: "Devam eden" },
          completed: { en: "Completed", ar: "مكتملة", tr: "Tamamlanan" },
          lesson_kicker: { en: "In this lesson", ar: "في هذا الدرس", tr: "Bu derste" },
          mark_done: { en: "Mark as done", ar: "تحديد كمكتمل", tr: "Tamamlandı olarak işaretle" },
        },
      },
      course_page: { cover: "full", bar: "classic", hide: [] },
      launch: {
        look: "crest",
        background: { type: "color", color: C.navy, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: "#FFFFFF" },
        background_dark: null,
        logo: "picture",
        logo_url: `${base}/stories/bedo-pro/crest.png`,
        logo_size: "l",
        logo_shape: "as_is",
        title: { en: "Our vision, your future.", ar: "رؤيتنا، مستقبلك.", tr: "Vizyonumuz, geleceğin." },
        subtitle: { en: "Australian Dental Academy", ar: "الأكاديمية الأسترالية لطب الأسنان", tr: "Australian Dental Academy" },
        loader: "bar",
        theme: "light",
        main_color: C.navy,
        second_color: C.red,
      },
    };
  },
};
