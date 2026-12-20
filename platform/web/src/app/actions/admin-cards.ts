"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin, type AdminUser } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { checkCard, inOrder, moved, YALLAPP_CARD_ID, type CardError } from "@/lib/cards/rules";
import { savedCards, withBuiltIn } from "@/lib/cards/store";
import { CARD_LIMITS, type BusinessCard } from "@/lib/cards/types";
import { getStore } from "@/lib/data";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { checkSiteImage, SITE_IMAGE_PREFIX } from "@/lib/site-editor/images";

/**
 * 290 Admin › Settings › Business cards: adding, editing, ordering,
 * publishing and deleting the cards an NFC card opens (the `cards` platform
 * setting, lib/cards). Each change reads the saved list again and saves it
 * whole. Yallapp's built-in card is saved only once the team changes it
 * (edits it, moves it or hides it), and "Back to the built-in card" removes
 * that version again. Errors are codes; the page words them in the team
 * member's language (i18n/dashboard/cards.ts).
 */

export type CardSaveResult = { ok: true; card: BusinessCard } | { ok: false; errors: Record<string, CardError>; error?: undefined } | { ok: false; error: CardActionError; errors?: undefined };
export type CardActionError = "gone" | "tooMany" | "failed";
export type CardActionResult = { ok: true } | { ok: false; error: CardActionError };

async function writeCards(admin: AdminUser, before: readonly BusinessCard[], cards: readonly BusinessCard[], summary: string): Promise<void> {
  const store = await getStore();
  const value = { cards: inOrder(cards) };
  await store.setPlatformSetting("cards", value, admin.email, new Date());
  clearPlatformSettingsCache();
  await recordAudit({ actor: admin, action: "settings.save", target: { type: "setting", id: "cards" }, summary, before: { cards: before }, after: value });
  revalidatePath("/admin/settings", "layout");
  revalidatePath("/card", "layout");
  revalidatePath("/[lang]/card", "layout");
}

const shown = (card: BusinessCard) => `"${card.name.en}" (/card/${card.slug})`;

/** A new card (`id` null) or changes to one. */
export async function saveCardAction(input: { id: string | null; card: unknown }): Promise<CardSaveResult> {
  const admin = await requireAdmin("settings.edit");
  const saved = await savedCards({ fresh: true });
  const all = withBuiltIn(saved);
  const previous = input.id ? (all.find((c) => c.id === input.id) ?? null) : null;
  if (input.id && !previous) return { ok: false, error: "gone" };
  if (!previous && saved.length >= CARD_LIMITS.cards) return { ok: false, error: "tooMany" };
  const check = checkCard(input.card, all.filter((c) => c.id !== previous?.id), previous);
  if (!check.ok) return { ok: false, errors: check.errors };
  const next = [...saved.filter((c) => c.id !== check.card.id), check.card];
  await writeCards(admin, saved, next, previous ? `Saved the business card ${shown(check.card)}` : `Added the business card ${shown(check.card)}`);
  return { ok: true, card: check.card };
}

/** One place up or down on /card. */
export async function moveCardAction(input: { id: string; direction: "up" | "down" }): Promise<CardActionResult> {
  const admin = await requireAdmin("settings.edit");
  const saved = await savedCards({ fresh: true });
  const all = withBuiltIn(saved);
  const card = all.find((c) => c.id === input.id);
  if (!card || (input.direction !== "up" && input.direction !== "down")) return { ok: false, error: "gone" };
  await writeCards(admin, saved, moved(all, input.id, input.direction), `Moved the business card ${shown(card)} ${input.direction}`);
  return { ok: true };
}

/** Published (on /card and at its address) or hidden. */
export async function setCardPublishedAction(input: { id: string; published: boolean }): Promise<CardActionResult> {
  const admin = await requireAdmin("settings.edit");
  const saved = await savedCards({ fresh: true });
  const all = withBuiltIn(saved);
  const card = all.find((c) => c.id === input.id);
  if (!card) return { ok: false, error: "gone" };
  const published = input.published === true;
  const next = [...saved.filter((c) => c.id !== card.id), { ...card, published }];
  await writeCards(admin, saved, next, `${published ? "Published" : "Hid"} the business card ${shown(card)}`);
  return { ok: true };
}

/** Removes a card, and with it its addresses (Yallapp's own card can only go back to the built-in one). */
export async function deleteCardAction(input: { id: string }): Promise<CardActionResult> {
  const admin = await requireAdmin("settings.edit");
  const saved = await savedCards({ fresh: true });
  const card = saved.find((c) => c.id === input.id);
  if (!card || card.id === YALLAPP_CARD_ID) return { ok: false, error: "gone" };
  await writeCards(admin, saved, saved.filter((c) => c.id !== card.id), `Deleted the business card ${shown(card)}`);
  return { ok: true };
}

/** Yallapp's card as the site makes it again. */
export async function resetYallappCardAction(): Promise<CardActionResult> {
  const admin = await requireAdmin("settings.edit");
  const saved = await savedCards({ fresh: true });
  if (!saved.some((c) => c.id === YALLAPP_CARD_ID)) return { ok: true };
  await writeCards(admin, saved, saved.filter((c) => c.id !== YALLAPP_CARD_ID), "Went back to Yallapp's built-in business card");
  return { ok: true };
}

/** A photo, logo or picture of work: kept with the site editor's images (/api/site-images/…). */
export async function uploadCardImageAction(formData: FormData): Promise<{ ok: true; src: string } | { ok: false; error: "image" }> {
  const admin = await requireAdmin("settings.edit");
  const file = formData.get("image");
  if (!(file instanceof File)) return { ok: false, error: "image" };
  const data = Buffer.from(await file.arrayBuffer());
  const checked = checkSiteImage(file.size, data);
  if (!checked.ok) return { ok: false, error: "image" };
  const name = `${randomUUID()}.${checked.type.extension}`;
  await getBlobStore().put(`${SITE_IMAGE_PREFIX}${name}`, data, checked.type.contentType);
  await recordAudit({ actor: admin, action: "site.image", target: { type: "setting", id: "cards" }, summary: `Added an image for a business card (${Math.round(file.size / 1024)} KB)` });
  return { ok: true, src: `/api/site-images/${name}` };
}
