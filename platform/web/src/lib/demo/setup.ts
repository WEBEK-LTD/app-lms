import { activateClient } from "../admin/clients";
import { syncClassSessions } from "../bookings/classes";
import { ENGINES } from "../app/kinds";
import { newApp } from "../app/setup";
import type { AppPatch, DataStore } from "../data/store";
import type { App, AssetKind, BookingSetup, Client, ContactSetting, CourseSetup, HostedSettings, RidesSettings } from "../data/types";
import { deliverySettingsOf } from "../delivery/settings";
import { DEFAULT_RIDES_SETTINGS, EMPTY_DRIVER } from "../rides/settings";
import { DEFAULT_TAXI_SETTINGS } from "../taxi/settings";
import { effectivePlans } from "../entitlements";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "../pages/defaults";
import { designLayout, publishLayout } from "../pages/layout";
import { appUrl } from "../env";
import { itemSourcesFor } from "../pages/sources";
import { demoStudioPage, TEMPLATES } from "../studio/sections";
import { startLayout } from "../studio/start";
import { demoPageTabs, demoScreenPages, demoTabPages } from "../studio/demo-pages";
import { DEMO_HOME_TEMPLATES, withDemoFacts } from "../studio/demo-templates";
// 130 A demo is its Signature look A: its colours and font too.
import { mainTemplateOf, signatureDesign } from "../studio/demo-designs";
import { withLook } from "../fonts/look";
import { demoDesign, demoStudioContext } from "./look";
import { DEMO_TAB_BARS, demoStudioScreens } from "./screens";
import type { LayoutBlock, LayoutContent } from "../pages/types";
import { clearPlatformSettingsCache, platformSetting } from "../settings/platform";
import { ALL_DEMO_TYPES, BUILDING_DEMO_TYPES, BEAUTY_DEMO, CLOTHES_DEMO, KIDS_DEMO, TOYS_DEMO, MOBILES_DEMO, COMPUTERS_DEMO, ELECTRONICS_DEMO, DEMO_ACCOUNT, DEMO_LICENSE_UNTIL, DEMO_SIGN_IN, DEMO_USER_NAME, demoIdOf, demoKind, FLOWER_SHOP_DEMO, isStoreTemplateDemo, isStudioDemo, PREMIUM_ACADEMY_DEMO, PREMIUM_ACADEMY_TEMPLATE, REALTY_DEMO, SHOWROOM_DEMO, SHOWROOM_DEMO_TEMPLATE, type DemoId } from "./constants";
import { CLOTHES_COMMERCE, CLOTHES_CURRENCY, CLOTHES_FREE_SHIPPING_OVER_CENTS, CLOTHES_SHIPPING_CENTS } from "./clothes";
// 209 Kids' clothes
import { KIDS_COMMERCE, KIDS_CURRENCY, KIDS_FREE_SHIPPING_OVER_CENTS, KIDS_SHIPPING_CENTS } from "./kids";
// 209 Toys
import { TOYS_COMMERCE, TOYS_CURRENCY, TOYS_FREE_SHIPPING_OVER_CENTS, TOYS_SHIPPING_CENTS } from "./toys";
import { demoToysCommerce, demoToysProducts } from "./toys-entries";
import { COMPUTERS_COMMERCE, COMPUTERS_CURRENCY, COMPUTERS_FREE_SHIPPING_OVER_CENTS, COMPUTERS_SHIPPING_CENTS } from "./computers";
import { ELECTRONICS_COMMERCE, ELECTRONICS_CURRENCY, ELECTRONICS_FREE_SHIPPING_OVER_CENTS, ELECTRONICS_SHIPPING_CENTS } from "./electronics";
import { demoElectronicsCommerce, demoElectronicsProducts } from "./electronics-entries";
import { FLOWER_COMMERCE, FLOWER_CURRENCY, FLOWER_FREE_SHIPPING_OVER_CENTS, FLOWER_SHIPPING_CENTS } from "./flowers";
import {
  BOOKING_RULES,
  CLINIC_INTAKE,
  CLINIC_RULES,
  COURSE_CURRENCY,
  DEMO_BRANDS,
  EVENT_SETTINGS,
  DONATION_CURRENCY,
  DELIVERY_DEMO_SETTINGS,
  FOOD_CUISINES,
  FOOD_DEMO_SETTINGS,
  RIDES_DEMO_DRIVERS,
  TAXI_DEMO_DRIVERS,
  FITNESS_PLANS,
  FITNESS_RULES,
  LISTING_SETTINGS,
  RESTAURANT_FULFILMENT,
  STORE_CURRENCY,
  STORE_FREE_SHIPPING_OVER_CENTS,
  STORE_SHIPPING_CENTS,
} from "./content";
import { demoClothesCommerce, demoClothesProducts } from "./clothes-entries";
// 209 Cosmetics
import { BEAUTY_COMMERCE, BEAUTY_CURRENCY, BEAUTY_FREE_SHIPPING_OVER_CENTS, BEAUTY_SHIPPING_CENTS } from "./beauty";
import { demoBeautyCommerce, demoBeautyProducts } from "./beauty-entries";
// 209 Kids' clothes
import { demoKidsCommerce, demoKidsProducts } from "./kids-entries";
import { demoKitCommerce, demoKitProducts, kitCatalogSettings } from "./shop-kit";
import { kitOf } from "./shop-kits";
import { demoMobilesCommerce, demoMobilesProducts } from "./mobiles-entries";
import { MOBILES_COMMERCE, MOBILES_CURRENCY, MOBILES_FREE_SHIPPING_OVER_CENTS, MOBILES_SHIPPING_CENTS } from "./mobiles";
import { demoComputersCommerce, demoComputersProducts } from "./computers-entries";
import { demoArticles, demoBookingEntries, demoCampaigns, demoCourseEntries, demoDeliveryServices, demoEvents, demoFlowerCommerce, demoFlowerProducts, demoListings, demoProducts, demoRestaurants, demoVehicleTypes, type EntryDeps } from "./entries";
import { savePicture, type DemoPicture, type PictureSize } from "./picture-assets";
import { refreshMarketplaceDemo, savingZadPictures } from "./marketplace";
import { refreshSchoolDay, syncSchoolStructure } from "./school";
import { ACADEMY_TEACHERS, syncAcademyTeachers, TEACHERS_CURRENCY } from "./teachers";
import { staffAppKindOf } from "../school/staff-app";
import { seedDemoTrip, syncTravelDemo } from "./travel";
// 278 Majd Motors, the car showroom's demo.
import { REALTY_DEMO_CURRENCY, seedRealtyVisitor, syncRealtyDemo } from "./realty";
import { getRealtyStore } from "../realty/store/get";
import { REALTY_TEMPLATE_ID } from "../studio/realty-template";
import { seedShowroomVisitor, SHOWROOM_DEMO_CURRENCY, syncShowroomDemo } from "./showroom";

