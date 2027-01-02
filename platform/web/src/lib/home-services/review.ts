import type { App, HostedUser } from "../data/types";
import type { DataStore } from "../data/store";
import { isReviewUser, reviewUserId, REVIEW_COURIER_NAME } from "../delivery/review";
import { offerFor } from "./flow";
import type { HomeServicesStore } from "./store";
import { HS_BUSY, type HsOrder, type HsPro, type HsSettings } from "./types";

/**
 * 331.6 The stores' reviewers try both sides with the app's review number or
 * email: they ask as a customer, and get a price from the review
 * professional at once; in the professionals' app they are that
 * professional, with a sample job waiting. Customers never see that
 * professional, and the company's own never get the reviewers' requests.
 */
export interface ReviewDeps {
  data: DataStore;
  hs: HomeServicesStore;
  app: App;
  now: Date;
}
type Reviewer = Pick<HostedUser, "id" | "phone" | "email">;

export { reviewUserId };

/** The review professional, made the first time; null for anyone else. */
export async function reviewPro({ hs, app, now }: ReviewDeps, user: Reviewer): Promise<HsPro | null> {
  if (!isReviewUser(app, user)) return null;
  const had = await hs.proOfUser(app.id, user.id, user.phone);
  if (had) return had;
  const [services, pros, settings] = await Promise.all([hs.listServices(app.id), hs.listPros(app.id), hs.getSettings(app.id)]);
  const at = settings?.areas[0] ?? pros[0] ?? { lat: 30.0444, lng: 31.2357 };
  return hs.createPro(
    { appId: app.id, userId: user.id, phone: user.phone, name: REVIEW_COURIER_NAME, status: "active", online: true, services: services.map((s) => s.id), lat: at.lat, lng: at.lng, address: null, radiusKm: 15, commissionPercent: 0, bio: null, photo: null, works: [], documents: [], reason: null, sample: false },
    now,
  );
}

/** A job waiting for the review professional, so their app can be reviewed without the customers'. */
export async function reviewJob({ hs, app, now }: ReviewDeps, pro: HsPro): Promise<void> {
  const busy = await hs.listOrders({ appId: app.id, proId: pro.id, statuses: HS_BUSY, limit: 1 });
  const service = (await hs.listServices(app.id))[0];
  if (busy.total > 0 || !service) return;
  await hs.createOrder(
    { appId: app.id, userId: null, serviceId: service.id, status: "chosen", proId: pro.id, at: null, lat: pro.lat + 0.004, lng: pro.lng + 0.003, expiresAt: now, cents: 100_00, payment: "cash", paidAt: null, doneAt: null, warrantyUntil: null, warrantyOf: null, stars: null, sample: true, problem: service.problems[0]?.text ?? service.name.text, note: "Sample job for the store review", photos: [], address: "1 Example Street", details: null, customerName: "App Review (sample)", customerPhone: pro.phone, wantedProId: null, passed: [], steps: [{ status: "open", at: now.toISOString() }, { status: "chosen", at: now.toISOString() }], warrantyDays: 14, commissionCents: 0, review: null, cancelledBy: null, lang: null },
    now,
  );
}

/** The reviewers' own request: a sample, priced by the review professional at once. */
export async function reviewRequest(deps: ReviewDeps, user: Reviewer, order: HsOrder, settings: HsSettings): Promise<HsOrder> {
  const pro = await reviewPro(deps, user);
  const sample = (await deps.hs.moveOrder(deps.app.id, order.id, ["open"], { sample: true }, deps.now)) ?? order;
  if (pro) await offerFor({ store: deps.hs, now: deps.now }, sample, pro, { cents: 100_00, minutes: 20, warrantyDays: settings.warrantyDays, note: null }, settings);
  return sample;
}
