import { DEFAULT_CONTACT } from "../contact";
import { whatsappLines } from "../contact-lines";
import type { DataStore } from "../data/store";
import type { App, DemoPurgeCounts, ListingInquiry } from "../data/types";
import { platformSetting } from "../settings/platform";
import { listDemoApps } from "./apps";
import { getRealtyStore } from "../realty/store/get";
import { seedRealtyVisitor } from "./realty";
import { DEMO_RETENTION_HOURS, DEMO_SIGN_IN, DEMO_USER_NAME, BEAUTY_DEMO, CLOTHES_DEMO, KIDS_DEMO, TOYS_DEMO, MOBILES_DEMO, COMPUTERS_DEMO, ELECTRONICS_DEMO, demoIdOf, FLOWER_SHOP_DEMO, REALTY_DEMO, SHOWROOM_DEMO } from "./constants";
import { refreshClothesSale } from "./clothes-entries";
// 209 Cosmetics
import { refreshBeautySale } from "./beauty-entries";
// 209 Kids' clothes
import { refreshKidsSale } from "./kids-entries";
// 209 Toys
import { refreshToysSale } from "./toys-entries";
import { refreshKitSale } from "./shop-kit";
import { kitOf } from "./shop-kits";
import { refreshMobilesSale } from "./mobiles-entries";
import { refreshComputersSale } from "./computers-entries";
import { refreshElectronicsSale } from "./electronics-entries";
import { refreshFlowerSale } from "./entries";
import { refreshMarketplaceDemo, savedZadPictures } from "./marketplace";
import { refreshSchoolDay } from "./school";
import { cleanDemoTeacher } from "./teachers";
import { refreshTravelDemo } from "./travel";
import { seedShowroomVisitor } from "./showroom";

/**
 * Keeping the demo apps tidy (roadmap 16). Visitors share one account in
 * each demo app, so what they add (orders, bookings, messages, favorites,
 * enrolments, progress; 110.5 a teacher's courses, follows and teacher
 * reviews, what they wrote as the school's teacher; 115.15 the multi-vendor
 * demo's orders; 278 the car showroom's rentals, test drives, cars offered
 * and questions) is deleted a day later
 * by the daily job, and their phones are signed out after a day without use.
 * 294 The support number they show stays Yallapp's own as it is now.
 */

export interface DemoCleanupReport {
  /** Demo apps cleaned. */
  apps: number;
  /** Rows deleted across them. */
  deleted: number;
}

const total = (counts: DemoPurgeCounts) => Object.values(counts).reduce((sum, n) => sum + n, 0);

/**
 * 294 A demo app gives Yallapp's own international WhatsApp number as its
 * support number, and Majd Motors as its showroom's, saved when the team
 * last refreshed the demos (setup.ts). Once Admin › Settings › Contact
 * details has another number, the demos follow it within a day.
 */
async function followContactNumber(store: DataStore, app: App, number: string, now: Date): Promise<App> {
  if (demoIdOf(app) === SHOWROOM_DEMO) {
    const showroom = await store.getShowroomSettings(app.id);
    if (showroom && showroom.whatsapp !== number) await store.saveShowroomSettings(app.id, { ...showroom, whatsapp: number }, now);
  }
  if (!app.hostedSettings || app.hostedSettings.supportWhatsapp === number) return app;
  const hostedSettings = { ...app.hostedSettings, supportWhatsapp: number };
  await store.updateApp(app.id, { hostedSettings }, now);
  return { ...app, hostedSettings };
}

