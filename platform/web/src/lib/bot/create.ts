import "server-only";
import { ENGINES } from "../app/kinds";
import { ownContentSetup } from "../app/own-content";
import { startingCatalogSettings } from "../app/country-defaults";
import { newApp } from "../app/setup";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import { demoIdOf } from "../demo/constants";
import { demoDesignId, demoOfDesign } from "../demo/look";
import { designsForApp } from "../pages/designs/catalog";
import { wordsLangOf } from "../app/start-language";
import { inMainLanguage } from "../pages/builtin";
import { loadLayout, saveDesignDraft, saveDraft } from "../pages/layout";
import { languagesForPlan } from "../pages/plan";
import type { Languages } from "../pages/types";
import { planFitsSection, type PlanInfo } from "../plans";
import { seedForDesign } from "../samples/server";
import { makeStudioProject } from "../studio/new-project";
import { STUDIO_ONLY_KINDS, studioSourcesFor } from "../studio/section";
import { appWords } from "../studio/app-words";
import { templatesFor, TEMPLATES, type SectionWord } from "../studio/sections";
import type { BotAnswers } from "./answers";
import { featureSettings } from "./features";
import type { KindInfo } from "../app/kinds";
import { pushSetupForNewApp } from "../firebase/env";

/**
 * The app the bot's answers make, with the platform's own steps: a kind
 * only Studio offers is a Studio project from its demo's template
 * (lib/studio/new-project.ts, lib/studio/start.ts: the whole demo); any
 * other kind a regular app, its content kept in Yallapp unless it has a
 * website, on its demo's design ("Like our demo", lib/demo/look.ts) with the
 * demo's own sample entries. 323 For an account that makes Studio projects
 * only, every kind is one. Then the editor opens.
 */

export interface BotMaker {
  clientId: string;
  /** The new app's plan, when one is known already (the plan given for the account's first app); null otherwise. */
  plan: PlanInfo | null;
  /** Studio's template words in the dashboard's language. */
  words: (word: SectionWord) => string;
  lang: "en" | "ar" | "tr";
  /** 323 The account makes Studio projects only: every kind is one (lib/regular-editor.ts). */
  studioOnly?: boolean;
}

export interface BotMade {
  app: App;
  /** The editor: Pages & look, or the Studio editor. */
  open: string;
}

export function isStudioKind(kind: Pick<KindInfo, "id">): boolean {
  return STUDIO_ONLY_KINDS.has(kind.id);
}

/** The app's languages, at most its plan's. */
function languagesOf(answers: BotAnswers, plan: PlanInfo | null): Languages {
  const [first, ...rest] = answers.languages;
  return languagesForPlan({ default: first!, available: [first!, ...rest] }, plan);
}

export async function makeFromAnswers(store: DataStore, maker: BotMaker, answers: BotAnswers, kind: KindInfo, now: Date): Promise<BotMade> {
  if (maker.studioOnly || isStudioKind(kind)) return makeStudio(store, maker, answers, kind, now);
  return makeRegular(store, maker, answers, kind, now);
}

