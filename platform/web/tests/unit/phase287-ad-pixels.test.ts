import { describe, expect, it } from "vitest";
import { consentOf, hasPixels, NO_PIXELS, parseAdPixels, pixelNames, pixelsOnPath, publicPixels } from "@/lib/ads/pixels";
import { settingsSummary } from "@/app/admin/settings/summary";
import type { PlatformSetting, PlatformSettingKey } from "@/lib/data/types";

const empty = { metaPixelId: "", googleTagId: "", googleSignUpLabel: "", tiktokPixelId: "" };

describe("287 the website's ad pixels", () => {
  it("takes each ID in its network's form, empty for off", () => {
    const parsed = parseAdPixels({ metaPixelId: " 123456789012345 ", googleTagId: "aw-987654321", googleSignUpLabel: "AW-987654321/AbC-d_12", tiktokPixelId: "c4abcdefghijklmnopqr" });
    expect(parsed).toEqual({ ok: true, value: { metaPixelId: "123456789012345", googleTagId: "AW-987654321", googleSignUpLabel: "AbC-d_12", tiktokPixelId: "C4ABCDEFGHIJKLMNOPQR" } });
    expect(parseAdPixels(empty)).toEqual({ ok: true, value: { metaPixelId: null, googleTagId: null, googleSignUpLabel: null, tiktokPixelId: null } });
  });

  it("refuses an ID that isn't one, and a label without a Google Ads tag", () => {
    const bad = parseAdPixels({ metaPixelId: "fb-123", googleTagId: "UA-1234-1", googleSignUpLabel: "", tiktokPixelId: "short" });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(Object.keys(bad.errors).sort()).toEqual(["googleTagId", "metaPixelId", "tiktokPixelId"]);
    const label = parseAdPixels({ ...empty, googleTagId: "G-ABC1234", googleSignUpLabel: "AbC-d_12" });
    expect(label.ok).toBe(false);
    if (!label.ok) expect(label.errors.googleSignUpLabel).toMatch(/Google Ads tag ID/);
  });

  it("sends the browser the IDs, with the sign-up conversion only for Google Ads", () => {
    expect(publicPixels(null)).toEqual(NO_PIXELS);
    expect(hasPixels(NO_PIXELS)).toBe(false);
    const ads = publicPixels({ metaPixelId: null, googleTagId: "AW-1", googleSignUpLabel: "lab-el", tiktokPixelId: null });
    expect(ads.googleSignUp).toBe("AW-1/lab-el");
    expect(hasPixels(ads)).toBe(true);
    expect(publicPixels({ metaPixelId: null, googleTagId: "G-1", googleSignUpLabel: "lab-el", tiktokPixelId: null }).googleSignUp).toBeNull();
    expect(pixelNames(publicPixels({ metaPixelId: "1234567890", googleTagId: "G-ABCD", googleSignUpLabel: null, tiktokPixelId: "C4ABCDEFGHIJKLMNOPQR" }))).toEqual(["Meta", "Google Analytics", "TikTok"]);
  });

  it("runs on Yallapp's public pages, never in the admin, a dashboard, the payment page or a client's page", () => {
    for (const path of ["/", "/pricing", "/ar/pricing", "/tr", "/sign-up", "/start", "/templates/a-template", "/black-friday", "/yallapp-community"]) expect(pixelsOnPath(path), path).toBe(true);
    for (const path of ["/admin", "/admin/settings/ads", "/dashboard/apps", "/designer/money", "/pay/abc", "/shop/app-1", "/give/tok", "/get/my-app", "/community/x", "/m/1", "/a/1", "/api/site-pixels", "/site-editor-canvas"]) expect(pixelsOnPath(path), path).toBe(false);
    // A prefix only, not a word that starts the same.
    expect(pixelsOnPath("/payments-explained")).toBe(true);
  });

  it("reads the visitor's choice from the cookies", () => {
    expect(consentOf("")).toBeNull();
    expect(consentOf("a=1; yallapp_consent=all; b=2")).toBe("all");
    expect(consentOf("yallapp_consent=necessary")).toBe("necessary");
    expect(consentOf("yallapp_consent=maybe")).toBeNull();
    expect(consentOf("xyallapp_consent=all")).toBeNull();
  });

  it("shows on the settings page what is set, and nothing set is fine", () => {
    const at = new Date();
    const none = settingsSummary(new Map());
    expect(none["/admin/settings/ads"]).toEqual({ now: "No pixel: the website loads none and shows no cookie banner.", attention: false });
    const setting: PlatformSetting<"adPixels"> = { key: "adPixels", value: { metaPixelId: "1234567890", googleTagId: "AW-123", googleSignUpLabel: null, tiktokPixelId: null }, updatedAt: at, updatedBy: "a@b.c" };
    const set = settingsSummary(new Map<PlatformSettingKey, PlatformSetting>([["adPixels", setting]]));
    expect(set["/admin/settings/ads"].now).toBe("Meta, Google Ads, behind the cookie banner.");
  });
});
