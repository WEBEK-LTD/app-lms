"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agencyRunBy } from "@/lib/agencies/access";
import { readAgencyBrand } from "@/lib/agencies/brand";
import { LOGO_MAX_BYTES } from "@/lib/assets";
import { getCurrentUser } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import { formValues, type FormState } from "@/lib/forms";
import { imageType } from "@/lib/images";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { recordTeamActivity } from "@/lib/team/activity";

/**
 * 92.8 The agency's brand, the one its clients see when white label is on:
 * its name, logo (PNG or JPEG), colour and how they reach it. It can be set
 * before white label is on, ready for when it is.
 */
export async function saveAgencyBrandAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run) redirect("/dashboard");
  const values = formValues(formData);
  if (run.agency.status !== "active") return { message: "paused", values };
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.agencySettings, run.agency.clientId, now)).allowed) return { message: "busy", values };

  // The logo: a new picture, the saved one, or none.
  let logoAssetId = formData.get("removeLogo") === "on" ? null : (run.agency.brand?.logoAssetId ?? null);
  const file = formData.get("logo");
  let upload: { data: Buffer; contentType: string; extension: string } | null = null;
  if (file && typeof file !== "string" && file.size > 0) {
    if (file.size > LOGO_MAX_BYTES) return { errors: { logo: "logoSize" }, values };
    const data = Buffer.from(await file.arrayBuffer());
    const type = imageType(data);
    if (!type) return { errors: { logo: "logo" }, values };
    upload = { data, ...type };
  }
  const read = readAgencyBrand((name) => String(formData.get(name) ?? "").slice(0, 200), logoAssetId);
  if (!read.ok) return { errors: read.errors, values };
  if (upload) {
    // In the agency's own account, like its other pictures.
    const id = newId();
    const blobKey = `assets/${run.agency.clientId}/${id}.${upload.extension}`;
    await getBlobStore().put(blobKey, upload.data, upload.contentType);
    await store.createAsset({ id, clientId: run.agency.clientId, kind: "agency_logo", blobKey, contentType: upload.contentType, size: upload.data.length, createdAt: now });
    logoAssetId = id;
  }
  const brand = { ...read.brand, logoAssetId };
  await store.updateAgency(run.agency.id, { brand }, now);
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.brand_saved", target: { type: "agency", id: run.agency.id }, summary: `Saved the brand ${brand.name}` }, now);
  revalidatePath("/agency", "layout");
  revalidatePath("/dashboard", "layout");
  return { ok: true, values: { ...values, saved: String(now.getTime()) } };
}
