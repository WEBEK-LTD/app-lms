"use server";

import { SIGNATURE_LOOKS, type SignatureLook } from "@/lib/studio/demo-designs/signature";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor, mayUseDashboard } from "@/lib/auth/session";
import { editorSession } from "@/lib/pages/editor-session";
import type { EditorRefused } from "@/lib/pages/editor-access";
import { getStore } from "@/lib/data";
import { DEFAULT_HOSTED_SETTINGS } from "@/lib/data/types";
import type { AppPatch } from "@/lib/data/store";
import type { FormState } from "@/lib/forms";
import { isStudioDemo, STUDIO_DEMO_TYPES, type StudioDemoId } from "@/lib/demo/constants";
import { demoStudioScreens } from "@/lib/demo/screens";
import { appUrl } from "@/lib/env";
import { refreshSitesSoon } from "@/lib/license/refresh-soon";
import { TEMPLATES } from "@/lib/studio/sections";
import { draftScreensOf, parseStudioScreens, studioScreensOn, withLiveScreens, type StudioScreens } from "@/lib/studio/screens";
// 130.21 The system screens' premium look.
import { parseSystemLook } from "@/lib/studio/premium-chrome";

/**
 * 118.3 Saves the sign-in screen's look and the account menu of a Studio
 * project, as designed on Studio › Sign-in & account. `reset` goes back to
 * the app's own screens.
 */
export async function saveStudioScreensAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await clientFor("settings");
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  const app = context.app;
  if (!app || !studioScreensOn(app)) redirect("/studio/project");

  // 124.15 Not named "reset": a field of that name hides the form's own reset, which React calls after saving.
  const reset = formData.get("back_to_own") === "1";
  let screens = null;
  if (!reset) {
    let input: unknown = null;
    try {
      input = JSON.parse(String(formData.get("screens") ?? "null"));
    } catch {
      input = null;
    }
    // The Create account page must be on the app's own site.
    const parsed = parseStudioScreens(input, { siteUrl: app.siteUrl });
    if (parsed.problems.length) return { message: parsed.problems[0], ok: false };
    screens = parsed.screens;
  }
  const settings = withLiveScreens({ ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}) }, screens);
  await (await getStore()).updateApp(app.id, { hostedSettings: settings }, new Date());
  await recordStaffChange(context, "Changed the sign-in screen and the account menu", { studioScreens: app.hostedSettings?.studioScreens ?? null }, { studioScreens: screens });
  // 121 A WordPress site gets them with its license status: it asks again now.
  if (app.backend === "wordpress") refreshSitesSoon([app.id]);
  revalidatePath("/studio/project/screens");
  return { ok: true, message: reset ? "Back to the app's own screens. The app shows them the next time it opens." : "Saved. The app shows it the next time it opens; no new build is needed." };
}

/**
 * 120 Templates = demos: a Studio demo's whole design applied to the
 * project brings the demo's sign-in screen and account menu too, as the
 * demo app has them (lib/demo/screens.ts). Nothing for an app whose screens
 * Studio doesn't design.
 */
export async function applyDemoScreensAction(demo: string, look?: string | null): Promise<{ ok: boolean } | EditorRefused> {
  // 258 Called by the Studio editor: why the person can't is an answer, never a redirect.
  const access = await editorSession();
  if (!access.ok) return access;
  const context = access.context;
  const app = context.app;
  if (!app || !studioScreensOn(app) || !(STUDIO_DEMO_TYPES as readonly string[]).includes(demo) || !isStudioDemo(demo as StudioDemoId)) return { ok: false };
  // 130 Its Signature look's when the whole design was one of its looks (223 C, D, A or B; else the demo's, its main look).
  const screens = demoStudioScreens(demo as StudioDemoId, appUrl(), (SIGNATURE_LOOKS as readonly string[]).includes(look ?? "") ? (look as SignatureLook) : undefined);
  const settings = withLiveScreens({ ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}) }, screens);
  await (await getStore()).updateApp(app.id, { hostedSettings: settings }, new Date());
  await recordStaffChange(context, "Took the demo's sign-in screen and account menu", { studioScreens: app.hostedSettings?.studioScreens ?? null }, { studioScreens: screens });
  if (app.backend === "wordpress") refreshSitesSoon([app.id]);
  revalidatePath("/studio/project/screens");
  return { ok: true };
}

