import { world } from "./owner-content-kit";
import { afterEach, describe, it, vi } from "vitest";
import { APP_TYPES, ENGINES } from "@/lib/app/kinds";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { buildOf, openAll, readyShop } from "./owner-content-your-kit";
import { NOW } from "./helpers";

vi.hoisted(() => {
  process.env.ENCRYPTION_KEY = "07".repeat(32);
  process.env.SIGNING_SECRET = "test-signing-secret-0123456789abcdef0123456789";
  process.env.APP_URL = "https://yallapp.test";
});
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false, set: () => undefined, delete: () => undefined }) }));

/** 326 Publishing and Your account open for every kind of app and every state of its plan, in the three languages. */

const ALL = ["app-needs", "app-builds", "app-versions", "store-listing", "store-screenshots", "store-checklist", "store-review", "store-accounts", "more-stores", "app-links", "download-page", "app-stability", "crash-reports", "account-details", "account-security", "your-plan", "plan-renewals", "your-invoices", "your-updates", "delete-app", "delete-account"];
/** What the stores' own consoles write in English, and what the owner wrote. */
const OWN = /^(?:Atlas|Lamps|Leyla Kaya|leyla@|help@|review@|https?:|com\.atlas|[A-Z0-9]{10}$|Push Kit|Issuer ID|Key ID|(?:Apple )?Team ID|69a6de7e|Firebase › |Seller Portal › |AppGallery Connect › |Google Play Console$|العربية|English|Türkçe|Français|WordPress$|Yalla )/;

afterEach(() => clearPlatformSettingsCache());

describe("326 Publishing and Your account for everyone", () => {
  for (const type of APP_TYPES) {
    it(`opens for ${type}`, async () => {
      const kind = ENGINES[type].ownContent.kind;
      const { phone } = await readyShop({ appType: type, connector: kind ? ({ kind } as never) : null, publishingMode: "managed" });
      await buildOf(phone);
      await openAll(phone, ALL, OWN);
    });
  }

  it("opens for a website's app, before its setup and after its plan ended", async () => {
    const { phone } = await readyShop({ backend: "wordpress", siteUrl: "https://atlas.test", connector: null, brandingDoneAt: null, listingDoneAt: null, publishingDoneAt: null, publishingMode: null, androidPackage: null, iosBundleId: null, appName: null, storeTitle: null, privacyUrl: null, supportEmail: null });
    await openAll(phone, ALL, OWN);
    const license = (await world.store.getLicenseForApp(phone.client.id, phone.app.id))!;
    await world.store.updateLicense(license.id, { expiresAt: new Date(NOW.getTime() - 86_400_000) }, NOW);
    await openAll(phone, ALL, OWN);
  });
});
