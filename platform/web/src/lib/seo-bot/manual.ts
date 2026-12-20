import type { Lang } from "@/i18n/config";
import type { DataStore } from "../data/store";
import { emptyOverride, fieldValue, isEmptyOverride, switchText, withFieldValue } from "./fields";
import { mentionsRegistration, squash } from "./text";
import type { SeoChange, SeoField, SeoOverride } from "./types";

/**
 * 277 Admin › SEO › Pages: the team's own title, description and share image
 * for a page in one language, its lock, and whether it is hidden from search
 * engines or left out of the sitemap. Each change of a field is logged in
 * Changes like the bot's (before and after, undoable); a text the team set is
 * the team's from then on (the bot leaves the page's texts alone), and a
 * locked page is never changed by the bot. The home page is hidden from
 * search only when the team confirms it.
 */

export const MAX_TITLE = 255;
export const MAX_DESCRIPTION = 500;
export const MAX_IMAGE = 500;
/** 280 A focus keyword's most characters. */
export const MAX_FOCUS = 120;

/** 280 With the page's focus keyword (optional: a form without it leaves it as it is). */
export type PageTextInput = { title: string; description: string; image: string; focus?: string };

/** An image the share card may use: an https address, or a path of the site. */
export function cleanImage(raw: string): string | null | "invalid" {
  const text = raw.trim();
  if (!text) return null;
  if (text.length > MAX_IMAGE) return "invalid";
  if (text.startsWith("/") && !text.startsWith("//")) return /[\s<>"\\]/.test(text) ? "invalid" : text;
  try {
    const u = new URL(text);
    return u.protocol === "https:" && !u.username && !u.password ? u.toString() : "invalid";
  } catch {
    return "invalid";
  }
}

/** What's wrong with the texts, or null: too long, or naming company registration details. */
export function pageTextProblem(input: PageTextInput): "too_long" | "registration" | "image" | null {
  if (input.title.length > MAX_TITLE || input.description.length > MAX_DESCRIPTION || (input.focus ?? "").length > MAX_FOCUS) return "too_long";
  if (mentionsRegistration(input.title) || mentionsRegistration(input.description) || mentionsRegistration(input.focus ?? "")) return "registration";
  if (cleanImage(input.image) === "invalid") return "image";
  return null;
}

interface Who {
  path: string;
  lang: Lang;
  by: string;
  now: Date;
}

async function log(store: DataStore, who: Who, field: SeoField, before: string | null, after: string | null, beforeText: string, afterText: string): Promise<SeoChange> {
  return store.addSeoChange({
    runId: null,
    path: who.path,
    lang: who.lang,
    field,
    beforeValue: before?.slice(0, 500) ?? null,
    afterValue: after?.slice(0, 500) ?? null,
    beforeText: beforeText.slice(0, 500),
    afterText: afterText.slice(0, 500),
    reason: "manual",
    keyword: null,
    createdAt: who.now,
    createdBy: who.by,
    undoneAt: null,
    undoneBy: null,
  });
}

async function save(store: DataStore, override: SeoOverride): Promise<void> {
  if (isEmptyOverride(override)) await store.deleteSeoOverride(override.path, override.lang);
  else await store.saveSeoOverride(override);
}

/**
 * Sets the page's own title, description and share image (an empty one goes
 * back to the page's built-in text), each changed field logged. `shown` is
 * what the page shows without the team's text (the built-in or the bot's),
 * for Changes' "before". The changes made.
 */
export async function setPageTexts(store: DataStore, who: Who, input: PageTextInput, shown: { title: string; description: string; image: string | null }): Promise<SeoChange[]> {
  const current = await store.getSeoOverride(who.path, who.lang);
  let next: SeoOverride = { ...(current ?? emptyOverride(who.path, who.lang, who.by, who.now)) };
  const image = cleanImage(input.image);
  const wanted: Record<"title" | "description" | "image" | "focus", string | null> = {
    title: squash(input.title) || null,
    description: squash(input.description) || null,
    image: image === "invalid" ? fieldValue(current, "image") : image,
    // 280 The focus keyword: the team's, logged like the texts; it doesn't make the page's texts the team's.
    focus: input.focus === undefined ? fieldValue(current, "focus") : squash(input.focus).slice(0, MAX_FOCUS) || null,
  };
  const changes: SeoChange[] = [];
  for (const field of ["title", "description", "image", "focus"] as const) {
    const before = fieldValue(current, field);
    const after = wanted[field];
    if (before === after) continue;
    const empty = { title: shown.title, description: shown.description, image: "(the page's own image)", focus: "(no focus keyword)" }[field];
    const beforeText = before ?? (field === "image" ? (shown.image ?? empty) : empty);
    const afterText = after ?? empty;
    next = withFieldValue(next, field, after);
    changes.push(await log(store, who, field, before, after, beforeText, afterText));
  }
  if (!changes.length) return [];
  const texts = Boolean(next.title || next.description || next.ogTitle || next.ogDescription || next.ogImage);
  await save(store, { ...next, source: texts ? "team" : next.source, updatedAt: who.now, updatedBy: who.by });
  return changes;
}

/** Hides the page from search engines, or leaves it out of the sitemap (or the opposite), logged. Null when it was so already. */
export async function setPageSwitch(store: DataStore, who: Who, field: "noindex" | "sitemap", on: boolean): Promise<SeoChange | null> {
  const current = await store.getSeoOverride(who.path, who.lang);
  const before = fieldValue(current, field);
  const after = on ? "1" : null;
  if (before === after) return null;
  const next = withFieldValue({ ...(current ?? emptyOverride(who.path, who.lang, who.by, who.now)), updatedAt: who.now, updatedBy: who.by }, field, after);
  await save(store, next);
  return log(store, who, field, before, after, switchText(field, before === "1"), switchText(field, on));
}

/** Locks the page (the bot never changes it) or unlocks it. False when it was so already. */
export async function setPageLock(store: DataStore, who: Who, locked: boolean): Promise<boolean> {
  const current = await store.getSeoOverride(who.path, who.lang);
  if ((current?.locked ?? false) === locked) return false;
  await save(store, { ...(current ?? emptyOverride(who.path, who.lang, who.by, who.now)), locked, updatedAt: who.now, updatedBy: who.by });
  return true;
}

/** Lets the bot work on the page's texts again (its texts stay; the bot may change them from its next run). */
export async function releasePageTexts(store: DataStore, who: Who): Promise<boolean> {
  const current = await store.getSeoOverride(who.path, who.lang);
  if (!current || current.source !== "team") return false;
  await save(store, { ...current, source: "bot", updatedAt: who.now, updatedBy: who.by });
  return true;
}
