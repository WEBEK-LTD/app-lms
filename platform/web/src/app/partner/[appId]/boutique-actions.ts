"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStore } from "@/lib/data";
import { BOUTIQUE_LIMITS } from "@/lib/catalog/boutiques";
import { boutiqueCan, boutiquePanelContext, comboStockOf, deleteBoutiqueProduct, moveBoutiquePart, saveBoutiqueProduct, type BoutiquePanel, type BoutiqueTab } from "@/lib/catalog/boutique-panel";
import { panelCookie, panelStaff } from "@/lib/market/panel";
import { addStaff, setStaffActive, type PanelContext } from "@/lib/market/panel-pages";
import { PANEL_WORDS, panelLang } from "@/lib/market/panel-words";

/** 289 A boutique's panel actions: each checks the signed-in staff member, their role and that their boutique owns what they change. */

async function withBoutique(appId: string, tab: BoutiqueTab): Promise<BoutiquePanel | null> {
  const store = await getStore();
  const app = await store.getAppById(appId);
  if (!app || app.connector?.kind !== "catalog") return null;
  const staff = await panelStaff(store, app, (await cookies()).get(panelCookie(appId))?.value, new Date());
  if (!staff || !boutiqueCan(staff, tab)) return null;
  return boutiquePanelContext(store, app, staff);
}

const back = (appId: string, tab: string, lang: string, extra = "") => `/partner/${encodeURIComponent(appId)}?tab=${tab}&lang=${lang}${extra}`;

export async function moveBoutiquePartAction(appId: string, lang: string, form: FormData): Promise<void> {
  const ctx = await withBoutique(appId, "orders");
  if (!ctx) redirect(back(appId, "orders", lang));
  const moved = await moveBoutiquePart(ctx, Number(form.get("order")), String(form.get("to") ?? ""), new Date());
  const show = String(form.get("show") ?? "");
  redirect(back(appId, "orders", lang, `${show ? `&show=${encodeURIComponent(show)}` : ""}${moved.ok ? "" : `&error=${moved.error}`}`));
}

export async function saveBoutiqueProductAction(appId: string, lang: string, form: FormData): Promise<void> {
  const ctx = await withBoutique(appId, "products");
  if (!ctx) redirect(back(appId, "orders", lang));
  const w = PANEL_WORDS[panelLang(lang, null)];
  const raw = String(form.get("id") ?? "");
  const id = raw && raw !== "new" ? Number(raw) : null;
  const text = (k: string) => String(form.get(k) ?? "");
  const files = form.getAll("photos").filter((f): f is File => typeof f !== "string" && f.size > 0).slice(0, 6);
  const saved = await saveBoutiqueProduct(
    ctx,
    id,
    {
      name: text("name"),
      description: text("description"),
      price: text("price"),
      salePrice: text("salePrice"),
      categoryIds: form.getAll("categoryIds").map(String),
      active: form.get("active") === "1",
      stock: text("stock"),
      sizes: text("sizes"),
      colours: text("colours"),
      comboStock: comboStockOf(form.entries()),
      sizeName: w.bt_sizeName,
      colourName: w.bt_colourName,
      removePhotos: form.getAll("removePhoto").map(String),
    },
    await Promise.all(files.map(async (f) => new Uint8Array(await f.arrayBuffer()))),
    new Date(),
  );
  if (!saved.ok) redirect(back(appId, "products", lang, `&edit=${id ?? "new"}&error=${encodeURIComponent(saved.error)}`));
  redirect(back(appId, "products", lang, `&edit=${saved.id}&saved=1`));
}

export async function deleteBoutiqueProductAction(appId: string, lang: string, form: FormData): Promise<void> {
  const ctx = await withBoutique(appId, "products");
  if (ctx) await deleteBoutiqueProduct(ctx, Number(form.get("id")));
  redirect(back(appId, "products", lang));
}

// Staff: its owner only, through the vendors' panel's own staff pages.

const asPanel = (ctx: BoutiquePanel): PanelContext => ({ ...ctx, timezone: "UTC", photosRequired: false });

export async function addBoutiqueStaffAction(appId: string, lang: string, form: FormData): Promise<void> {
  const ctx = await withBoutique(appId, "staff");
  if (!ctx) redirect(back(appId, "orders", lang));
  const count = (await ctx.store.listRestaurantStaff(ctx.app.id, ctx.vendor.id)).length;
  const made =
    count >= BOUTIQUE_LIMITS.staff
      ? { ok: false as const, error: `A boutique can have up to ${BOUTIQUE_LIMITS.staff} staff members.` }
      : await addStaff(asPanel(ctx), { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), role: String(form.get("role") ?? "") }, new Date());
  redirect(back(appId, "staff", lang, made.ok ? "" : `&error=${encodeURIComponent(made.error)}`));
}

export async function toggleBoutiqueStaffAction(appId: string, lang: string, form: FormData): Promise<void> {
  const ctx = await withBoutique(appId, "staff");
  if (ctx) await setStaffActive(asPanel(ctx), Number(form.get("id")), form.get("active") === "1", new Date());
  redirect(back(appId, "staff", lang));
}
