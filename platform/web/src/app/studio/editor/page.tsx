import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { currentPlanId } from "@/lib/billing/plan-change";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { appUrl, encryptionKey, signingSecret } from "@/lib/env";
import { studioStoriesFor } from "@/lib/stories/studio";
import { QrCode } from "@/components/qr-code";
import { createPreviewToken, previewAppPath, previewKey } from "@/lib/preview/token";
import { draftPreviewSupported } from "@/lib/preview/config";
import { FREE_FONT_COUNT } from "@/lib/fonts/catalog";
import { ownFontView } from "@/lib/fonts/own";
import { kindOf } from "@/lib/app/kinds";
import { ownDesignView } from "@/lib/studio/own-designs";
import { pickableContent } from "@/lib/hosted/pages/pickable";
import { marketCanvasOf } from "@/lib/studio/market-canvas-data";
import { sampleEntries } from "@/lib/studio/sample-entries";
import { designLayout, hasUnpublishedChanges, layoutHistory, loadLayout, storeFactsOf, withoutStaleDraftTranslations, withoutStrings } from "@/lib/pages/layout";
import { allowedSources } from "@/lib/pages/plan";
import { categorySourcesFor, itemSourcesFor, pageScreenOptionsFor, screenOptionsFor } from "@/lib/pages/sources";
import { hasFeature, planOffered, STUDIO_PLANS, type Plan, type PlanInfo } from "@/lib/plans";
import { planFor } from "@/lib/marketing-lang";
import { isStudioProject } from "@/lib/studio/section";
import { studioDemoOf } from "@/lib/studio/demo-templates";
import { projectDemoOf } from "@/lib/studio/designs";
import { PREMIUM_ACADEMY_DEMO } from "@/lib/demo/constants";
import { screensConfig, studioScreensOn } from "@/lib/studio/screens";
import { screenTextForms } from "@/lib/demo/screen-text-forms";
import { demoDesign } from "@/lib/demo/look";
import { getDashT } from "@/i18n/dashboard";
import { LANGS, type Lang } from "@/i18n/config";
import { canvasWords } from "./canvas-words";
import { StudioEditor } from "./editor";
import { FirstSteps } from "@/components/first-steps";
import { shopDemoOf, shopElementsOf, shopTypeOfDesign } from "@/lib/studio/shop-types";
import type { DashKey } from "@/i18n/dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await dashboardText();
  return { title: t("studio.editorPage") };
}
export const dynamic = "force-dynamic";

/** 174.4 The Studio plans on offer that have "Motion in the editor", by name in the dashboard's language. */
function motionPlans(plans: Record<Plan, PlanInfo>, lang: Lang): string[] {
  return STUDIO_PLANS.map((id) => plans[id])
    .filter((p): p is PlanInfo => Boolean(p) && planOffered(p) && !p.archived && hasFeature(p, "studio") && hasFeature(p, "studio_motion"))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((p) => planFor(lang, p).name);
}

