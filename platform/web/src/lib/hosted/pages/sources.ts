import { bundlePageItems } from "../../courses/bundle-items";
import { campaignPageItems } from "../../donations/page-items";
import { deliveryServicePageItems } from "../../delivery/page-items";
import { eventPageItems } from "../../events/page-items";
import { restaurantPageItems } from "../../food/page-items";
import { listingPageItems } from "../listings/page-items";
import { vehicleTypePageItems } from "../../rides/page-items";
import { schoolNewsPageItems } from "../../school/page-items";
import { hotelPageItems } from "../../travel/page-items";
import { showroomPageItems } from "../../showroom/page-items";
import { homeServicesPageItems } from "../../home-services/page-items";
import { getHomeServicesStore } from "../../home-services/store/get";
import { realtyPageItems } from "../../realty/page-items";
import { getRealtyStore } from "../../realty/store/get";
import { registerItemSource } from "./items";

/**
 * Lists filled from the platform's own data: listings of Real estate apps
 * (10.7), events of Events & tickets apps (28), campaigns of Charity &
 * donations apps (29), 104 delivery services, 105 restaurants, vehicle types
 * and a school's news; 113.1 an academy's course bundles.
 */
export function registerPlatformItemSources(): void {
  // 38 In the language the app asked for.
  registerItemSource("listings", (ctx, query) => listingPageItems(ctx.appId, ctx.userId, query, { store: ctx.store, lang: ctx.lang }));
  registerItemSource("events", (ctx, query) => eventPageItems(ctx.appId, query, { store: ctx.store, lang: ctx.lang }));
  registerItemSource("campaigns", (ctx, query) => campaignPageItems(ctx.appId, query, { store: ctx.store, lang: ctx.lang }));
  // 104 A delivery company's services.
  registerItemSource("delivery_services", (ctx, query) => deliveryServicePageItems(ctx.appId, query, { store: ctx.store }));
  // 110 A food company's restaurants and a ride company's vehicle types (the food and ride designs list them).
  registerItemSource("restaurants", (ctx, query) => restaurantPageItems(ctx.appId, query, { store: ctx.store, now: ctx.now ?? new Date() }));
  registerItemSource("vehicle_types", (ctx, query) => vehicleTypePageItems(ctx.appId, query, { store: ctx.store }));
  // 105.4 A school's news to the whole school.
  registerItemSource("school_news", (ctx, query) => schoolNewsPageItems(ctx.appId, query, { store: ctx.store }));
  // 113.1 An academy's bundles, in the language the app asked for.
  registerItemSource("bundles", (ctx, query) => bundlePageItems(ctx.appId, query, { store: ctx.store, lang: ctx.lang }));
  // 126 A travel company's hotels.
  registerItemSource("hotels", (ctx, query) => hotelPageItems(ctx.appId, query, { store: ctx.store }));
  // 260 A car showroom's cars, in the language the app asked for.
  // 310 A real estate company's projects.
  registerItemSource("realty_projects", async (ctx, query) => realtyPageItems(ctx.appId, query, { realty: await getRealtyStore(), app: await ctx.store.getAppById(ctx.appId), lang: ctx.lang }));
  // 331 A home services company's services.
  registerItemSource("home_services", async (ctx, query) => homeServicesPageItems(ctx.appId, query, { hs: await getHomeServicesStore(), lang: ctx.lang }));
  registerItemSource("showroom_cars", (ctx, query) => showroomPageItems(ctx.appId, query, { store: ctx.store, lang: ctx.lang, now: ctx.now }));
}

registerPlatformItemSources();