async function makeStudio(store: DataStore, maker: BotMaker, answers: BotAnswers, kind: KindInfo, now: Date): Promise<BotMade> {
  // A Studio project is paid on a Studio plan only.
  const plan = maker.plan && planFitsSection(maker.plan.id, "studio") ? maker.plan : null;
  const templates = templatesFor({ type: kind.engine, vertical: kind.vertical });
  // The kind's demo (its template is the whole demo), or a university's own.
  const template = (answers.university ? templates.find((t) => t.id === "university") : templates.find((t) => t.demo)) ?? templates[0] ?? TEMPLATES.find((t) => t.id === "blank")!;
  const features = featureSettings({ appType: kind.engine, backend: "hosted", connector: null, catalogSettings: null }, answers.features, plan);
  // 132.40 The template's words in the app's main language (the first one chosen) when Studio has words in it, else the dashboard's.
  const languages = languagesOf(answers, plan);
  const lang = wordsLangOf(languages, maker.lang);
  // 323 A website is connected on the Website step, where what it's made with is chosen, as for a regular app.
  const source = (answers.website ? studioSourcesFor(kind).find((s) => s !== "catalog") : null) ?? "catalog";
  const app = await makeStudioProject(
    store,
    {
      clientId: maker.clientId,
      name: answers.name,
      kind,
      source,
      template,
      words: lang === maker.lang ? maker.words : appWords(lang, answers.name),
      lang,
      extra: {
        ...(answers.colour ? { primaryColor: answers.colour } : {}),
        logoAssetId: answers.logoAssetId,
        chatSettings: features.chatSettings,
        reviewPrompt: features.reviewPrompt,
      },
      languages,
    },
    now,
  );
  // 323 Loyalty points, for a shop kept in Yallapp whose plan has them: its settings are there once it's made.
  const { catalogSettings } = featureSettings(app, answers.features, plan);
  if (source !== "catalog" || catalogSettings) {
    await store.updateApp(app.id, { ...(source === "catalog" ? {} : { siteUrl: answers.website }), ...(catalogSettings ? { catalogSettings } : {}) }, now);
  }
  return { app: (await store.getAppById(app.id)) ?? app, open: "/studio/editor" };
}

async function makeRegular(store: DataStore, maker: BotMaker, answers: BotAnswers, kind: KindInfo, now: Date): Promise<BotMade> {
  const plan = maker.plan && planFitsSection(maker.plan.id, "regular") ? maker.plan : null;
  const fresh = newApp(maker.clientId, answers.website, now, kind.engine, kind.vertical);
  const named: App = { ...fresh, appName: answers.name, logoAssetId: answers.logoAssetId, ...(answers.colour ? { primaryColor: answers.colour } : {}) };
  // No website: the content is kept in Yallapp (as "I don't have a website" on the Website step).
  const base: App = answers.website ? named : { ...named, siteUrl: null, backend: "hosted", ...ownContentSetup(ENGINES[kind.engine].ownContent.kind, named, startingCatalogSettings(await store.getClientById(maker.clientId))), websiteDoneAt: now };
  const app: App = { ...base, ...featureSettings(base, answers.features, plan) };
  // 136 Yallapp sets up its notifications when its Firebase is set up here and has room.
  if (await pushSetupForNewApp(store, app)) app.pushSetup = "yallapp";
  await store.createApp(app);
  // The languages first: the design keeps the draft's, and the samples are written in the main one (132.40 Yallapp's texts too).
  const record = await loadLayout(store, app, now);
  await saveDraft(store, app, inMainLanguage({ ...record.draft, languages: languagesOf(answers, plan) }), now);
  await startFromDemoDesign(store, app, now, { colour: answers.colour !== null });
  return { app: (await store.getAppById(app.id)) ?? app, open: "/dashboard/pages?from=bot" };
}

/**
 * A new regular app, saved, starts from its kind's demo: the demo's design
 * (its pages, tabs, menu and look), else the kind's first design, and the
 * empty lists the design shows get the demo's own sample entries (the bot,
 * and 127 an app chosen on /start). The demo's colours unless the owner
 * chose one (`colour`). Returns the design taken, or null.
 */
export async function startFromDemoDesign(store: DataStore, app: App, now: Date, options: { colour: boolean }): Promise<string | null> {
  const designs = await designsForApp(store, app);
  const design = designs.find((d) => d.id === demoDesignId(demoIdOf(app))) ?? designs[0] ?? null;
  if (!design) return null;
  const palette = options.colour ? null : (design.palettes?.[0] ?? null);
  const withColour = palette?.primary ? { ...app, primaryColor: palette.primary } : app;
  if (palette?.primary) await store.updateApp(app.id, { primaryColor: palette.primary }, now);
  const saved = await saveDesignDraft(store, withColour, design, now, palette ? { secondary_color: palette.secondary } : {});
  if (!saved.ok) {
    console.error("[demo start] design", saved.errors.slice(0, 3).join("; "));
    return null;
  }
  // 110.2 The empty lists the design shows get the demo's own sample entries.
  await seedForDesign(store, app.id, saved.value.record.draft.pages, now, demoOfDesign(design.id));
  return design.id;
}