/** 103R.4 Yallapp Studio's editor: the app's pages, designed element by element, in the layout's draft. */
export default async function StudioEditorPage({ searchParams }: PageProps<"/studio/editor">) {
  const { app, license } = await requireClient("settings");
  // 103R.3 Studio's editor is for Studio projects; a regular app keeps the dashboard's page editor.
  if (!app || !isStudioProject(app)) redirect("/studio");
  const { t, k, lang } = await dashboardText();
  const store = await getStore();
  const now = new Date();
  const plans = await effectivePlans(store);
  const planId = license ? currentPlanId(license, now) : null;
  const plan = planId ? plans[planId] : null;
  const record = await loadLayout(store, app, now);
  // 247 A shop type's project (or the flower shop's): its own demo, not the general store's designs only.
  const shopDemo = shopDemoOf(app);
  // 250 #46 A project started as the premium academy (or one of Ufuq Academy's looks): its own designs and looks first.
  const startedDemo = projectDemoOf(app);
  const ownDemo = shopDemo ?? startedDemo;
  const demo = ownDemo ?? studioDemoOf({ type: app.appType, vertical: app.vertical ?? null });
  const sources = plan ? allowedSources(app, plan) : itemSourcesFor(app);
  const query = await searchParams;
  // 108.2 The project's own fonts, with their files: a design exported takes the ones it uses.
  const ownFonts = await Promise.all(
    (await store.listOwnFonts(app.id)).map(async (font) => ({
      family: font.family,
      previewUrl: ownFontView(font).previewUrl,
      files: await Promise.all(font.files.map(async (f) => ({ weight: f.weight, kind: (await store.getAsset(f.assetId))?.contentType === "font/otf" ? ("otf" as const) : ("ttf" as const), url: `/api/v1/assets/${f.assetId}` }))),
    })),
  );
  return (
    <>
    <StudioEditor
      initial={{
        // 156 Without the template's translations of texts the owner changed: each language as the app shows it.
        draft: withoutStaleDraftTranslations(withoutStrings(record.draft), app),
        savedAt: record.draftUpdatedAt.toISOString(),
        published: record.published && record.publishedAt ? { version: record.published.version, at: record.publishedAt.toISOString() } : null,
        // App audit: whether the draft has changes the app doesn't show yet (they need Publish).
        changes: hasUnpublishedChanges(record),
        // Editor audit 3.3: the kept publishes, to bring one back.
        history: await layoutHistory(store, app.id),
      }}
      app={{ name: app.appName ?? t("setup.yourApp"), brand: app.primaryColor, logoUrl: app.logoAssetId ? assetUrl(app.logoAssetId) : null }}
      sources={sources}
      categorySources={categorySourcesFor(app).filter((s) => sources.includes(s))}
      screens={screenOptionsFor(app)}
      pageScreens={pageScreenOptionsFor(app)}
      // Studio's canvas: the samples a list shows while the project has none (never offered to pick).
      // 165 And Dashboard › Stories for the story elements from it (an app made from the flower shop's template has its own copied there the first time).
      pickable={{ ...(await pickableContent(app, { store, key: encryptionKey(), assetUrl, platformUrl: appUrl() }, now)), samples: sampleEntries(now), ...(await studioStoriesFor(store, app, now)) }}
      myTemplates={(await store.listStudioTemplates(app.clientId)).map(({ id, name, page }) => ({ id, name, page }))}
      // 17 The real app with the saved draft on the hosted API, else with what's published.
      previewHref={app.backend === "hosted" ? "/studio/project/preview?pages=draft" : "/studio/project/preview"}
      // 132.61 The same preview on the phone, by its QR code (the link lasts an hour, as on the Preview page).
      // 132.71 And a week-long link of the same preview for the team.
      shareUrl={`${appUrl()}${previewAppPath(createPreviewToken({ appId: app.id, draft: draftPreviewSupported(app) }, previewKey(signingSecret()), now, 7 * 86_400))}`}
      phoneQr={<QrCode value={`${appUrl()}${previewAppPath(createPreviewToken({ appId: app.id, draft: draftPreviewSupported(app) }, previewKey(signingSecret()), now))}`} label={t("preview.qr", { app: app.appName ?? t("setup.yourApp") })} size={168} />}
      fontCount={FREE_FONT_COUNT}
      startSlug={typeof query.page === "string" ? query.page : null}
      // 174.5 A jump from What's missing to the element still to write, and the store's facts its placeholders stand for.
      startSelect={typeof query.select === "string" ? query.select : null}
      placeholderFacts={storeFactsOf(app)}
      // Designing works on any plan; the app gets the design with Studio on the plan (before activation, everything).
      studioOnPlan={plan ? hasFeature(plan, "studio") : true}
      // 174.4 The app gets the elements' motion with "Motion in the editor" on the plan (before activation, everything; Yallapp's Studio demos always).
      motionOff={plan && !hasFeature(plan, "studio_motion") && !(app.demo && app.section === "studio") ? { plans: motionPlans(plans, lang), href: "/studio/project/license" } : null}
      kind={{ type: app.appType, vertical: app.vertical ?? null }}
      // 247 A shop type's own elements (Build your PC, a size chart) only for its shops and the general store.
      shopElements={shopElementsOf(app)}
      shopDemo={ownDemo}
      // Templates = demos: the tabs the kind's demo has, which "Like our demo" sets.
      demoTabs={demo ? designLayout(app, demoDesign(demo), record.draft, now).tabs : null}
      ownFonts={ownFonts}
      ownDesigns={(await store.listStudioDesigns(app.clientId)).map(ownDesignView)}
      // 247 A shop type's name ("Flowers & gifts"), never "Store" for every shop.
      kindName={shopTypeOfDesign(app.design) ? t(`shopTypes.type_${shopTypeOfDesign(app.design)!.id}` as DashKey) : shopDemo ? t(`shopTypes.demo_${shopDemo}` as DashKey) : startedDemo === PREMIUM_ACADEMY_DEMO ? t("studio.tpl_academy_premium") : k(kindOf(app).name)}
      pictureBase={appUrl()}
      // 115.14 What a marketplace's sections show on the canvas, read as the app reads it.
      market={await marketCanvasOf(app, { store, assetUrl, platformUrl: appUrl() }, now)}
      // 124.8 The screens drawn on the canvas in the looks the app gets, and where those are chosen.
      // 156 Each language's texts as the app shows them.
      studioScreens={screensConfig(app, { language: record.draft.languages.default, words: screenTextForms() }).screens ?? null}
      screensHref={studioScreensOn(app) ? "/studio/project/screens" : null}
      // 128 The canvas's sample cards in the language being edited.
      canvasWords={Object.fromEntries(record.draft.languages.available.filter((l): l is Lang => (LANGS as readonly string[]).includes(l)).map((l) => [l, canvasWords(getDashT(l))]))}
    />
    {/* 127 A project started from a demo on /start: its first steps over the canvas, until done or hidden. */}
    <FirstSteps app={app} editor="/studio/editor" />
    </>
  );
}
