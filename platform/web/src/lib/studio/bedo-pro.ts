import type { Action, LayoutTab, StudioNode, StudioPage } from "../pages/types";
import type { AppFont } from "../build-config/types";
import { ar as arWords, en as enWords, tr as trWords } from "./app-words";
import { newNodeId } from "./elements";
import { ACCOUNT_ITEMS } from "./screens";
import type { TemplateProject } from "./academy";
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

/** An academy page opened in the app with its site's header and footer hidden. */
const sitePage = (path: string): Action => ({ type: "url", url: `${BEDO_SITE}${path}`, open_in: "in_app" });
const courses: Action = { type: "screen", screen: "courses" };

/** Bedo Pro's home, as the app draws it (custom-apps/bedo-pro/lib/features/home). */
export function bedoHome(ctx: SectionContext): StudioPage {
  const id = () => (ctx.newId ?? newNodeId)();
  const w = (word: SectionWord) => ctx.w(word);
  const text = (word: SectionWord, extra: Partial<StudioNode>): StudioNode => ({ id: id(), type: "text", text: w(word), ...extra });
  const crest = bedoPhoto(ctx, "crest");
  const card = { background: C.surface, dark_background: C.nightCard, border_color: C.line, dark_border_color: C.nightLine, border_width: 1 };
  // A section's heading: the red kicker over the large navy title, "See all" at its end when it opens a list.
  const head = (kicker: SectionWord, title: SectionWord, action?: Action): StudioNode => ({
    id: id(),
    type: "row",
    name: w(kicker),
    cross: "end",
    margin: { top: 32, bottom: 14 },
    children: [
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 6,
        children: [
          text(kicker, { font: { size: 12, weight: 800, letter_spacing: 1.4, uppercase: true }, color: C.redText, dark_color: C.nightRed }),
          text(title, { font: { size: 26, weight: 800, line_height: 1.1 }, color: C.ink, dark_color: C.nightInk }),
        ],
      },
      ...(action ? [text("bpSeeAll", { font: { size: 14, weight: 700 }, color: C.skyText, dark_color: C.skyOnNavy, padding: pad(4, 2), action })] : []),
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
          { id: id(), type: "icon", icon: "arrow_outward", icon_size: 22, color: navy ? "#FFFFFF" : C.ink, dark_color: navy ? "#FFFFFF" : C.nightInk },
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
  const examRow = (icon: string, title: SectionWord, path: string): StudioNode => ({
    id: id(),
    type: "row",
    name: w(title),
    cross: "center",
    gap: 12,
    padding: pad(14, 16),
    action: sitePage(path),
    children: [
      { id: id(), type: "icon", icon, icon_size: 20, color: C.skyText, dark_color: C.skyOnNavy, background: C.skyTint, dark_background: C.nightLine, radius: 12, width: 36, height: 36 },
      text(title, { width: "fill", font: { size: 16, weight: 700 }, color: C.ink, dark_color: C.nightInk }),
      { id: id(), type: "icon", icon: "chevron_right", icon_size: 22, color: C.faint, dark_color: C.nightMuted },
    ],
  });
  const why = (n: string, title: SectionWord, line: SectionWord): StudioNode => ({
    id: id(),
    type: "row",
    name: w(title),
    gap: 14,
    padding: pad(14, 0),
    border_color: C.line,
    dark_border_color: C.nightLine,
    children: [
      { id: id(), type: "text", text: n, font: { size: 14, weight: 800 }, color: C.skyText, dark_color: C.skyOnNavy },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 4,
        children: [
          text(title, { font: { size: 17, weight: 800 }, color: C.ink, dark_color: C.nightInk }),
          text(line, { font: { size: 14, line_height: 1.45 }, color: C.muted, dark_color: C.nightMuted }),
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
        { id: id(), type: "learning", name: w("bpLive"), title: w("bpLive"), learning: { section: "live", style: "panel", accent: C.redText, dark_accent: C.nightRed, tint: "#FBE9EA", dark_tint: "#3A1A24" }, visibility: "signed_in", radius: 16, margin: { top: 12 }, ...card },
        // The program in its two parts.
        head("bpProgram", "bpOneProgram"),
        { id: id(), type: "row", name: w("bpOneProgram"), gap: 12, cross: "stretch", children: [part("1", "bpPart1Kind", "bpPart1", "bpPart1Line", false), part("2", "bpPart2Kind", "bpPart2", "bpPart2Line", true)] },
        // The exam centre: the mock exam on its photo, then the results and the free lectures.
        head("bpExams", "bpExamsLine"),
        {
          id: id(),
          type: "stack",
          name: w("bpMock"),
          height: 220,
          radius: 20,
          background: C.navy,
          image_background_url: bedoPhoto(ctx, "lab"),
          overlay: { color: C.navy, opacity: 0.6 },
          action: sitePage("/mock_exam/"),
          children: [
            {
              id: id(),
              type: "column",
              height: 220,
              align: "end",
              gap: 8,
              padding: pad(18, 18),
              children: [
                text("bpMock", { font: { size: 12, weight: 800, letter_spacing: 1.4, uppercase: true }, color: C.skyOnNavy }),
                text("bpMockLine", { font: { size: 22, weight: 800, line_height: 1.15 }, color: "#FFFFFF" }),
              ],
            },
          ],
        },
        {
          id: id(),
          type: "column",
          name: w("bpExams"),
          radius: 20,
          margin: { top: 12 },
          ...card,
          children: [examRow("history", "bpResults", "/dashboard/my-past-results/"), examRow("play_lesson", "bpLectures", "/dashboard/free_lectures/")],
        },
        // The courses, as cards with their photos.
        head("bpCourses", "bpCoursesLine", courses),
        {
          id: id(),
          type: "items",
          source: ctx.source ?? undefined,
          layout: "carousel",
          gap: 12,
          query: { limit: 6, category_id: null, featured: false, sort: "popular", ids: [] },
          card: {
            id: id(),
            type: "column",
            width: 240,
            radius: 16,
            ...card,
            children: [
              { id: id(), type: "image", bind: "image", width: "fill", height: 130, corners: { top_start: 16, top_end: 16 } },
              {
                id: id(),
                type: "column",
                padding: pad(12, 14),
                gap: 4,
                children: [
                  { id: id(), type: "text", bind: "title", max_lines: 2, font: { size: 16, weight: 800, line_height: 1.2 }, color: C.ink, dark_color: C.nightInk },
                  { id: id(), type: "text", bind: "subtitle", max_lines: 1, font: { size: 13 }, color: C.muted, dark_color: C.nightMuted },
                ],
              },
            ],
          },
        },
        // Why the academy.
        head("bpWhy", "bpWhyLine"),
        { id: id(), type: "column", name: w("bpWhy"), children: [why("01", "bpWhy1", "bpWhy1Line"), why("02", "bpWhy2", "bpWhy2Line"), why("03", "bpWhy3", "bpWhy3Line")] },
        // Its champions: real candidates.
        head("bpChampions", "bpChampionsLine"),
        {
          id: id(),
          type: "row",
          name: w("bpChampions"),
          gap: 12,
          // Without Yallapp's address (no pictures to point at), the owner adds their own.
          children: (["candidate", "team"] as const).flatMap((photo) => {
            const url = bedoPhoto(ctx, photo);
            return url ? [{ id: id(), type: "image" as const, image_url: url, width: "fill" as const, height: 180, radius: 16, fit: "cover" as const }] : [];
          }),
        },
        // Its vision, on navy with the crest.
        {
          id: id(),
          type: "column",
          name: w("bpVisionA"),
          radius: 20,
          gap: 6,
          padding: pad(24, 22),
          margin: { top: 32 },
          background: C.navy,
          dark_background: C.navyDeep,
          children: [
            ...(crest ? [{ id: id(), type: "image" as const, image_url: crest, width: 52, height: 52, fit: "contain" as const, margin: { bottom: 14 } }] : []),
            text("bpVisionA", { font: { size: 30, weight: 800, line_height: 1.05 }, color: "#FFFFFF" }),
            text("bpVisionB", { font: { size: 30, weight: 800, line_height: 1.05 }, color: C.skyOnNavy }),
            text("bpAcademy", { font: { size: 13, weight: 700 }, color: C.mist, margin: { top: 10 } }),
          ],
        },
      ],
    },
  };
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
  const exams: LayoutTab = { id: "exams", ...named("bpTabExams"), icon: "quiz", target: { type: "url", url: `${BEDO_SITE}/mock_exam/`, open_in: "in_app" } };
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
  bare_tab_pages: false,
  // The minimal template: the screens on white, as the academy's paper, not the classic ivory.
  appearance: { template: "minimal", secondary_color: C.red, font: BEDO_FONT, arabic_font: BEDO_ARABIC_FONT, dark_background: C.night, dark_surface: C.nightCard },
  tabs: (tabs) => bedoTabs(tabs),
  screens: (platform) => {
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
      },
      account_menu: {
        header: "card",
        items: [
          ...(["my_courses", "certificates", "quiz_results", "live_classes", "settings", "help", "privacy", "terms"] as const).map((key) => ({ key, hidden: false, label: {}, icon: null })),
          ...ACCOUNT_ITEMS.filter((key) => !["my_courses", "certificates", "quiz_results", "live_classes", "settings", "help", "privacy", "terms"].includes(key)).map((key) => ({ key, hidden: true, label: {}, icon: null })),
        ],
      },
      course_card: { style: "tile", radius: 16, hide: ["price"] },
      course_page: { cover: "full", bar: "classic", hide: [] },
      launch: {
        look: "signature",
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
