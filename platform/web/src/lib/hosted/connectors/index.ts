import { decrypt, encrypt } from "../../crypto/encryption";
import type { NewRequest } from "../../owner/requests-push";
import type { DataStore } from "../../data/store";
import type { App, ConnectorConfig } from "../../data/types";
import type { BookingAppointment } from "../../data/types";
import { ArticlesConnector } from "./articles";
import { BookingsConnector } from "./bookings";
import { CatalogConnector, type CatalogDeps } from "./catalog";
import { CoursesConnector, type CoursesDeps, type CoursesMedia } from "./courses";
import { EventsConnector } from "./events";
import { DonationsConnector } from "./donations";
import { DeliveryConnector } from "./delivery";
import { FoodConnector } from "./food";
import { TaxiConnector } from "./taxi";
import { TravelConnector } from "./travel";
import { HomeServicesConnector, type HomeServicesConnectorDeps } from "./home-services";
import { RealtyConnector, type RealtyConnectorDeps } from "./realty";
import { ShowroomConnector } from "./showroom";
import { serviceAccountOf } from "../notify";
import { ListingsConnector, type ListingsDeps } from "./listings";
import { platformConnector } from "./platforms";
import "./registry";
import { ShopifyConnector } from "./shopify";
import type { Connector } from "./types";
import { withStoreExtras } from "../../selling/store";
import { shopFeaturesOn, withShopFeatures, type ShopFeaturesDeps } from "../../selling/shop-features";
import { withStoreWheel } from "../../catalog/wheel";
import { withStoreLives } from "../../catalog/lives";
import { withStoreGroups } from "../../catalog/groups";

export const context = (appId: string) => `app:connector:${appId}`;

export function shopifyConnectorConfig(
  appId: string,
  shopDomain: string,
  storefrontToken: string,
  key: Buffer,
  adminToken: string | null = null,
): ConnectorConfig {
  return {
    kind: "shopify",
    shopDomain,
    storefrontTokenEncrypted: encrypt(storefrontToken, key, context(appId)),
    adminTokenEncrypted: adminToken ? encrypt(adminToken, key, context(appId)) : null,
  };
}

/** The saved Admin API access token, decrypted (server only), or null. */
export function shopifyAdminToken(app: App, key: Buffer): string | null {
  if (app.connector?.kind !== "shopify" || !app.connector.adminTokenEncrypted) return null;
  try {
    return decrypt(app.connector.adminTokenEncrypted, key, context(app.id));
  } catch {
    return null;
  }
}

/** The saved Storefront access token, decrypted (server only). */
export function shopifyToken(app: App, key: Buffer): string | null {
  if (app.connector?.kind !== "shopify") return null;
  try {
    return decrypt(app.connector.storefrontTokenEncrypted, key, context(app.id));
  } catch {
    return null;
  }
}

/** The connector that serves the app's content, or null when none is connected. */
export function connectorFor(
  app: App,
  key: Buffer,
  deps: {
    store: DataStore;
    assetUrl: (assetId: string) => string;
    platformUrl: string;
    onBooked?: (appointment: BookingAppointment) => Promise<void>;
    onInquiry?: ListingsDeps["onInquiry"];
    /** 315 What a customer sent: a test drive, a trip, a place in a class (pushes to the business's phones). */
    onRequest?: (request: NewRequest) => Promise<void>;
    /** 63 A course question or review (pushes to the business's phones). */
    onQuestion?: CoursesDeps["onQuestion"];
    onReview?: CoursesDeps["onReview"];
    /** 105.3 A teacher's students and the teacher hear of each other's questions and answers. */
    onTeacherQuestion?: CoursesDeps["onTeacherQuestion"];
    onTeacherAnswer?: CoursesDeps["onTeacherAnswer"];
    /** 13.1 Card payments in the app (dashboard products, courses and 28 tickets) are in the app's plan. */
    cardPayments?: boolean;
    /** 228.7 The owner's own preview (a valid preview token): a shop that can't sell yet shows its products to buy, its checkout placing no order. */
    preview?: boolean;
    /** 91.4 Loyalty points are in the app's plan. */
    loyalty?: boolean;
    /** 104 Delivery apps are in the app's plan. */
    delivery?: boolean;
    /** 105.1 Food delivery apps are in the app's plan. */
    food?: boolean;
    /** 115.13 A marketplace project on a plan with marketplaces (lib/market/plan.ts `marketplaceOn`). */
    marketplace?: boolean;
    /** 105.2 Ride apps are in the app's plan (105.9 live taxi apps: `taxi`). */
    rides?: boolean;
    /** 126 Travel apps are in the app's plan. */
    travel?: boolean;
    /** 260 Car showrooms are in the app's plan. */
    showroom?: boolean;
    /** 310 A real estate company's store, settings and team (lib/realty/hosted.ts); left out, its app has no content here. */
    realty?: Pick<RealtyConnectorDeps, "realty" | "settings" | "people" | "onNews" | "on">;
    /** 331 A home services company's store, settings and its phones (lib/home-services/hosted.ts); left out, its app has no content here. */
    homeServices?: Pick<HomeServicesConnectorDeps, "services" | "settings" | "onNews" | "on">;
    /** 289 A store's boutiques are in the app's plan (lib/market/plan.ts `boutiquesOn`). */
    boutiques?: boolean;
    /** 91.3 A customer asked to return an order. */
    onReturnRequested?: CatalogDeps["onReturnRequested"];
    /** 45 Lessons of courses managed in Yallapp may be saved for offline viewing (lib/courses/downloads.ts). */
    downloads?: boolean;
    /** 100.3 Courses managed in Yallapp are bought through the stores. */
    storeBilling?: boolean;
    /** 51 Lesson videos from the app's Media library (lib/media/hosted.ts). */
    media?: CoursesMedia;
    /** 112.5 Files students hand in for assignments. */
    uploads?: CoursesDeps["uploads"];
    /** 28 Signs ticket QR codes (each app's key is made from it); read from the environment when left out. */
    signingSecret?: string;
    /** 212 A customer's first review of a store's product (pushes to the owner's phones). */
    onProductReview?: ShopFeaturesDeps["onReview"];
  },
  fetcher: typeof fetch = fetch,
): Connector | null {
  const source = sourceConnector(app, key, deps, fetcher);
  // 131 A store on a connected platform gets the delivery days, gifts, flash sales and the coupons shown in the app.
  const connector = source && app.appType === "store" && (app.connector?.kind === "shopify" || app.connector?.kind === "platform") ? withStoreExtras(source, { store: deps.store, app }) : source;
  // 212 Every store, wherever its products are: the wishlist, reviews with photos and back in stock.
  const featured = connector && shopFeaturesOn(app) ? withShopFeatures(connector, { store: deps.store, app, platformUrl: deps.platformUrl, uploads: deps.uploads, onReview: deps.onProductReview }) : connector;
  // 289.15 A shop selling Yallapp's own products: the spin wheel, its prizes the shop's coupons;
  // 289.17 and its live shopping (the video on YouTube or Facebook, the products its own).
  const wheel = featured && app.connector?.kind === "catalog" ? withStoreLives(withStoreWheel(featured, { store: deps.store, app }), { store: deps.store, app, platformUrl: deps.platformUrl }) : featured;
  // 289.16 And group buying (never a restaurant's menu): joining a deal's group, its orders once it completes.
  return wheel && app.connector?.kind === "catalog" && app.vertical !== "restaurant"
    ? withStoreGroups(wheel, {
        store: deps.store,
        app,
        platformUrl: deps.platformUrl,
        boutiques: deps.boutiques !== false,
        cardPayments: deps.cardPayments,
        preview: deps.preview,
        signingSecret: deps.signingSecret,
      })
    : wheel;
}