/**
 * Creates or refreshes the demo apps (roadmap 16, the admin's Demo apps
 * page): the "Yallapp demos" account, one app per type on the hosted API
 * with its branding, store listing, pages and content, a Business license
 * that doesn't end, and the shared demo sign-in account. Running it again
 * updates everything in place: nothing is duplicated, pictures already
 * saved are reused.
 */

export interface DemoSetupDeps {
  store: DataStore;
  encryptionKey: Buffer;
  /** Saves an uploaded file (Netlify Blobs, or a folder locally). */
  putBlob: (key: string, data: Buffer, contentType: string) => Promise<void>;
  assetUrl: (assetId: string) => string;
  /** yallapp.com.tr: privacy and terms pages of the demo apps. */
  platformUrl: string;
  /** Yallapp's contact details: the demo apps' support email and WhatsApp. */
  contact: ContactSetting;
  /** Who did it, for the setting and the published pages. */
  actorEmail: string;
  now: Date;
}

export class DemoSetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DemoSetupError";
  }
}

export interface DemoSetupResult {
  clientId: string;
  accountCreated: boolean;
  apps: { type: DemoId; appId: string; created: boolean }[];
}

/** The demo's pictures, saved once per account (lib/demo/picture-assets.ts). */
async function picture(deps: DemoSetupDeps, clientId: string, name: DemoPicture, size: PictureSize, kind: AssetKind): Promise<string> {
  return savePicture(deps, { clientId }, name, size, kind);
}

/** The demo account: the one the setting names, or a new one. Never someone else's. */
async function demoAccount(deps: DemoSetupDeps): Promise<{ client: Client; created: boolean }> {
  const { store, now } = deps;
  const setting = await platformSetting(store, "demo", { fresh: true });
  const saved = setting ? await store.getClientById(setting.value.clientId) : null;
  if (saved) return { client: saved, created: false };
  if (await store.getUserByEmail(DEMO_ACCOUNT.email)) {
    throw new DemoSetupError(`${DEMO_ACCOUNT.email} already belongs to another account, so the demo account can't be made with it.`);
  }
  const user = await store.createUser({ email: DEMO_ACCOUNT.email, name: DEMO_ACCOUNT.name, passwordHash: null, now });
  const client = await store.createClient({ userId: user.id, whatsapp: deps.contact.whatsapp.replace(/[^\d+]/g, ""), siteUrl: "", now });
  await store.setPlatformSetting("demo", { clientId: client.id }, deps.actorEmail, now);
  clearPlatformSettingsCache();
  return { client, created: true };
}

/**
 * Studio's demos (delivery, food, rides) make the demo account the
 * company's test courier, restaurant staff and driver too, as the store
 * review account is: its parcels, orders and rides reach only itself.
 */
function hostedSettingsFor(deps: DemoSetupDeps, id: DemoId): HostedSettings {
  const studio = isStudioDemo(id);
  return {
    signupFields: [],
    signupAllowed: true,
    defaultCountryCode: DEMO_SIGN_IN.countryCode,
    // 160.8 The demo number's code, whatever the demo shop's country.
    countryCodeChosen: true,
    deviceLimit: 0,
    supportWhatsapp: deps.contact.whatsapp,
    termsUrl: `${deps.platformUrl}/terms`,
    reviewPhone: studio ? DEMO_SIGN_IN.e164 : null,
    reviewCode: studio ? DEMO_SIGN_IN.code : null,
    // 118.3 Studio's demos: their own sign-in screen and account menu.
    ...(studio ? { studioScreens: demoStudioScreens(id, deps.platformUrl) } : {}),
  };
}