/**
 * 124.11 A project's whole design taken from a file (or kept in "Mine")
 * brings what is the app's and not the draft's: its main colour and the
 * looks of its screens (Studio › Screens). Each is checked as on its own
 * page; one that can't be is left as it was. Returns what was saved.
 */
export async function applyDesignLookAction(input: { primary?: string | null; screens?: unknown; replace?: boolean }): Promise<{ ok: boolean; primary?: string; screens?: StudioScreens } | EditorRefused> {
  // 258 Called by the Studio editor: why the person can't is an answer, never a redirect.
  const access = await editorSession();
  if (!access.ok) return access;
  const context = access.context;
  const app = context.app;
  if (!app) return { ok: false };
  const update: AppPatch = {};
  const out: { ok: boolean; primary?: string; screens?: StudioScreens } = { ok: true };
  const primary = typeof input.primary === "string" && /^#[0-9a-f]{6}$/i.test(input.primary) ? input.primary.toUpperCase() : null;
  if (primary && primary !== app.primaryColor?.toUpperCase()) {
    update.primaryColor = primary;
    out.primary = primary;
  }
  if (input.screens && studioScreensOn(app)) {
    // A whole design's Create account page for another site is left out.
    const parsed = parseStudioScreens(input.screens, { siteUrl: app.siteUrl, dropBadLinks: true });
    if (!parsed.problems.length) {
      // 130.22 A whole design that brings only the system screens' look keeps the project's sign-in, menu and the rest;
      // 130.60 its course screens too (an academy's card and course page in the design's look).
      const only = Object.keys(parsed.screens).every((k) => k === "system" || k === "course_card" || k === "course_page");
      // 258 Never over a template's screens (Bedo Pro's): those go with the template.
      const fromTemplate = TEMPLATES.some((t) => t.project && t.id === app.design);
      const screens = only && !fromTemplate && !input.replace ? { ...(draftScreensOf(app) ?? {}), ...parsed.screens } : parsed.screens;
      update.hostedSettings = withLiveScreens({ ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}) }, screens);
      out.screens = screens;
    }
  }
  if (!Object.keys(update).length) return out;
  await (await getStore()).updateApp(app.id, update, new Date());
  await recordStaffChange(
    context,
    "Took a whole design's main colour and screens",
    { primaryColor: app.primaryColor, studioScreens: app.hostedSettings?.studioScreens ?? null },
    { primaryColor: update.primaryColor ?? app.primaryColor, studioScreens: out.screens ?? app.hostedSettings?.studioScreens ?? null },
  );
  if (app.backend === "wordpress") refreshSitesSoon([app.id]);
  revalidatePath("/studio/project/screens");
  return out;
}

// ——— 130.21 Premium chrome: the system screens' look chosen in Studio's editor ———
/**
 * 130.21 Saves the look of the app's system screens (the account, settings, notifications, the lists, sign-in…)
 * chosen in Studio's editor, keeping the rest of Studio › Screens; `look` null goes back to the app's own.
 * Returns the screens as saved, for the canvas.
 */
export async function saveSystemLookAction(input: { look: string | null }): Promise<{ ok: boolean; screens?: StudioScreens | null } | EditorRefused> {
  // 258 Called by the Studio editor: why the person can't is an answer, never a redirect.
  const access = await editorSession();
  if (!access.ok) return access;
  const context = access.context;
  const app = context.app;
  if (!app || !studioScreensOn(app)) return { ok: false };
  const saved = draftScreensOf(app) ?? {};
  const { system: was, ...rest } = saved;
  const next = input.look === null ? null : parseSystemLook({ ...(was ?? {}), look: input.look }, []);
  if (input.look !== null && !next) return { ok: false };
  const screens: StudioScreens = next ? { ...rest, system: next } : rest;
  const settings = withLiveScreens({ ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}) }, screens);
  await (await getStore()).updateApp(app.id, { hostedSettings: settings }, new Date());
  await recordStaffChange(context, "Changed the system screens' look", { studioScreens: app.hostedSettings?.studioScreens ?? null }, { studioScreens: screens });
  if (app.backend === "wordpress") refreshSitesSoon([app.id]);
  revalidatePath("/studio/project/screens");
  return { ok: true, screens };
}
// ——— end 130.21 premium chrome ———