/** The daily job's part: only the demo account's demo apps, never another app. */
export async function cleanDemoActivity(store: DataStore, now: Date): Promise<DemoCleanupReport> {
  const before = new Date(now.getTime() - DEMO_RETENTION_HOURS * 3_600_000);
  const report: DemoCleanupReport = { apps: 0, deleted: 0 };
  const apps = (await listDemoApps(store, { fresh: true })).filter((app) => app.demo === true);
  // Every demo app's in one go: a query per kind of row, not one per kind and app.
  report.deleted += total(await store.purgeDemoActivity(apps.map((app) => app.id), before));
  const number = whatsappLines((await platformSetting(store, "contact"))?.value ?? DEFAULT_CONTACT).international.display;
  for (const demo of apps) {
    const app = await followContactNumber(store, demo, number, now);
    // 110.5 What the visitor made as the school's teacher and as the academy's demo teacher; the school day dated from today.
    const id = demoIdOf(app);
    if (id === "school") report.deleted += await refreshSchoolDay(store, app, now);
    if (id === "instructors") report.deleted += await cleanDemoTeacher(store, app, now);
    // 115.15 Zad: visitors' orders after a day; the seeded orders, complaints and refunds from today.
    if (id === "marketplace") report.deleted += await refreshMarketplaceDemo(store, app, now, { picture: savedZadPictures(store, { clientId: app.clientId }) });
    // 131 Leqaa: its flash sale from today, hours left on its countdown.
    if (id === FLOWER_SHOP_DEMO) await refreshFlowerSale(store, app, now);
    // 208 Lujain: its deal of the day from today.
    if (id === CLOTHES_DEMO) await refreshClothesSale(store, app, now);
    // 209 Velours: its flash deals from today.
    if (id === BEAUTY_DEMO) await refreshBeautySale(store, app, now);
    // 209 Kids' clothes: Toota's weekend deals from today.
    if (id === KIDS_DEMO) await refreshKidsSale(store, app, now);
    // 209 Toys
    // 209 Toot: its toy of the day from today.
    if (id === TOYS_DEMO) await refreshToysSale(store, app, now);
    // 210 The kits' shops (decor, crochet, furniture): their flash sale from today.
    if (kitOf(id)) await refreshKitSale(store, app, now, kitOf(id)!);
    // 211 Nova: its deal of the day from today.
    if (id === MOBILES_DEMO) await refreshMobilesSale(store, app, now);
    // 211 Nawah: its hour deals from today.
    if (id === COMPUTERS_DEMO) await refreshComputersSale(store, app, now);
    // 211 Madar: its deal of the day from today.
    if (id === ELECTRONICS_DEMO) await refreshElectronicsSale(store, app, now);
    // 126 Safra: the flights twelve weeks ahead, and the demo number's trip from today.
    if (id === "travel") report.deleted += await refreshTravelDemo(store, app, await store.getHostedUserByPhone(app.id, DEMO_SIGN_IN.e164), now);
    // 278 Majd Motors: visitors' rentals, test drives, offered cars and questions after a day (the store's purge); the demo number's own from today.
    if (id === SHOWROOM_DEMO) {
      const visitor = await store.getHostedUserByPhone(app.id, DEMO_SIGN_IN.e164);
      if (visitor) await seedShowroomVisitor(store, app, visitor, now);
    }
    // 310.7 Nasma: visitors' questions and visits after a day; the demo number's homes, visit and contracts from today.
    if (id === REALTY_DEMO) {
      const visitor = await store.getHostedUserByPhone(app.id, DEMO_SIGN_IN.e164);
      if (visitor) report.deleted += await seedRealtyVisitor(await getRealtyStore(), app, visitor, now);
    }
    // The shared account goes back to its name, should anything have changed it.
    const user = await store.getHostedUserByPhone(app.id, DEMO_SIGN_IN.e164);
    if (user && (user.name !== DEMO_USER_NAME || user.email !== null || user.city !== null)) {
      await store.updateHostedUser(app.id, user.id, { name: DEMO_USER_NAME, email: null, city: null }, now);
    }
    report.apps++;
  }
  return report;
}

export const DEMO_OFFICE_REPLY =
  "Thanks for your message! This is a demo office, so nobody reads it. In your own app, your team answers from the Yallapp dashboard and the reply arrives here and as a notification.";

/** A demo real estate office answers each conversation once, at once, so visitors see how a reply looks. */
export async function demoOfficeReply(store: DataStore, app: Pick<App, "id" | "demo">, inquiry: Pick<ListingInquiry, "id">, now: Date): Promise<void> {
  if (!app.demo) return;
  const messages = await store.listListingInquiryMessages(app.id, inquiry.id);
  if (messages.some((m) => m.from === "office")) return;
  const last = messages.reduce((latest, m) => Math.max(latest, m.createdAt.getTime()), now.getTime());
  await store.addListingInquiryMessage({ appId: app.id, inquiryId: inquiry.id, from: "office", text: DEMO_OFFICE_REPLY, createdAt: new Date(last + 1000) });
}