/** Sets up one demo app; returns it as saved. */
async function setupApp(deps: DemoSetupDeps, client: Client, id: DemoId): Promise<{ app: App; created: boolean }> {
  const { store, now } = deps;
  // 21 A demo is an engine, with the vertical of its kind (a clinic runs on the bookings engine).
  const { engine: type, vertical } = demoKind(id);
  const existing = (await store.listAppsByClient(client.id)).find((a) => a.demo === true && demoIdOf(a) === id);
  let app = existing;
  if (!app) {
    // 139 Yallapp's own demos keep the screenshots our team gives them: none made from them.
    app = { ...newApp(client.id, null, now, type, vertical), demo: true, autoScreenshots: null };
    await store.createApp(app);
  }
  const brand = DEMO_BRANDS[id];
  // Every demo app's content is managed in the dashboard: its engine's own content (lib/app/kinds.ts).
  const content = ENGINES[type].ownContent.kind;
  const iconAssetId = await picture(deps, client.id, brand.icon, "icon", "icon");
  const patch: AppPatch = {
    demo: true,
    vertical,
    backend: "hosted",
    siteUrl: null,
    connector: { kind: content },
    hostedSettings: hostedSettingsFor(deps, id),
    // Studio's own project types are Studio projects.
    ...(isStudioDemo(id) ? { section: "studio" as const } : {}),
    // 123 The premium academy keeps the template it started from, which tells it apart from the academy's own demo.
    ...(id === PREMIUM_ACADEMY_DEMO ? { design: PREMIUM_ACADEMY_TEMPLATE } : {}),
    // 278 Majd Motors keeps the template it is, Majd (the car showroom's lead template), as a project started from it does.
    ...(id === SHOWROOM_DEMO ? { design: SHOWROOM_DEMO_TEMPLATE } : {}),
    // 310.7 Nasma keeps its template too.
    ...(id === REALTY_DEMO ? { design: REALTY_TEMPLATE_ID } : {}),
    // 131.20 Leqaa keeps its look A, which tells it apart from the store's own demo; 208 so does each shop type's demo (223 its main look: C where it has one).
    ...(isStoreTemplateDemo(id) ? { design: mainTemplateOf(id) } : {}),
    appName: brand.appName,
    shortName: brand.shortName,
    iconAssetId,
    // 223 A main look of its own colour (a shop type's C) starts the demo in it.
    primaryColor: (isStudioDemo(id) ? signatureDesign(id)?.project.primary : undefined) ?? brand.primaryColor,
    splashColor: brand.splashColor,
    template: brand.template,
    font: brand.font,
    androidPackage: brand.androidPackage,
    iosBundleId: brand.androidPackage,
    storeTitle: brand.storeTitle,
    shortDescription: brand.shortDescription,
    fullDescription: brand.fullDescription,
    supportEmail: deps.contact.email,
    privacyUrl: `${deps.platformUrl}/privacy`,
    appTypeDoneAt: app.appTypeDoneAt ?? now,
    websiteDoneAt: app.websiteDoneAt ?? now,
    brandingDoneAt: app.brandingDoneAt ?? now,
    listingDoneAt: app.listingDoneAt ?? now,
    publishingDoneAt: app.publishingDoneAt ?? now,
    // Our own apps: the team publishes them, when it wants to.
    publishingMode: "managed",
    // 116 Nakhla School's and Rawaq Academy's teachers and staff work in their staff app (Admin › Demo apps builds it).
    ...(staffAppKindOf({ appType: type, vertical }) ? { staffApp: "bundle" as const } : {}),
  };
  if (content === "courses" && id === "instructors") {
    // 110.5 Rawaq Academy: seven teachers' courses, and the demo teacher's Teacher tab.
    patch.catalogSettings = { currency: TEACHERS_CURRENCY, shippingCents: 0, freeShippingOverCents: null, payment: null };
    patch.courseSetup = await academySetupFor(deps, client.id, app);
  } else if (content === "courses") {
    patch.catalogSettings = { currency: COURSE_CURRENCY, shippingCents: 0, freeShippingOverCents: null, payment: null };
    patch.courseSetup = await courseSetupFor(deps, client.id, app.courseSetup, id === PREMIUM_ACADEMY_DEMO);
  } else if (content === "travel") {
    // 126 Safra's bookings paid now, on the demo payment page.
    patch.catalogSettings = { currency: "USD", shippingCents: 0, freeShippingOverCents: null, payment: null };
  } else if (content === "showroom") {
    // 278 Majd Motors' rentals in riyals, paid on the demo payment page.
    patch.catalogSettings = { currency: SHOWROOM_DEMO_CURRENCY, shippingCents: 0, freeShippingOverCents: null, payment: null };
  } else if (content === "realty") {
    patch.catalogSettings = { currency: REALTY_DEMO_CURRENCY, shippingCents: 0, freeShippingOverCents: null, payment: null };
  } else if (content === "school") {
    // 110.5 Nakhla School's fees, paid on the demo payment page.
    patch.catalogSettings = { currency: "EGP", shippingCents: 0, freeShippingOverCents: null, payment: null };
  } else if (content === "catalog" && id === "restaurant") {
    // 26 The café: pickup and delivery, its hours and delivery areas.
    patch.catalogSettings = {
      currency: STORE_CURRENCY,
      shippingCents: 0,
      freeShippingOverCents: null,
      payment: null,
      fulfilment: { ...RESTAURANT_FULFILMENT, hours: RESTAURANT_FULFILMENT.hours.map((d) => d.map((r) => ({ ...r }))), deliveryAreas: [...RESTAURANT_FULFILMENT.deliveryAreas] },
    };
  } else if (content === "catalog" && id === FLOWER_SHOP_DEMO) {
    // 131.20 Leqaa in Cairo: Egyptian pounds, free from a bigger order; 131 the gift checkout, its days and slots, Greater Cairo by the distance.
    patch.catalogSettings = {
      currency: FLOWER_CURRENCY,
      shippingCents: FLOWER_SHIPPING_CENTS,
      freeShippingOverCents: FLOWER_FREE_SHIPPING_OVER_CENTS,
      payment: null,
      ...structuredClone(FLOWER_COMMERCE),
      // 162 Build your bouquet kept through a refresh (its products' IDs stay); entries.ts writes it when they change.
      ...(app.catalogSettings?.bouquet ? { bouquet: app.catalogSettings.bouquet } : {}),
    };
  } else if (content === "catalog" && id === CLOTHES_DEMO) {
    // 208 Lujain in Riyadh: Saudi riyals, free from a bigger order, exchanges within 14 days, its size chart and "Complete the look".
    patch.catalogSettings = { currency: CLOTHES_CURRENCY, shippingCents: CLOTHES_SHIPPING_CENTS, freeShippingOverCents: CLOTHES_FREE_SHIPPING_OVER_CENTS, payment: null, ...structuredClone(CLOTHES_COMMERCE) };
  } else if (content === "catalog" && id === BEAUTY_DEMO) {
    // 209 Velours in Dubai: dirhams, free delivery from 150 AED, unopened products back within 14 days.
    patch.catalogSettings = { currency: BEAUTY_CURRENCY, shippingCents: BEAUTY_SHIPPING_CENTS, freeShippingOverCents: BEAUTY_FREE_SHIPPING_OVER_CENTS, payment: null, ...structuredClone(BEAUTY_COMMERCE) };
  } else if (content === "catalog" && id === KIDS_DEMO) {
    // 209 Kids' clothes: Toota in Cairo, Egyptian pounds, free from a bigger order, exchanges within 30 days, its size chart by age, Complete the look and the card's message.
    patch.catalogSettings = { currency: KIDS_CURRENCY, shippingCents: KIDS_SHIPPING_CENTS, freeShippingOverCents: KIDS_FREE_SHIPPING_OVER_CENTS, payment: null, ...structuredClone(KIDS_COMMERCE) };
  } else if (content === "catalog" && id === TOYS_DEMO) {
    // 209 Toys
    // 209 Toot in Dubai: UAE dirhams, free from 200 AED, returns within 30 days, the birthday card's message at checkout.
    patch.catalogSettings = { currency: TOYS_CURRENCY, shippingCents: TOYS_SHIPPING_CENTS, freeShippingOverCents: TOYS_FREE_SHIPPING_OVER_CENTS, payment: null, ...structuredClone(TOYS_COMMERCE) };
  } else if (content === "catalog" && kitOf(id)) {
    // 210 A kit's shop (decor, crochet, furniture): its currency, shipping, delivery days and slots, card message and returns.
    patch.catalogSettings = kitCatalogSettings(kitOf(id)!);
  } else if (content === "catalog" && id === MOBILES_DEMO) {
    // 211 Nova in Cairo: Egyptian pounds, free from a bigger order, returns within 14 days (its trade-in and accessories once its categories are made).
    patch.catalogSettings = { currency: MOBILES_CURRENCY, shippingCents: MOBILES_SHIPPING_CENTS, freeShippingOverCents: MOBILES_FREE_SHIPPING_OVER_CENTS, payment: null, ...structuredClone(MOBILES_COMMERCE) };
  } else if (content === "catalog" && id === COMPUTERS_DEMO) {
    // 211 Nawah in Jeddah: Saudi riyals, free from a bigger order, returns within 14 days (its tech parts follow its categories, computers-entries.ts).
    patch.catalogSettings = { currency: COMPUTERS_CURRENCY, shippingCents: COMPUTERS_SHIPPING_CENTS, freeShippingOverCents: COMPUTERS_FREE_SHIPPING_OVER_CENTS, payment: null, ...structuredClone(COMPUTERS_COMMERCE) };
  } else if (content === "catalog" && id === ELECTRONICS_DEMO) {
    // 211 Madar in Riyadh: Saudi riyals, free from a bigger order, exchanges within 14 days; its accessories and trade-in kept through a refresh (electronics-entries.ts writes them).
    patch.catalogSettings = {
      currency: ELECTRONICS_CURRENCY,
      shippingCents: ELECTRONICS_SHIPPING_CENTS,
      freeShippingOverCents: ELECTRONICS_FREE_SHIPPING_OVER_CENTS,
      payment: null,
      ...structuredClone(ELECTRONICS_COMMERCE),
      ...(app.catalogSettings?.tech ? { tech: app.catalogSettings.tech } : {}),
    };
  } else if (content === "catalog") {
    patch.catalogSettings = { currency: STORE_CURRENCY, shippingCents: STORE_SHIPPING_CENTS, freeShippingOverCents: STORE_FREE_SHIPPING_OVER_CENTS, payment: null };
  } else if (content === "bookings" && id === "fitness") {
    // 27 A gym: classes on a weekly timetable and memberships paid on the (demo) payment page.
    patch.bookingSetup = await fitnessSetupFor(deps, client.id);
    patch.catalogSettings = { currency: FITNESS_RULES.currency, shippingCents: 0, freeShippingOverCents: null, payment: null };
  } else if (content === "bookings") {
    patch.bookingSetup = await bookingSetupFor(deps, client.id, id === "clinic");
  } else if (content === "events") {
    // 28 Paid tickets go through the demo payment page, which charges nothing.
    patch.catalogSettings = { currency: EVENT_SETTINGS.currency, shippingCents: 0, freeShippingOverCents: null, payment: null };
  } else if (content === "campaigns") {
    // 29 No payment account: the demo's donation page charges nothing.
    patch.catalogSettings = { currency: DONATION_CURRENCY, shippingCents: 0, freeShippingOverCents: null, payment: null };
  }
  await store.updateApp(app.id, patch, now);
  const saved = (await store.getAppById(app.id))!;

  // A Business license that doesn't end.
  const license = await store.getLicenseForApp(client.id, saved.id);
  if (!license || license.plan !== "business" || license.expiresAt.getTime() !== DEMO_LICENSE_UNTIL.getTime() || license.nextPlan) {
    await activateClient(store, { clientId: client.id, appId: saved.id, plan: "business", activeUntil: DEMO_LICENSE_UNTIL, paymentNote: "" }, deps.encryptionKey, now);
  }

  // 131.20 Leqaa's bouquets and add-ons.
  if (content === "catalog" && id === FLOWER_SHOP_DEMO) {
    await demoFlowerProducts(entryDeps(deps, client.id), saved);
    // 131 Its flash sale, its code shown in the app, its card messages.
    await demoFlowerCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && id === CLOTHES_DEMO) {
    // 208 Lujain's clothes, their sizes and colours with the stock of each, its categories and their sub-categories, its flash sale and code.
    await demoClothesProducts(entryDeps(deps, client.id), saved);
    await demoClothesCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && id === BEAUTY_DEMO) {
    // 209 Velours's products, their shades and details, its categories (skin types and brands too), its flash deals and code.
    await demoBeautyProducts(entryDeps(deps, client.id), saved);
    await demoBeautyCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && id === KIDS_DEMO) {
    // 209 Kids' clothes: Toota's pieces in sizes by age, its categories, its gift add-ons, its weekend deals and code.
    await demoKidsProducts(entryDeps(deps, client.id), saved);
    await demoKidsCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && id === TOYS_DEMO) {
    // 209 Toys
    // 209 Toot's toys in their types, ages and birthday gifts with their details, the wraps and the card, its toy of the day and code.
    await demoToysProducts(entryDeps(deps, client.id), saved);
    await demoToysCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && kitOf(id)) {
    // 210 A kit's products in their categories and sub-categories, their choices, size and days to make, its add-ons, flash sale and code.
    await demoKitProducts(entryDeps(deps, client.id), saved, kitOf(id)!);
    await demoKitCommerce(entryDeps(deps, client.id), saved, kitOf(id)!);
  } else if (content === "catalog" && id === MOBILES_DEMO) {
    // 211 Nova's devices, their storages, colours and warranties, their specs, its categories, its flash sale and code, trade-in and accessories.
    await demoMobilesProducts(entryDeps(deps, client.id), saved);
    await demoMobilesCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && id === COMPUTERS_DEMO) {
    // 211 Nawah's products with their specs and options, its categories, Build your PC and the accessories, its hour deals and code.
    await demoComputersProducts(entryDeps(deps, client.id), saved);
    await demoComputersCommerce(entryDeps(deps, client.id), saved);
  } else if (content === "catalog" && id === ELECTRONICS_DEMO) {
    // 211 Madar's products with their specs, colours and storages, its categories and sub-categories, its accessories and trade-in, its flash sale and code.
    await demoElectronicsProducts(entryDeps(deps, client.id), saved);
    await demoElectronicsCommerce(entryDeps(deps, client.id), saved);
  }
  else if (content === "catalog") await syncProducts(deps, client.id, saved, id === "restaurant");
  // Studio's demos: a parcel company, food delivery from three restaurants, rides.
  if (content === "deliveries") await syncDelivery(deps, client.id, saved);
  // 115.15 Zad: two restaurants and a supermarket, offers, the club, the wallet, and the demo number's orders and complaints.
  if (content === "restaurants" && id === "marketplace") await refreshMarketplaceDemo(store, saved, now, { force: true, picture: savingZadPictures(deps, { clientId: client.id }, "product_image") });
  else if (content === "restaurants") await syncFood(deps, client.id, saved);
  if (content === "rides" && id === "taxi") await syncTaxi(deps, client.id, saved);
  else if (content === "rides") await syncRides(deps, client.id, saved);
  // 110.5 Nakhla School: its structure and people, then its school day.
  if (content === "school") await refreshSchoolDay(store, saved, now, { force: true, people: await syncSchoolStructure(store, saved, now) });
  if (content === "listings") await syncListings(deps, client.id, saved);
  if (content === "articles") await syncArticles(deps, client.id, saved);
  // 27 The timetable's classes for the coming weeks (the daily job keeps them going).
  if (id === "fitness") await syncClassSessions(store, saved, now);
  if (content === "events") await syncEvents(deps, client.id, saved);
  if (content === "campaigns") await syncCampaigns(deps, client.id, saved);
  // 126 Safra: its hotels, rooms and twelve weeks of flights.
  if (content === "travel") await syncTravelDemo(deps, saved);
  // 278 Majd Motors: its settings and its cars.
  if (content === "showroom") await syncShowroomDemo(deps, client.id, saved);
  // 310.7 Nasma: its settings, projects and properties.
  if (content === "realty") await syncRealtyDemo(deps, await getRealtyStore(), client.id, saved);
  await publishPages(deps, client.id, saved);

  // The account every visitor signs in to.
  const user = await store.getHostedUserByPhone(saved.id, DEMO_SIGN_IN.e164);
  if (!user) await store.createHostedUser({ appId: saved.id, phone: DEMO_SIGN_IN.e164, name: DEMO_USER_NAME, email: null, city: null, now });
  else if (user.name !== DEMO_USER_NAME) await store.updateHostedUser(saved.id, user.id, { name: DEMO_USER_NAME, email: null, city: null }, now);
  // 126 The demo number's trip to Bali, in Trips.
  if (content === "travel") {
    const visitor = await store.getHostedUserByPhone(saved.id, DEMO_SIGN_IN.e164);
    if (visitor) await seedDemoTrip(store, saved, visitor, now);
  }
  // 278 The demo number's day at Majd Motors: its rental, test drive, question, offered car and saved cars.
  if (content === "showroom") {
    const visitor = await store.getHostedUserByPhone(saved.id, DEMO_SIGN_IN.e164);
    if (visitor) await seedShowroomVisitor(store, saved, visitor, now);
  }
  // 310.7 The demo number's homes at Nasma: one it is paying for, a contract to sign, a visit and two kept.
  if (content === "realty") {
    const visitor = await store.getHostedUserByPhone(saved.id, DEMO_SIGN_IN.e164);
    if (visitor) await seedRealtyVisitor(await getRealtyStore(), saved, visitor, now);
  }
  return { app: saved, created: !existing };
}

