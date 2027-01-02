import type { DataStore } from "../data/store";
import type { App, Courier, DeliverySettings, HostedUser, Shipment } from "../data/types";
import { courierAppNameOf, hasSecondApp } from "./courier-app";
import { taxiSettingsOf } from "../taxi/settings";
import { stage } from "./service";

/**
 * 104.7 The store reviewers try both sides of a delivery app with the app's
 * fixed review number (or email) and code from App sign-in: as a customer
 * they send parcels; as a courier ("App Review", made the first time they
 * open the courier screens) they get jobs. The review account's parcels go
 * to the review courier only, and the company's couriers never see them.
 * In the courier app, a reviewer who has no job gets a sample one, so the
 * app can be reviewed without the customers' app.
 */

export const REVIEW_COURIER_NAME = "App Review";

type ReviewApp = Pick<App, "hostedSettings">;

/** The review number or email, when App sign-in has a review code. */
function reviewWho(app: ReviewApp): { phone: string | null; email: string | null } | null {
  const settings = app.hostedSettings;
  if (!settings?.reviewCode || (!settings.reviewPhone && !settings.reviewEmail)) return null;
  return { phone: settings.reviewPhone ?? null, email: settings.reviewEmail?.toLowerCase() ?? null };
}

/** Whether the signed-in person is the store review account. */
export function isReviewUser(app: ReviewApp, user: Pick<HostedUser, "phone" | "email"> | null): boolean {
  const who = reviewWho(app);
  if (!who || !user) return false;
  return user.phone ? user.phone === who.phone : Boolean(user.email && user.email.toLowerCase() === who.email);
}

/** Whether the courier is the reviewers' (their number or email is the review account's). */
export function isReviewCourier(app: ReviewApp, courier: Pick<Courier, "phone" | "email">): boolean {
  const who = reviewWho(app);
  if (!who) return false;
  return courier.phone ? courier.phone === who.phone : Boolean(courier.email && courier.email.toLowerCase() === who.email);
}

/** The review account's customer ID, once the reviewers signed in; null before. */
export async function reviewUserId(store: DataStore, app: Pick<App, "id" | "hostedSettings">): Promise<number | null> {
  const who = reviewWho(app);
  if (!who) return null;
  const user = who.phone ? await store.getHostedUserByPhone(app.id, who.phone) : null;
  if (user) return user.id;
  const byEmail = who.email ? await store.getHostedEmailUser(app.id, who.email) : null;
  return byEmail?.id ?? null;
}

/** Whether a courier may have this shipment: the review courier the review account's only, the others never those. */
export function courierMayHave(app: ReviewApp, courier: Pick<Courier, "phone" | "email">, shipment: Pick<Shipment, "userId">, reviewId: number | null): boolean {
  const review = shipment.userId !== null && shipment.userId === reviewId;
  return isReviewCourier(app, courier) ? review : !review;
}

/** The review courier, made the first time the reviewers open the courier screens. */
export async function reviewCourierFor(store: DataStore, app: App, user: HostedUser, now: Date): Promise<Courier | null> {
  if (!isReviewUser(app, user)) return null;
  const who = user.phone ? { phone: user.phone, email: null } : { phone: null, email: user.email?.toLowerCase() ?? null };
  const found = await store.findCourier(app.id, who);
  if (found) return found;
  const made = await store.createCourier({ appId: app.id, name: REVIEW_COURIER_NAME, phone: who.phone, email: who.email, vehicle: null, active: true }, now);
  return made.ok ? made.courier : store.findCourier(app.id, who);
}

/** A sample job for the review courier: given to them, from the review account, already paid. */
export async function createSampleJob(store: DataStore, app: App, settings: DeliverySettings, courier: Courier, user: HostedUser, now: Date): Promise<Shipment> {
  return store.createShipment({
    appId: app.id,
    userId: user.id,
    senderName: "App Review (sample)",
    senderPhone: user.phone,
    serviceId: null,
    serviceName: null,
    pickup: { address: "Sample pickup, 1 Example Street", details: "Sample job for the store review", lat: null, lng: null },
    dropoff: { address: "Sample drop-off, 2 Example Street", details: null, lat: null, lng: null },
    zoneId: null,
    zoneName: null,
    distanceKm: null,
    packageSize: "small",
    packageDescription: "Documents",
    recipientName: "Sample recipient",
    recipientPhone: user.phone ?? courier.phone ?? "+10000000000",
    notes: null,
    priceCents: 0,
    currency: settings.currency,
    paymentMethod: "card",
    paymentStatus: "paid",
    orderId: null,
    status: "assigned",
    courierId: courier.id,
    courierName: courier.name,
    timeline: [stage("pending", now, "customer"), stage("assigned", now, "company")],
    lang: null,
    createdAt: now,
    updatedAt: now,
  });
}

/**
 * The notes for the stores' reviewers (Google Play › App access, App Store ›
 * App Review Information), in English as the reviewers read them: the
 * customers' app, and the courier app when the company has one. 105.1.6 In
 * a food delivery app the same account also works for the company's first
 * restaurant, on its own orders only. 105.2 In a ride app it is a rider and,
 * the first time it opens the driver's screens, a test driver. 112.3 The
 * couriers' and drivers' screens are in their own app only: the customers'
 * app's notes no longer send the reviewer to Courier or Driver mode.
 */
