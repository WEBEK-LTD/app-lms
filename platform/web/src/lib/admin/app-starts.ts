import type { Lang } from "@/i18n/config";
import { getDashT, knownTranslator, type DashKey } from "@/i18n/dashboard";
import { KINDS, type KindInfo } from "@/lib/app/kinds";
import { ALL_DEMO_TYPES, DEMO_TYPES, demoKind, isStudioDemo, type DemoId } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { lookColour } from "@/lib/demo/picker";
import { startTemplateOf, templateColour, templateShelves, type StartTemplate } from "@/lib/demo/start-templates";
import type { DemoStart } from "@/lib/demo/start";
import { STUDIO_ONLY_KINDS } from "@/lib/studio/section";
import { shopTypeOfDemo } from "@/lib/studio/shop-types";

/**
 * 132.111 What our team can start a client's app from (Admin › Clients › a
 * client › "Create an app for this client"): the App editor's demos, an
 * empty app or Studio project of a kind, and 295.8 every Yallapp Studio
 * template there is on /start, read from the same list: a template added
 * there is here by itself.
 */

export interface StartGroup {
  label: string;
  /** `demo:<id>`, `template:<its id in Studio's registry>`, `kind:<id>` or `studio:<id>`. */
  options: { value: string; label: string }[];
}

/** Its groups for the select, in the admin's English or 326 the team member's language on their phone; `on` says which engines new apps may have. */
export function startGroups(on: (engine: KindInfo["engine"]) => boolean, lang: Lang = "en"): StartGroup[] {
  const t = getDashT(lang);
  const known = knownTranslator(lang);
  // "Lujain (Clothes)": the demo's name and what its business is.
  const named = (id: DemoId) => {
    const type = isStudioDemo(id) ? shopTypeOfDemo(id) : null;
    return `${DEMO_BRANDS[id].appName} (${type ? t(`shopTypes.type_${type.id}` as DashKey) : known(demoKind(id).name)})`;
  };
  return [
    { label: "App editor demos", options: DEMO_TYPES.filter((d) => on(demoKind(d).engine)).map((d) => ({ value: `demo:${d}`, label: named(d) })) },
    ...templateShelves()
      .filter((s) => on(demoKind(s.demo).engine))
      .map((s) => ({ label: `Yallapp Studio: ${named(s.demo)}`, options: s.templates.map((x) => ({ value: `template:${x.id}`, label: t(`studio.tpl_${x.id}` as DashKey) })) })),
    { label: "Empty app", options: KINDS.filter((k) => !STUDIO_ONLY_KINDS.has(k.id) && on(k.engine)).map((k) => ({ value: `kind:${k.id}`, label: known(k.name) })) },
    { label: "Empty Studio project", options: KINDS.filter((k) => on(k.engine)).map((k) => ({ value: `studio:${k.id}`, label: known(k.name) })) },
  ].filter((g) => g.options.length);
}

/**
 * What makeFromDemo makes for a demo or a template chosen there, in the
 * colour /start gives it: the look's own (Rukn's is black, not the brand's
 * brown), or the template's; null when it is neither.
 */
export function demoStart(value: string): Pick<DemoStart, "demo" | "colour" | "look" | "template"> | null {
  const [how, id = ""] = value.split(":");
  let chosen: StartTemplate | null = null;
  if (how === "demo" && (ALL_DEMO_TYPES as readonly string[]).includes(id)) {
    chosen = startTemplateOf(id as DemoId);
    // An App editor demo, which has no templates.
    if (!chosen) return { demo: id as DemoId, colour: lookColour(id as DemoId, null) };
  } else if (how === "template") {
    chosen = templateShelves().flatMap((s) => s.templates).find((x) => x.id === id) ?? null;
  }
  if (!chosen) return null;
  return { demo: chosen.demo, colour: templateColour(chosen), ...(chosen.look ? { look: chosen.look } : { template: chosen.id }) };
}