/** The demo's entries, made by the generators an app started from the demo gets its samples from (lib/demo/entries.ts). */
function entryDeps(deps: DemoSetupDeps, clientId: string): EntryDeps {
  // 128 The demos' real photos too (Sofra Eats's dishes, the academies' courses): savePicture saves them as Zad's are.
  return { store: deps.store, now: deps.now, picture: (name, size) => picture(deps, clientId, name, size, "product_image"), sample: false };
}

/** Courses with fixed IDs, so enrolments and progress keep pointing at the same course and lesson. */
async function courseSetupFor(deps: DemoSetupDeps, clientId: string, previous: CourseSetup | null, premium = false): Promise<CourseSetup> {
  // 128.8 Ufuq Academy's courses with their photos.
  const made = await demoCourseEntries(entryDeps(deps, clientId), { categories: [], nextId: 1, currency: COURSE_CURRENCY }, false, null, (id) => previous?.courses.find((c) => c.id === id)?.createdAt ?? deps.now.toISOString(), premium);
  return { currency: COURSE_CURRENCY, categories: made.categories, courses: made.courses, nextId: made.nextId };
}

/**
 * 110.5 Rawaq Academy: the teachers (lib/demo/teachers.ts) and their courses
 * with fixed IDs, each the course of its teacher, published; people may
 * apply to teach. The courses the visitor made as the demo teacher are kept.
 */