export function reviewNotes(
  app: Pick<App, "appName" | "hostedSettings" | "appType"> & { vertical?: App["vertical"] },
  settings: Pick<DeliverySettings, "courierApp" | "courierAppName" | "assignment"> & { taxi?: DeliverySettings["taxi"] },
): { customer: string; courier: string | null } | null {
  const secondApp = hasSecondApp(app, settings);
  const who = reviewWho(app);
  if (!who) return null;
  const login = who.phone ? `the phone number ${who.phone}` : `the email ${who.email}`;
  const code = app.hostedSettings!.reviewCode!;
  const company = (app.appName ?? "").trim() || "the company";
  const signIn = `Sign in with ${login} and the code ${code} (no message is sent to it).`;
  if (app.appType === "rides") return rideReviewNotes(app, settings, company, signIn, secondApp);
  // 331.6 A home services company: a customer who gets a price at once, and a professional with a job waiting.
  if (app.appType === "home_services") {
    return {
      customer: [
        `${company} sends plumbers, electricians and other professionals to people's homes. ${signIn}`,
        "Set an address on the map, choose a service, say what is wrong and send. A price comes at once from a test professional: choose it to see the job's screen. No account is needed to look around. Nothing is charged: the work is paid in cash.",
      ].join("\n\n"),
      courier: secondApp
        ? [
            `${courierAppNameOf(app, settings)} is for the professionals who work with ${company} only; customers use the ${company} app. ${signIn}`,
            "This account is a test professional whom customers never see. A sample job is waiting in My jobs (another appears once it is done): tap I'm on my way, I'm at the door, Start the work, then The work is done. The position is shared only while the professional is on the way and the screen is open.",
          ].join("\n\n")
        : null,
    };
  }
  const food = app.appType === "food";
  const courierSteps = `Turn on duty, open the job, then move it on: Picked up, On the way, Delivered (the position is shared only while ${food ? "an order" : "a parcel"} is on the way, and only while the screen is open).`;
  const customer = [
    food ? `${company} delivers food from many restaurants. ${signIn}` : `${company} delivers parcels. ${signIn}`,
    food
      ? "Open a restaurant, add a dish to the cart, check out with an address (type it or set it on the map) and pay in cash. My orders shows its stages."
      : "Tap Send, choose a pickup and a drop-off (type an address or set it on the map), add the recipient and the parcel, pay in cash and send. My shipments shows its stages.",
    food
      ? "The same account is also staff of the first restaurant in the list: the Restaurant tab shows this account's orders only. Accept one with the time it needs, then mark it Ready. Setting the restaurant busy is shown but not kept, and real customers' orders never reach this account."
      : null,
  ]
    .filter(Boolean)
    .join("\n\n");
  const courier = secondApp
    ? [
          `${courierAppNameOf(app, settings)} is for ${company}'s couriers only; customers use the ${company} app. ${signIn}`,
          `This account is a test courier. A sample job is waiting in My jobs (another appears once it is done). ${courierSteps}`,
        ].join("\n\n")
      : null;
  return { customer, courier };
}

/** 105.2 The reviewers' notes of a ride app: a rider, and a test driver whose offers are this account's rides only. */
function rideReviewNotes(
  app: Pick<App, "appName" | "appType"> & { vertical?: App["vertical"] },
  settings: Pick<DeliverySettings, "courierApp" | "courierAppName"> & { taxi?: DeliverySettings["taxi"] },
  company: string,
  signIn: string,
  secondApp: boolean,
): { customer: string; courier: string | null } {
  // 105.9.6 A live taxi app: the map with the free taxis, the countdown on the offer.
  const taxi = app.vertical === "taxi";
  const driverSteps = taxi
    ? "Go online on the map, accept the offer before its countdown ends, then tap I've arrived, Start the ride (with the 4-digit code the rider's app shows, when there is one) and End the ride. The position is shared only while the driver is online and the screen is open."
    : "Go online, accept the offer, then tap I've arrived, Start the ride (with the 4-digit code the rider's app shows, when there is one) and End the ride. The position is shared only while the driver is online and the screen is open.";
  const map = taxiSettingsOf(settings);
  const search = map.provider === "google" ? map.googleKeyEncrypted !== null : map.searchUrl !== null;
  const customer = [
    taxi ? `${company} is a taxi service on a live map. ${signIn}` : `${company} is a ride service. ${signIn}`,
    taxi
      ? [
          "The app opens on a map with the company's free taxis around you, moving as they drive (there may be none where the reviewer is, far from the company's drivers; that doesn't stop a request).",
          search
            ? "Tap Where to? and search for a place (the pickup is your location, or search for it too),"
            : "Set the pickup (use your location or a maps link) and the drop-off,",
          "choose a vehicle type to see its fare and ask for a taxi paid in cash. The ride's screen follows the driver on the map, with the car and the code to tell the driver; My rides lists them all.",
        ].join(" ")
      : "Set the pickup (use your location or a maps link) and the drop-off, choose a vehicle type and request a ride paid in cash. The ride's screen shows the driver, the car and the code to tell the driver; My rides lists them all.",
  ]
    .filter(Boolean)
    .join("\n\n");
  const courier = secondApp
    ? [
          `${courierAppNameOf(app, settings)} is for ${company}'s drivers only; riders use the ${company} app. ${signIn}`,
          `This account is a test driver${taxi ? " that riders never see on the map" : ""}. Once online, a sample ride is offered (another appears once it is declined or done). ${driverSteps}`,
        ].join("\n\n")
      : null;
  return { customer, courier };
}
