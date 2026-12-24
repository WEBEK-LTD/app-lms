import "server-only";
import type { Settled, Trigger } from "../../payments/settle";
import { communityDeps, communitySiteUrl } from "../deps";
import { getCommunityStore } from "../store/server";
import { settleCourseOrder, settleCourseRecord, startCourseCheckout } from "./checkout";
import type { CourseOrder } from "./store";

/**
 * 233 A course's payment coming back from the gateway: its return (GET) and
 * webhook (POST) at /api/pay/<gateway>/course/<token>, and iyzico's callback
 * (/api/pay/course/<token>), through the same routes as Yallapp's other
 * payments (lib/payments/provider-route.ts). The buyer goes back to the
 * course's page on the Community's site.
 */
export async function settleCoursePayment(token: string, trigger: Trigger): Promise<Settled> {
  const deps = await communityDeps({ ip: "0.0.0.0" });
  return settleCourseOrder({ deps, store: deps.store, now: deps.now }, token, trigger);
}

/** 291.12 The orders not settled yet that started between two times, for the pending-payments check (lib/payments/pending.ts). */
export async function pendingCourseOrders(window: { startedAfter: Date; startedBefore: Date }): Promise<CourseOrder[]> {
  return (await getCommunityStore()).engage.listPendingOrders(window);
}

/** 291.12 One of them, settled as its buyer's return settles it, in the community it was bought in. */
export async function settlePendingCourse(order: CourseOrder, trigger: Trigger): Promise<Settled> {
  const deps = await communityDeps({ ip: "0.0.0.0", tenant: order.tenantId });
  return settleCourseRecord({ deps, store: deps.store, now: deps.now }, order, trigger);
}

/** 291.12 The same for the order Yallapp's Stripe webhook names by its reference (lib/payments/settle.ts settleOtherPurchase). */
export async function settleCourseOrderById(id: string, trigger: Trigger): Promise<Settled> {
  const order = await (await getCommunityStore()).engage.getOrder(id);
  return order ? settlePendingCourse(order, trigger) : { status: "not_found", path: `${communitySiteUrl()}/academy` };
}

/**
 * 233 The website's "Buy" (a server action, with the member from the site's
 * cookie session; never the app, never the API): the gateway's page to send
 * the browser to, or why not (`code`: course_free, already_owned,
 * checkout_unavailable, checkout_failed, not_found).
 */
export async function startSiteCourseCheckout(input: { memberId: string; courseId: string; ip: string }): Promise<{ ok: true; url: string } | { ok: false; status: number; code: string; message: string }> {
  const deps = await communityDeps({ ip: input.ip });
  const started = await startCourseCheckout({ deps, store: deps.store, now: deps.now }, input.memberId, input.courseId, { ip: input.ip });
  return started.ok ? { ok: true, url: started.url } : { ok: false, status: started.status, code: started.code, message: started.message };
}
