import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import type { App, PluginRelease } from "@/lib/data/types";
import { latestRelease, pluginUpdate, yallaLmsCode, yallaLmsUpdate } from "@/lib/license/service";
import type { Plan } from "@/lib/plans";
import { NOW, setupClient } from "./helpers";

/** 237 Yalla LMS's releases beside the Yallapp plugin's, and its update answer (GET /plugin/yalla-lms/info). */

function release(product: PluginRelease["product"], version: string, published = true): PluginRelease {
  return { id: `${product}-${version}`, product, version, changelog: `- ${version}`, requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: `plugin/${product}-${version}.zip`, size: 10, sha256: "x".repeat(64), published, createdAt: NOW };
}

async function site(plan: Plan) {
  const setup = await setupClient({ plan });
  const app: App = { ...newApp(setup.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
  await setup.store.createApp(app);
  for (const r of [release("yallapp", "0.9.0"), release("yalla_lms", "1.0.0"), release("yalla_lms", "1.1.0"), release("yalla_lms", "1.2.0", false)]) await setup.store.createRelease(r);
  const query = (version: string, code = yallaLmsCode(setup.licenseKey!)) => new URLSearchParams({ license_key: code, site_url: "https://academy.test/", version });
  return { ...setup, query };
}

const link = (r: PluginRelease) => `https://yallapp.test/api/v1/plugin/download?release=${r.id}`;

describe("237 releases per plugin", () => {
  it("keeps each plugin's newest published release apart", () => {
    const all = [release("yallapp", "0.9.0"), release("yalla_lms", "1.1.0"), release("yalla_lms", "1.2.0", false)];
    expect(latestRelease(all)?.id).toBe("yallapp-0.9.0");
    expect(latestRelease(all, "yalla_lms")?.id).toBe("yalla_lms-1.1.0");
  });

  it("lets one version exist once per plugin", async () => {
    const { store } = await site("business");
    expect(await store.getReleaseByVersion("1.0.0", "yalla_lms")).toMatchObject({ product: "yalla_lms" });
    expect(await store.getReleaseByVersion("1.0.0")).toBeNull();
    await expect(store.createRelease(release("yalla_lms", "1.1.0"))).rejects.toThrow();
    await store.createRelease(release("yallapp", "1.1.0"));
  });
});

describe("237 GET /plugin/yalla-lms/info", () => {
  it("offers the newest published Yalla LMS release to a site with Yalla LMS, with a download link", async () => {
    const { store, query } = await site("business");
    const answer = await yallaLmsUpdate(store, query("1.0.0-alpha.1"), NOW, link);
    expect(answer).toMatchObject({ status: 200, body: { version: "1.1.0", download_url: link(release("yalla_lms", "1.1.0")), requires_php: "7.4" } });
    expect(await yallaLmsUpdate(store, query("1.1.0"), NOW, link)).toEqual({ status: 204 });
  });

  it("answers nothing without Yalla LMS in the plan or an add-on, and 400 for a key that isn't a YLMS- code", async () => {
    const { store, query, licenseKey } = await site("growth");
    expect(await yallaLmsUpdate(store, query("1.0.0"), NOW, link)).toEqual({ status: 204 });
    expect(await yallaLmsUpdate(store, query("1.0.0", licenseKey!), NOW, link)).toMatchObject({ status: 400 });
  });

  it("never gives a Yalla LMS release to the Yallapp plugin's update check", async () => {
    const { store, licenseKey } = await site("business");
    const answer = await pluginUpdate(store, { licenseKey: licenseKey!, siteUrl: "academy.test", version: "0.1.0" }, NOW, link);
    // No activation on the site in this test: the Yallapp plugin's check answers nothing, and never a yalla_lms zip.
    expect(answer.status === 204 || (answer.status === 200 && !answer.body.download_url.includes("yalla_lms"))).toBe(true);
  });
});
