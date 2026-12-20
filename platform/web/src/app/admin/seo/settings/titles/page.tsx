import type { Metadata } from "next";
import { ReadOnly } from "@/components/read-only";
import { LANGS, type Lang } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { getStore } from "@/lib/data";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/lib/seo";
import { kindOfPath, SEO_KINDS, type SeoKind } from "@/lib/seo-bot/site-settings";
import { LastChange, sectionData } from "../form-kit";
import { TitlesForm, type Sample } from "./form";

export const metadata: Metadata = { title: "SEO settings: titles" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/titles";

/** An example page of each kind when the bot hasn't read the pages yet. */
const FALLBACK: Record<SeoKind, string> = {
  home: "Yallapp",
  page: "Pricing",
  solution: "Academy app",
  doc: "Publish your app on Google Play",
  template: "Bloom · Templates",
  designer: "Studio Nour",
  compare: "Yallapp vs AppMySite",
  story: "Your delivery company's apps",
  demo: "Try the apps",
  legal: "Terms of service",
};

/** 280 Admin › SEO › Settings › Titles and descriptions. */
export default async function SeoTitlesSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const run = await (await getStore()).latestSeoRunWith("audit");
  const samples: Sample[] = [];
  for (const fact of run?.facts ?? []) {
    const kind = kindOfPath(fact.path);
    if (samples.some((s) => s.kind === kind && s.lang === fact.lang)) continue;
    // The page's own title: the built-in one without " · Yallapp" (what the templates fill %title% with).
    const own = /^(.*\S)\s+·\s+Yallapp$/.exec(fact.builtInTitle)?.[1];
    if (own) samples.push({ kind, lang: fact.lang, title: own, description: fact.builtInDescription });
  }
  for (const kind of SEO_KINDS) if (!samples.some((s) => s.kind === kind)) samples.push({ kind, lang: "en", title: FALLBACK[kind], description: "" });
  const t = settings.titles;
  const langs = Object.fromEntries(
    LANGS.map((l) => [
      l,
      {
        separator: t.langs[l].separator ?? "",
        template: t.langs[l].template ?? "",
        brand: t.langs[l].brand ?? "",
        defaultDescription: t.langs[l].defaultDescription ?? "",
        homeTitle: t.langs[l].homeTitle ?? "",
        homeDescription: t.langs[l].homeDescription ?? "",
      },
    ]),
  ) as Record<Lang, { separator: string; template: string; brand: string; defaultDescription: string; homeTitle: string; homeDescription: string }>;
  const kinds = Object.fromEntries(Object.entries(t.kinds).map(([k, v]) => [k, { title: v?.title ?? "", description: v?.description ?? "" }]));
  const home = Object.fromEntries(
    LANGS.map((l) => [l, l === "en" ? { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION } : { title: messagesFor(l).meta.defaultTitle, description: messagesFor(l).meta.defaultDescription }]),
  ) as Record<Lang, { title: string; description: string }>;
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <LastChange section="titles" rows={rows} from={FROM} edit={edit} />
      <TitlesForm from={FROM} edit={edit} langs={langs} kinds={kinds} samples={samples} home={home} />
    </ReadOnly>
  );
}