async function academySetupFor(deps: DemoSetupDeps, clientId: string, app: App): Promise<CourseSetup> {
  const photos = new Map<string, string>();
  for (const t of ACADEMY_TEACHERS) photos.set(t.name, await picture(deps, clientId, t.picture, "avatar", "product_image"));
  const teachers = await syncAcademyTeachers(deps.store, app, photos, deps.now);
  const made = await demoCourseEntries(entryDeps(deps, clientId), { categories: [], nextId: 1, currency: TEACHERS_CURRENCY }, true, teachers, (id) => app.courseSetup?.courses.find((c) => c.id === id)?.createdAt ?? deps.now.toISOString());
  const courses = made.courses;
  let next = made.nextId;
  // The visitor's own courses (as the demo teacher) after the demo's, with new IDs; the daily job deletes them after a day.
  const seeded = new Set(teachers.values());
  for (const own of app.courseSetup?.courses.filter((c) => c.teacherId && !seeded.has(c.teacherId) && c.teacherStage) ?? []) {
    courses.push({ ...own, id: next++, topics: own.topics.map((t) => ({ ...t, id: next++, lessons: t.lessons.map((l) => ({ ...l, id: next++ })) })) });
  }
  return { currency: TEACHERS_CURRENCY, categories: made.categories, courses, nextId: next, teachersApply: true };
}