function sourceConnector(app: App, key: Buffer, deps: Parameters<typeof connectorFor>[2], fetcher: typeof fetch): Connector | null {
  if (app.connector?.kind === "catalog") return new CatalogConnector({ ...deps, app });
  if (app.connector?.kind === "bookings") return new BookingsConnector({ ...deps, app });
  if (app.connector?.kind === "courses") return new CoursesConnector({ ...deps, app });
  if (app.connector?.kind === "listings") return new ListingsConnector({ ...deps, app });
  if (app.connector?.kind === "articles") return new ArticlesConnector({ ...deps, app });
  if (app.connector?.kind === "events") return new EventsConnector({ ...deps, app });
  if (app.connector?.kind === "campaigns") return new DonationsConnector({ ...deps, app });
  if (app.connector?.kind === "deliveries") return new DeliveryConnector({ ...deps, app, fetcher });
  if (app.connector?.kind === "restaurants") return new FoodConnector({ ...deps, app, fetcher });
  if (app.connector?.kind === "rides") {
    // 105.9 A live taxi app: the rides engine with the live map; 112.1 ride hailing apps on the same map.
    return new TaxiConnector({ ...deps, app, fetcher, key, account: serviceAccountOf(app, key), maps: { fetcher } });
  }
  // 126 Hotels and flights from the dashboard (lib/travel/sources.ts).
  if (app.connector?.kind === "travel") return new TravelConnector({ ...deps, app });
  // 260 A car showroom: its cars for sale and for rent, rentals, test drives, cars offered and inquiries.
  if (app.connector?.kind === "showroom") return new ShowroomConnector({ ...deps, app });
  // 310 A real estate company: its projects and properties, visits, questions and contracts.
  if (app.connector?.kind === "realty") return deps.realty ? new RealtyConnector({ store: deps.store, app, assetUrl: deps.assetUrl, ...deps.realty }) : null;
  // 331 Home services: what customers ask for, the professionals near them, their prices and their jobs.
  if (app.connector?.kind === "home_services") return deps.homeServices ? new HomeServicesConnector({ store: deps.store, app, assetUrl: deps.assetUrl, platformUrl: deps.platformUrl, cardPayments: deps.cardPayments, uploads: deps.uploads, ...deps.homeServices }) : null;
  if (app.connector?.kind === "platform") return platformConnector(app, key, deps, fetcher);
  if (app.connector?.kind === "shopify") {
    const token = shopifyToken(app, key);
    if (!token) {
      // 19 Said in the server log: the app then has no content until the owner connects the shop again.
      console.error(`[hosted] app ${app.id}: the saved Shopify token can't be decrypted, so the shop isn't connected.`);
      return null;
    }
    return new ShopifyConnector({ shopDomain: app.connector.shopDomain, storefrontToken: token, adminToken: shopifyAdminToken(app, key) }, fetcher);
  }
  return null;
}
