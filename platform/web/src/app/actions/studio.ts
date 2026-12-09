"use server";

import { editorSession } from "@/lib/pages/editor-session";
import type { EditorRefused } from "@/lib/pages/editor-access";
import { newId } from "@/lib/crypto/tokens";
import { currentPlanId } from "@/lib/billing/plan-change";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { hasFeature } from "@/lib/plans";
import type { StudioTemplate } from "@/lib/data/types";
import { loadLayout } from "@/lib/pages/layout";
import { parseStudioPage } from "@/lib/pages/validate";
import { getBlobStore } from "@/lib/blobs";
import { FIGMA_IMAGE_BYTES, saveFigmaImage } from "@/lib/figma/images";
import { assetUrl } from "@/lib/assets";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { loadOwnDesign, mayDeleteOwn, ownDesignView, removeOwnDesign, saveOwnDesign, type OwnDesignError, type OwnDesignView } from "@/lib/studio/own-designs";

/** 103R Yallapp Studio: an account's own templates. */

/** At most this many own templates per account. */
const MAX_STUDIO_TEMPLATES = 50;

export type StudioTemplateView = Pick<StudioTemplate, "id" | "name" | "page">;

/** 258 Every action here is the Studio editor's: why the person can't is an answer, never a redirect. */
async function studioApp() {
  const access = await editorSession();
  return access.ok ? { ok: true as const, ...access.context } : access;
}

/** Saves a Studio page as one of the account's own templates. */
export async function saveStudioTemplateAction(name: string, pageJson: string): Promise<{ ok: true; template: StudioTemplateView } | { ok: false; error: string } | EditorRefused> {
  const studio = await studioApp();
  if (!studio.ok) return studio;
  const { app, user, staff, member, license } = studio;
  const store = await getStore();
  // 103R Own templates with "Save pages as own templates" on the plan; before activation, to try.
  const planId = license ? currentPlanId(license, new Date()) : null;
  if (planId && !hasFeature((await effectivePlans(store))[planId], "studio_templates")) return { ok: false, error: "Saving pages as your own templates isn't on your plan." };
  const title = typeof name === "string" ? name.trim() : "";
  if (!title || title.length > 60) return { ok: false, error: "Give the template a name of up to 60 characters." };
  if ((await store.listStudioTemplates(app.clientId)).length >= MAX_STUDIO_TEMPLATES) return { ok: false, error: `You can keep up to ${MAX_STUDIO_TEMPLATES} templates. Delete one first.` };
  let value: unknown = null;
  try {
    value = typeof pageJson === "string" && pageJson.length <= 300_000 ? JSON.parse(pageJson) : null;
  } catch {
    value = null;
  }
  const now = new Date();
  const layout = await loadLayout(store, app, now);
  const parsed = parseStudioPage(value, app, layout.draft.languages, layout.draft.pages.map((p) => p.slug));
  if (!parsed.ok) return { ok: false, error: parsed.errors[0] ?? "The page isn't valid." };
  const template: StudioTemplate = { id: newId(), clientId: app.clientId, name: title, page: parsed.value, createdAt: now, createdBy: (staff ?? member ?? user).email };
  await store.createStudioTemplate(template);
  return { ok: true, template: { id: template.id, name: template.name, page: template.page } };
}

/** Deletes one of the account's own templates: 259 only whoever saved it, or the account's owner. */
export async function deleteStudioTemplateAction(id: string): Promise<{ ok: true } | { ok: false; error?: "not_yours" } | EditorRefused> {
  const studio = await studioApp();
  if (!studio.ok) return studio;
  const { app, member } = studio;
  if (typeof id !== "string") return { ok: false };
  const store = await getStore();
  const template = (await store.listStudioTemplates(app.clientId)).find((x) => x.id === id);
  if (!template) return { ok: false };
  if (!mayDeleteOwn(template.createdBy, { member })) return { ok: false, error: "not_yours" };
  return (await store.deleteStudioTemplate(app.clientId, id)) ? { ok: true } : { ok: false };
}

/** 108.2 A picture of a design brought into Studio, kept as the account's file; its address for the page. */
export async function uploadDesignPictureAction(formData: FormData): Promise<{ ok: true; url: string } | { ok: false; error: "type" | "size" | "busy" } | EditorRefused> {
  const studio = await studioApp();
  if (!studio.ok) return studio;
  const { app } = studio;
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "type" };
  if (file.size > FIGMA_IMAGE_BYTES) return { ok: false, error: "size" };
  const store = await getStore();
  if (!(await hitRateLimit(store, RATE_LIMITS.designPictures, app.clientId)).allowed) return { ok: false, error: "busy" };
  const saved = await saveFigmaImage({ store, blobs: getBlobStore(), now: new Date() }, app, Buffer.from(await file.arrayBuffer()), "design_image");
  if (!saved.ok) return saved;
  return { ok: true, url: assetUrl(saved.assetId) };
}

/** 108.7 Keeps a whole design (saved from the project, or kept from an import) as one of the account's own. */
export async function saveStudioDesignAction(name: string, source: "saved" | "imported", text: string): Promise<{ ok: true; design: OwnDesignView } | { ok: false; error: OwnDesignError | "plan" } | EditorRefused> {
  const studio = await studioApp();
  if (!studio.ok) return studio;
  const { app, user, staff, member, license } = studio;
  const store = await getStore();
  // With "Save pages as own templates" on the plan, like own templates; before activation, to try.
  const planId = license ? currentPlanId(license, new Date()) : null;
  if (planId && !hasFeature((await effectivePlans(store))[planId], "studio_templates")) return { ok: false, error: "plan" };
  if (typeof name !== "string" || typeof text !== "string") return { ok: false, error: "not_ours" };
  const saved = await saveOwnDesign({ store, blobs: getBlobStore(), now: new Date() }, app.clientId, { name, source: source === "imported" ? "imported" : "saved", text, by: (staff ?? member ?? user).email });
  return saved.ok ? { ok: true, design: ownDesignView(saved.design) } : saved;
}

/** 108.7 One of the account's own whole designs, as its design file's text. */
export async function loadStudioDesignAction(id: string): Promise<{ ok: true; text: string } | { ok: false } | EditorRefused> {
  const studio = await studioApp();
  if (!studio.ok) return studio;
  const { app } = studio;
  const text = typeof id === "string" ? await loadOwnDesign({ store: await getStore(), blobs: getBlobStore() }, app.clientId, id) : null;
  return text ? { ok: true, text } : { ok: false };
}

/** 108.7 Deletes one of the account's own whole designs: 259 only whoever kept it, or the account's owner. */
export async function deleteStudioDesignAction(id: string): Promise<{ ok: true } | { ok: false; error?: "not_yours" } | EditorRefused> {
  const studio = await studioApp();
  if (!studio.ok) return studio;
  const { app, member } = studio;
  if (typeof id !== "string") return { ok: false };
  const store = await getStore();
  const design = await store.getStudioDesign(app.clientId, id);
  if (!design) return { ok: false };
  if (!mayDeleteOwn(design.createdBy, { member })) return { ok: false, error: "not_yours" };
  return (await removeOwnDesign({ store, blobs: getBlobStore() }, app.clientId, id)) ? { ok: true } : { ok: false };
}
