import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { yallaLmsCode, yallaLmsTemplatePhotosAccess } from "@/lib/license/service";
import { TEMPLATE_PHOTOS, TEMPLATE_PHOTOS_PATH, templatePhotosEntry, templatePhotosSlug, templatePhotosUrl } from "@/lib/license/template-photos";
import type { Plan } from "@/lib/plans";
import { NOW, setupClient } from "./helpers";

/** GET /plugin/yalla-lms/template-photos/{slug}.zip: Yalla LMS's starter-template photos, for licensed sites only. */

async function site(plan: Plan) {
  const setup = await setupClient({ plan });
  const app: App = { ...newApp(setup.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
  await setup.store.createApp(app);
  const query = (code = yallaLmsCode(setup.licenseKey!), siteUrl = "https://academy.test/") => new URLSearchParams({ license_key: code, site_url: siteUrl, version: "1.3.0" });
  return { ...setup, query };
}

describe("template photos: the zips", () => {
  it("reads only plain slugs from the request path", () => {
    expect(templatePhotosSlug("business.zip")).toBe("business");
    expect(templatePhotosSlug("multi-word-1.zip")).toBe("multi-word-1");
    for (const bad of ["business", "Business.zip", "../x.zip", "a b.zip", ".zip", "x.zip.zip"]) expect(templatePhotosSlug(bad)).toBeNull();
  });

  it("has every zip the manifest lists in public/, named by its sha256, the one the plugin checks", async () => {
    expect(TEMPLATE_PHOTOS.map((e) => e.slug).sort()).toEqual(["business", "code", "exams", "fluent", "languages", "photo", "yalla-academy"]);
    const shipped = await readFile(path.join(process.cwd(), "../../lms-plugin/includes/demo/templates/photos-manifest.php"), "utf8");
    for (const entry of TEMPLATE_PHOTOS) {
      const data = await readFile(path.join(process.cwd(), "public", TEMPLATE_PHOTOS_PATH, `${entry.sha256}.zip`));
      expect(createHash("sha256").update(data).digest("hex")).toBe(entry.sha256);
      expect(data.length).toBe(entry.size);
      expect(shipped).toContain(entry.sha256);
    }
  });

  it("knows no unknown slug, and points a known one at its static file", () => {
    expect(templatePhotosEntry("nope")).toBeNull();
    const entry = templatePhotosEntry("business")!;
    expect(templatePhotosUrl(entry, "https://yallapp.com.tr/")).toBe(`https://yallapp.com.tr/yalla-lms-files/template-photos/${entry.sha256}.zip`);
  });
});

describe("template photos: who may download", () => {
  it("lets a site with an active Yalla LMS licence in", async () => {
    const { store, query } = await site("business");
    expect(await yallaLmsTemplatePhotosAccess(store, query(), NOW)).toEqual({ status: 200, body: null });
  });

  it("refuses a plan without Yalla LMS (403) and a missing or wrong code (400)", async () => {
    const { store, query, licenseKey } = await site("growth");
    expect(await yallaLmsTemplatePhotosAccess(store, query(), NOW)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    expect(await yallaLmsTemplatePhotosAccess(store, query(licenseKey!), NOW)).toMatchObject({ status: 400 });
    expect(await yallaLmsTemplatePhotosAccess(store, new URLSearchParams({ version: "1.3.0" }), NOW)).toMatchObject({ status: 400 });
  });
});