/** The studio's services and team, or (21) the clinic's, with its doctors' profiles and intake form. */
async function bookingSetupFor(deps: DemoSetupDeps, clientId: string, clinic: boolean): Promise<BookingSetup> {
  const { categories, services, staff, nextId } = await demoBookingEntries(entryDeps(deps, clientId), { categories: [], nextId: 1, currency: BOOKING_RULES.currency }, clinic ? "clinic" : "salon");
  if (clinic) {
    return { rules: { ...CLINIC_RULES }, categories, services, staff, nextId, intakeFields: CLINIC_INTAKE.map((f) => ({ ...f, options: [...f.options] })) };
  }
  return { rules: { ...BOOKING_RULES }, categories, services, staff, nextId };
}

/**
 * 27 Pulse Studio: classes (on the timetable only) and personal training
 * (booked as an appointment), three coaches, a week of classes and two
 * plans. Fixed IDs, so a refresh keeps the classes and memberships made.
 */
async function fitnessSetupFor(deps: DemoSetupDeps, clientId: string): Promise<BookingSetup> {
  const made = await demoBookingEntries(entryDeps(deps, clientId), { categories: [], nextId: 1, currency: FITNESS_RULES.currency }, "fitness");
  let next = made.nextId;
  const membershipPlans = FITNESS_PLANS.map((p) => ({ id: next++, ...p, active: true }));
  return { rules: { ...FITNESS_RULES }, categories: made.categories, services: made.services, staff: made.staff, nextId: next, classTemplates: made.classTemplates, membershipPlans, membershipRequired: true };
}

/** Products by SKU and categories by name: updated in place; ones no longer in the demo are removed. 26 The café's dishes, with their options. */
async function syncProducts(deps: DemoSetupDeps, clientId: string, app: App, menu: boolean): Promise<void> {
  await demoProducts(entryDeps(deps, clientId), app, menu);
}

/** Listings by reference: updated in place; ones no longer in the demo are archived. */
async function syncListings(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  await deps.store.saveListingSettings(app.id, { ...LISTING_SETTINGS, contactName: DEMO_BRANDS.real_estate.appName }, deps.now);
  await demoListings(entryDeps(deps, clientId), app, LISTING_SETTINGS.currency);
}

/** 23 Sections by name and articles by title: updated in place; ones no longer in the demo are unpublished. */
async function syncArticles(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  await deps.store.saveNewsSettings(app.id, { showAuthor: true, showDates: true }, deps.now);
  await demoArticles(entryDeps(deps, clientId), app);
}

/**
 * 28 Events by title, dated a few days after the refresh so they're always
 * coming up; their ticket types by name. Events no longer in the demo go back
 * to drafts.
 */
async function syncEvents(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  await deps.store.saveEventSettings(app.id, { ...EVENT_SETTINGS }, deps.now);
  await demoEvents(entryDeps(deps, clientId), app, EVENT_SETTINGS, DEMO_BRANDS.events.appName);
}

/** 29 Campaigns by title: updated in place with the demo's totals; ones no longer in the demo go back to drafts. */
async function syncCampaigns(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  await deps.store.saveDonationSettings(app.id, { currency: DONATION_CURRENCY, iosMode: "browser" }, deps.now);
  await demoCampaigns(entryDeps(deps, clientId), app, DONATION_CURRENCY);
}

/** Sahm Express: prices by distance, its services, live tracking, couriers in the same app. */
async function syncDelivery(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  const { store, now } = deps;
  const saved = deliverySettingsOf(await store.getDeliverySettings(app.id));
  await store.saveDeliverySettings(app.id, { ...saved, ...DELIVERY_DEMO_SETTINGS, zones: [], cash: true, card: false, tracking: "live", assignment: "open", courierApp: "same" }, now);
  await demoDeliveryServices(entryDeps(deps, clientId), app, DELIVERY_DEMO_SETTINGS.currency);
}

/** Sofra Eats: one delivery price, its cuisines, three restaurants open all day with their menus. */
async function syncFood(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  const { store, now } = deps;
  const saved = deliverySettingsOf(await store.getDeliverySettings(app.id));
  await store.saveDeliverySettings(
    app.id,
    { ...saved, ...FOOD_DEMO_SETTINGS, zones: [], maxKm: null, cash: true, card: false, tracking: "live", assignment: "open", courierApp: "same", cuisines: FOOD_CUISINES.map((c) => ({ ...c })), foodCourierJob: "accepted", timezone: "Africa/Cairo" },
    now,
  );
  await demoRestaurants(entryDeps(deps, clientId), app, FOOD_DEMO_SETTINGS.currency);
}

/** Masar Rides: upfront fares, three vehicle types, the rider's code to start, booking for later. */
async function syncRides(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  const { store, now } = deps;
  const saved = deliverySettingsOf(await store.getDeliverySettings(app.id));
  const rides: RidesSettings = { ...DEFAULT_RIDES_SETTINGS, ...(saved.rides ?? {}), fareMode: "upfront", scheduling: true, pin: true, cancelFreeMinutes: 2, cancelFeeCents: 0, areas: [], promos: [] };
  await store.saveDeliverySettings(app.id, { ...saved, currency: "EGP", cash: true, card: false, courierApp: "same", timezone: "Africa/Cairo", rides }, now);
  const typeIds = await demoVehicleTypes(entryDeps(deps, clientId), app, false, "EGP");
  // 112.1 Its cars on the rider's map, as Lamha Taxi's.
  await syncDemoDrivers(deps, app, RIDES_DEMO_DRIVERS, typeIds);
}

