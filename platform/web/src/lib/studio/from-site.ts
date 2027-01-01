import "server-only";
import { kindOf, type KindInfo } from "../app/kinds";
import { wordsLangOf } from "../app/start-language";
import type { DataStore } from "../data/store";
import type { App, SwitchesSetting } from "../data/types";
import { platformDefinition } from "../hosted/connectors/registry";
import type { SiteDraft } from "../scan/draft";
import type { SiteScan } from "../scan/site-scan";
import { websiteOn } from "../switches";
import { appWords } from "./app-words";
import { makeStudioProject } from "./new-project";
import { studioSourcesFor, type StudioSource } from "./section";
import { templatesFor, TEMPLATES, type TemplateInfo } from "./sections";

/**
 * 323 A Studio project started from a website's address, for an account that
 * makes Studio projects only: the same reading of the site as a regular app's
 * (lib/scan), with Studio's own start for its kind.
 */

/** What the site is made with, when Studio connects it: WordPress, Shopify or a platform of the kind; the content kept in Yallapp otherwise, as for any site we have no connection to. */
export function studioSourceOf(platform: SiteScan["platform"]["id"], kind: Pick<KindInfo, "id" | "engine">, switches: SwitchesSetting | null): StudioSource {
  const sources = studioSourcesFor(kind);
  const source: StudioSource | null =
    platform === "wordpress" || platform === "shopify" ? platform : platformDefinition(platform)?.appType === kind.engine ? "platform" : null;
  return source && sources.includes(source) && websiteOn(switches, platform, null) ? source : "catalog";
}

/** The template a project of this kind starts from without choosing one: its demo's, recommended on /studio/new, else the first made for the kind. */
export function startingTemplate(kind: Pick<KindInfo, "engine" | "vertical">): TemplateInfo {
  const templates = templatesFor({ type: kind.engine, vertical: kind.vertical });
  return templates.find((t) => t.demo) ?? templates[0] ?? TEMPLATES.find((t) => t.id === "blank")!;
}

export interface SiteProject {
  clientId: string;
  draft: SiteDraft;
  source: StudioSource;
  logoAssetId: string | null;
  iconAssetId: string | null;
}

/** The project, saved: the site's name, colours, font, logo and language on its kind's template, with the site's address waiting on the Website step when it's to be connected. */
export async function makeStudioFromSite(store: DataStore, input: SiteProject, now: Date): Promise<App> {
  const { draft, source } = input;
  const kind = kindOf(draft);
  const { details } = draft;
  const languages = draft.layout.languages;
  const lang = wordsLangOf(languages, "en");
  const app = await makeStudioProject(
    store,
    {
      clientId: input.clientId,
      name: details.appName,
      kind,
      source,
      template: startingTemplate(kind),
      words: appWords(lang, details.appName),
      lang,
      languages,
      extra: { primaryColor: details.primaryColor, splashColor: details.splashColor, logoAssetId: input.logoAssetId },
    },
    now,
  );
  await store.updateApp(
    app.id,
    { shortName: details.shortName, font: details.font, iconAssetId: input.iconAssetId, ...(source === "catalog" ? {} : { siteUrl: details.siteUrl }) },
    now,
  );
  return (await store.getAppById(app.id)) ?? app;
}
