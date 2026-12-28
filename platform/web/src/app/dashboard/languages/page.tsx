import { plansIn } from "@/lib/marketing-lang";
import type { Metadata } from "next";
import Link from "next/link";
import { KitHeader, KitPage } from "@/components/studio-page";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { richText } from "@/i18n/rich";
import { appLanguageName } from "@/lib/i18n/language-names";
import { currentPlanId } from "@/lib/billing/plan-change";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { isBuiltInLanguage, isRtl, localeInfo } from "@/lib/i18n/locales";
import { contentRows, interfaceRows, progress } from "@/lib/i18n/translations";
import { alsoByYallapp, ownStrings } from "@/lib/pages/language-switch";
import { hasUnpublishedChanges, loadLayout } from "@/lib/pages/layout";
import { draftPreviewSupported } from "@/lib/preview/config";
import { lowestPlanWith } from "@/lib/plans";
import { withMainLanguage } from "@/lib/app/start-language";
import { LanguagesEditor } from "./editor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("languages.title") };
}
export const dynamic = "force-dynamic";

/**
 * 43 Languages and translations: the app's languages (any of the languages
 * the app's system screens come in), and every text the app shows in each:
 * the owner's pages, tabs and blocks, and the app's own interface. Yallapp
 * ships English, Arabic and Turkish; the owner translates the others, and
 * may change any of Yallapp's. Saved to the Pages & look draft and
 * published with it.
 */
export default async function LanguagesPage({ searchParams }: PageProps<"/dashboard/languages">) {
  const { app, license } = await requireClient("settings");
  const { t, lang: dashLang } = await dashboardText();
  const languageName = (code: string) => appLanguageName(code, dashLang);
  if (!app) {
    return (
      <KitPage>
        <KitHeader icon="translate" title={t("languages.title")} description={richText(t("languages.chooseTypeFirst"), { link: (chunk) => <Link href="/dashboard/app-type">{chunk}</Link> })} />
      </KitPage>
    );
  }
  const also = alsoByYallapp(app);
  const store = await getStore();
  const now = new Date();
  const record = await loadLayout(store, app, now);
  const draft = record.draft;
  const plans = plansIn(dashLang, await effectivePlans(store));
  const planId = license ? currentPlanId(license, now) : null;
  const plan = planId ? plans[planId] : null;
  const languages = draft.languages;
  const params = await searchParams;
  const asked = typeof params.lang === "string" ? params.lang : null;
  // The first language to translate: the one asked for, else the first besides the default.
  const lang = asked && languages.available.includes(asked) ? asked : (languages.available.find((l) => l !== languages.default) ?? languages.default);
  const rows = [...contentRows(draft, lang), ...ownStrings(app, lang, interfaceRows(draft, lang, dashLang))];
  const summaries = languages.available.map((code) => {
    const p = progress([...contentRows(draft, code), ...ownStrings(app, code, interfaceRows(draft, code))]);
    return { code, name: languageName(code), nativeName: localeInfo(code)?.nativeName ?? code, done: p.done, total: p.total };
  });
  const hosted = draftPreviewSupported(app);
  // 132.40 "Make Arabic the main language": a dashboard in Arabic or Turkish, for an app whose main language is another.
  const main = dashLang !== "en" && languages.default !== dashLang ? withMainLanguage(languages, dashLang, plan?.limits.languages ?? null) : null;
  const toTranslate = summaries.reduce((sum, s) => sum + Math.max(0, s.total - s.done), 0);

  // 132.137 The premium kit: the editor draws the header with Publish, the draft and its numbers in one hero card, then the languages and their texts.
  return (
    <KitPage>
      <LanguagesEditor
        languages={{ default: languages.default, available: languages.available }}
        lang={{ code: lang, name: languageName(lang), rtl: isRtl(lang), builtIn: isBuiltInLanguage(lang) || also.includes(lang), isDefault: lang === languages.default }}
        defaultName={languageName(languages.default)}
        main={main ? { code: dashLang, name: languageName(dashLang), languages: main.languages, dropped: main.dropped ? languageName(main.dropped) : null } : null}
        alsoByYallapp={also}
        rows={rows}
        summaries={summaries}
        published={record.published?.version ?? null}
        changes={hasUnpublishedChanges(record)}
        savedAt={record.draftUpdatedAt.toISOString()}
        previewHref={`/dashboard/preview?${hosted ? "pages=draft&" : ""}lang=${encodeURIComponent(lang)}`}
        previewDraft={hosted}
        stats={{ inApp: languages.available.length, translated: summaries.filter((s) => s.done >= s.total).length, toTranslate }}
        plan={{
          name: plan?.name ?? "",
          languages: plan?.limits.languages ?? null,
          upgrade: plan ? lowestPlanWith(plans, (p) => p.limits.languages === null || p.limits.languages > (plan.limits.languages ?? 0), planId) : null,
        }}
      />
    </KitPage>
  );
}