/** The demo's drivers with their cars: never online, only drawn on the riders' map (lib/demo/taxi.ts), never offered a ride. */
async function syncDemoDrivers(deps: DemoSetupDeps, app: App, seeds: readonly (typeof TAXI_DEMO_DRIVERS)[number][], typeIds: Map<string, number>): Promise<void> {
  const { store, now } = deps;
  for (const seed of seeds) {
    const found = await store.findCourier(app.id, { phone: seed.phone, email: null });
    const driver = {
      ...EMPTY_DRIVER,
      ...(found?.driver ?? {}),
      vehicleTypeId: typeIds.get(seed.type) ?? null,
      carModel: seed.carModel,
      carColor: seed.carColor,
      plate: seed.plate,
      ratingCount: seed.rides,
      ratingSum: Math.round(seed.rating * seed.rides),
    };
    if (found) await store.updateCourier(app.id, found.id, { name: seed.name, active: true, onDuty: false, lat: null, lng: null, locatedAt: null, driver }, now);
    else await store.createCourier({ appId: app.id, name: seed.name, phone: seed.phone, email: null, vehicle: null, active: true, driver }, now);
  }
}

/**
 * 110.5 Lamha Taxi: the rides engine's settings with upfront fares and the
 * rider's code, its three vehicle types and its drivers with their cars. The
 * map is Admin › Settings › Maps (lib/taxi/service.ts); without a live
 * database the app asks Yallapp every few seconds.
 */
async function syncTaxi(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  const { store, now } = deps;
  const saved = deliverySettingsOf(await store.getDeliverySettings(app.id));
  const rides: RidesSettings = { ...DEFAULT_RIDES_SETTINGS, ...(saved.rides ?? {}), fareMode: "upfront", scheduling: false, pin: true, cancelFreeMinutes: 2, cancelFeeCents: 0, areas: [], promos: [] };
  await store.saveDeliverySettings(app.id, { ...saved, currency: "EGP", cash: true, card: false, courierApp: "same", timezone: "Africa/Cairo", rides, taxi: { ...DEFAULT_TAXI_SETTINGS } }, now);
  const typeIds = await demoVehicleTypes(entryDeps(deps, clientId), app, true, "EGP");
  await syncDemoDrivers(deps, app, TAXI_DEMO_DRIVERS, typeIds);
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);
}

/**
 * How to sign in to a demo, shown to people not signed in, after the welcome
 * banner (128 at the end of a Studio demo's home), in the demo's languages.
 * The number is kept left to right and on one line in the Arabic.
 */
export function demoSignInBlock(): LayoutBlock {
  const phone = escapeHtml(DEMO_SIGN_IN.display);
  return {
    id: "demo-sign-in",
    type: "text",
    visibility: "signed_out",
    title: null,
    html: `<p><strong>This is a demo app.</strong> Sign in with ${phone} and the code ${DEMO_SIGN_IN.code}. Anything you add is deleted after a day.</p>`,
    translations: {
      ar: { html: `<p><strong>هذا تطبيق تجريبي.</strong> سجّل الدخول بالرقم \u2066${phone.replaceAll(" ", "\u00A0")}\u2069 والرمز ${DEMO_SIGN_IN.code}. يُحذف كل ما تضيفه بعد يوم.</p>` },
      tr: { html: `<p><strong>Bu bir demo uygulamasıdır.</strong> ${phone} numarası ve ${DEMO_SIGN_IN.code} koduyla giriş yapın. Eklediğiniz her şey bir gün sonra silinir.</p>` },
      fr: { html: `<p><strong>Ceci est une appli de démonstration.</strong> Connectez-vous avec le ${phone} et le code ${DEMO_SIGN_IN.code}. Tout ce que vous ajoutez est supprimé au bout d'un jour.</p>` },
    },
  };
}

/**
 * The demo's pages and look: its design (lib/demo/look.ts), the same an
 * owner starts from with "Like our demo", with how to sign in to the demo.
 */
export async function demoLayout(deps: Pick<DemoSetupDeps, "assetUrl" | "now">, app: App, bannerAssetId: string): Promise<LayoutContent> {
  void bannerAssetId;
  const brand = DEMO_BRANDS[demoIdOf(app)];
  const base = defaultLayout({ ...app, brandingDoneAt: deps.now }, BUILT_IN_APP_DEFAULTS, deps.now);
  const designed = designLayout({ ...app, appName: brand.appName }, demoDesign(demoIdOf(app)), base, deps.now);
  const signIn = demoSignInBlock();
  // 123 The premium academy: the project its template starts, with how to sign in to the demo on its home (128 at its end).
  if (demoIdOf(app) === PREMIUM_ACADEMY_DEMO) return premiumAcademyLayout(deps, { ...app, appName: brand.appName }, base, signIn);
  // 278 Majd Motors: the project Majd starts, the same way.
  if (demoIdOf(app) === SHOWROOM_DEMO) return showroomLayout(deps, { ...app, appName: brand.appName }, base, signIn);
  // 310.7 Nasma: the project its template starts, by day as it is.
  if (demoIdOf(app) === REALTY_DEMO) return realtyLayout(deps, { ...app, appName: brand.appName }, base);
  const [home, ...rest] = designed.pages;
  // After the welcome banner, as before.
  const blocks = home!.blocks[0]?.id === "demo-banner" ? [home!.blocks[0], signIn, ...home!.blocks.slice(1)] : [signIn, ...home!.blocks];
  // Templates = demos: a Studio demo's home is its kind's designed page, the same its template starts a project with (a Studio page has no blocks).
  const id = demoIdOf(app);
  const ctx = isStudioDemo(id) ? demoStudioContext(id, appUrl(), itemSourcesFor(app)[0] ?? null) : null;
  // 124.7 With the demo's own words where its template asks the owner for theirs.
  const studio = ctx && isStudioDemo(id) ? withDemoFacts(id, demoStudioPage(id, ctx, [signIn])) : null;
  // 120 Every tab after the home a Studio page drawn around its screen, so each of the demo's pages can be changed in Studio.
  // 120.4 And every other screen of the app, so each can be changed in Studio too.
  const tabPages = ctx ? [...demoTabPages(designed.tabs, ctx), ...demoScreenPages(app, designed.tabs, ctx, new Set(designed.pages.map((p) => p.slug)))].map((p) => ({ ...p, ...(p.studio && isStudioDemo(id) ? { studio: withDemoFacts(id, p.studio) } : {}), show_title: false, updated_at: deps.now.toISOString(), blocks: [] })) : [];
  return {
    ...designed,
    appearance: withLook(
      {
        template: brand.template,
        theme_mode: "system",
        user_can_change_mode: true,
        secondary_color: brand.secondaryColor,
        font: brand.font,
        corners: brand.corners,
        cards: brand.cards,
      },
      // 130 In its main look's second colour and font (223 C where it has one), as a project made from the look starts.
      (isStudioDemo(id) ? signatureDesign(id)?.project.appearance : undefined) ?? {},
    ),
    languages: { default: "en", available: [...brand.languages, ...(brand.alsoIn ?? [])] },
    // 119 A Studio demo's bar in its own design.
    ...(isStudioDemo(id) ? { tab_bar: DEMO_TAB_BARS[id] } : {}),
    ...(ctx ? { tabs: demoPageTabs(designed.tabs, ctx) } : {}),
    pages: [studio ? { ...home!, blocks: [], studio } : { ...home!, blocks }, ...rest, ...tabPages],
  };
}

