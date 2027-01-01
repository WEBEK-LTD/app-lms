import type { Metadata } from "next";
import { ReadOnly } from "@/components/read-only";
import { LANGS, type Lang } from "@/i18n/config";
import { getStore } from "@/lib/data";
import { LastChange, sectionData } from "../form-kit";
import { TitlesForm } from "./form";
import { homeTexts, titleSamples } from "./samples";

export const metadata: Metadata = { title: "SEO settings: titles" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/titles";

/** 280 Admin › SEO › Settings › Titles and descriptions. */
export default async function SeoTitlesSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const run = await (await getStore()).latestSeoRunWith("audit");
  const samples = titleSamples(run);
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
  const home = homeTexts();
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <LastChange section="titles" rows={rows} from={FROM} edit={edit} />
      <TitlesForm from={FROM} edit={edit} langs={langs} kinds={kinds} samples={samples} home={home} />
    </ReadOnly>
  );
}