/**
 * 123 The premium academy's demo is the project its template starts
 * (lib/studio/start.ts): its tabs, bar, screens' pages and look, with how
 * to sign in to the demo at the end of its home (128 after the approved
 * design), in the demo's languages.
 */
function premiumAcademyLayout(deps: Pick<DemoSetupDeps, "now">, app: App, base: LayoutContent, signIn: LayoutBlock): LayoutContent {
  const brand = DEMO_BRANDS[PREMIUM_ACADEMY_DEMO];
  // 130.17 Its look A (Ufuq's night cinema), the template its demo is.
  const template = TEMPLATES.find((t) => t.id === DEMO_HOME_TEMPLATES[PREMIUM_ACADEMY_DEMO])!;
  const ctx = demoStudioContext(PREMIUM_ACADEMY_DEMO, appUrl(), itemSourcesFor(app)[0] ?? null);
  const started = startLayout(app, template, base, deps.now, ctx, null);
  const home = demoStudioPage(PREMIUM_ACADEMY_DEMO, ctx, [signIn]);
  return {
    ...started,
    appearance: { ...started.appearance, theme_mode: "system", user_can_change_mode: true },
    languages: { default: "en", available: [...brand.languages] },
    pages: started.pages.map((p) => (p.slug === "home" ? { ...p, blocks: [], studio: home } : p)),
  };
}

/**
 * 278 Majd Motors is the project its template, Majd, starts (lib/studio/
 * start.ts): its tabs, floating bar, screens' pages and night look, with
 * how to sign in to the demo at the end of its home, in the demo's
 * languages. It opens at night, as Majd does, and the person may change it.
 */
function showroomLayout(deps: Pick<DemoSetupDeps, "now">, app: App, base: LayoutContent, signIn: LayoutBlock): LayoutContent {
  const brand = DEMO_BRANDS[SHOWROOM_DEMO];
  const template = TEMPLATES.find((t) => t.id === SHOWROOM_DEMO_TEMPLATE)!;
  const ctx = demoStudioContext(SHOWROOM_DEMO, appUrl(), itemSourcesFor(app)[0] ?? null);
  const started = startLayout(app, template, base, deps.now, ctx, null);
  const home = demoStudioPage(SHOWROOM_DEMO, ctx, [signIn]);
  return {
    ...started,
    appearance: { ...started.appearance, user_can_change_mode: true },
    languages: { default: "en", available: [...brand.languages] },
    pages: started.pages.map((p) => (p.slug === "home" ? { ...p, blocks: [], studio: home } : p)),
  };
}

/**
 * 310.7 Nasma is the project its template starts: its tabs, glass bar and
 * calm look. Its home is the app's own screen, so how to sign in is under
 * the sign-in screen's title (lib/demo/screens.ts).
 */
function realtyLayout(deps: Pick<DemoSetupDeps, "now">, app: App, base: LayoutContent): LayoutContent {
  const template = TEMPLATES.find((t) => t.id === REALTY_TEMPLATE_ID)!;
  const started = startLayout(app, template, base, deps.now, demoStudioContext(REALTY_DEMO, appUrl(), itemSourcesFor(app)[0] ?? null), null);
  return { ...started, languages: { default: "en", available: [...DEMO_BRANDS[REALTY_DEMO].languages] } };
}

async function publishPages(deps: DemoSetupDeps, clientId: string, app: App): Promise<void> {
  const brand = DEMO_BRANDS[demoIdOf(app)];
  const banner = await picture(deps, clientId, brand.banner.picture, "banner", "product_image");
  const plans = await effectivePlans(deps.store);
  const result = await publishLayout(deps.store, app, await demoLayout(deps, app, banner), deps.actorEmail, deps.now, plans.business);
  if (!result.ok) throw new DemoSetupError(`The ${brand.appName} pages couldn't be published: ${result.errors.join(" ")}`);
}

/** Creates or refreshes these demo apps (all of them by default). */
export async function setupDemoApps(deps: DemoSetupDeps, types: readonly DemoId[] = ALL_DEMO_TYPES): Promise<DemoSetupResult> {
  const { client, created } = await demoAccount(deps);
  const apps: DemoSetupResult["apps"] = [];
  for (const type of [...ALL_DEMO_TYPES, ...BUILDING_DEMO_TYPES].filter((t) => types.includes(t))) {
    const result = await setupApp(deps, client, type);
    apps.push({ type, appId: result.app.id, created: result.created });
  }
  return { clientId: client.id, accountCreated: created, apps };
}
