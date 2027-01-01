import { knownTranslator } from "@/i18n/dashboard";
import { inMoneyLang } from "./money-lang";
import { localePath } from "@/i18n/paths";
import * as ratings from "./ratings";
import * as account from "./account";
import { authenticateRequest, refresh, signIn } from "./auth";
import * as catalog from "./catalog";
import * as chat from "./chat";
import { errorBody, match, notAllowed, notFound, OwnerError, route, type OwnerDeps, type OwnerRequest, type OwnerResult, type Route } from "./http";
import * as insights from "./insights";
import { acceptedLang, ownerLang } from "./lang";
import * as library from "./library";
import * as community from "./community";
import * as productReviews from "./product-reviews";
import * as members from "./members";
import * as sales from "./sales";
import * as siteOrders from "./site-orders";
import * as requests from "./requests";
import * as team from "./team";
import * as engines from "./engines";
import * as realty from "./realty";
import * as realtyEdit from "./realty-edit";
import * as realtyOffice from "./realty-office";
import * as market from "./market";
import * as boutiques from "./boutiques";
import * as prime from "./prime";
import * as primePlus from "./prime-plus";
import * as school from "./school";
import * as vip from "./vip";
import { teamCan } from "../team/permissions";
import { getPlans } from "../settings/platform";
import * as pause from "./pause";
import { handleStaff } from "../staff/api/service";
import { getDaySummary } from "./daily-summary";
import { listOwnerPages, openOwnerPage } from "../in-app/pages";
import * as contract from "./contract";
import * as content from "./content/service";
import { uploadFile, uploadPicture } from "./content/pictures";
import { setLiveActivity } from "./live-activity";
import { handleWatch, watchToken } from "./watch";
import { widgetBody, widgetToken } from "./widget";

/**
 * 58 The Owner API (docs/api/owner.yaml), the server side of Yallapp
 * Business: `https://yallapp.com.tr/api/owner/v1/…`. Sign-in, renewing and
 * the password link answer without a token; everything else needs the
 * access token of a signed-in device, and every `/apps/{app_id}` path only
 * the client's own apps.
 */

export const ROUTES: Route[] = [
  route("POST", "auth/sign-out", account.signOut, { anyState: true }),
  route("POST", "auth/sign-out-all", account.signOutAll, { anyState: true }),
  route("GET", "me", account.getMe, { anyState: true }),
  route("PUT", "me/language", account.setLanguage, { anyState: true }),
  // 60 Someone on several businesses works on another one.
  route("PUT", "me/business", account.setBusiness, { anyState: true }),
  route("GET", "me/devices", account.listDevices, { anyState: true }),
  route("DELETE", "me/devices/:device_id", account.signOutDevice, { anyState: true }),
  route("PUT", "me/push-token", account.setPushToken, { anyState: true }),
  route("DELETE", "me/push-token", account.deletePushToken, { anyState: true }),
  route("GET", "me/push-preferences", account.getPushPreferences, { anyState: true }),
  route("PUT", "me/push-preferences", account.setPushPreferences, { anyState: true }),
  // 207 Ringtones.
  route("GET", "me/push-sounds", account.getPushSounds, { anyState: true }),
  route("PUT", "me/push-sounds", account.setPushSounds, { anyState: true }),
  // 214 The home-screen widget's token.
  route("POST", "me/widget-token", widgetToken),
  // 315 The watch's token.
  route("POST", "me/watch-token", watchToken),
  // 214 A new order's Live Activity on an iPhone: its push tokens.
  route("PUT", "me/live-activity", setLiveActivity, { anyState: true }),
  // 125 VIP: a call with the account manager.
  route("GET", "me/account-manager/slots", vip.listSlots),
  route("POST", "me/account-manager/calls", vip.requestCall),
  route("GET", "updates", account.listUpdates),
  route("POST", "updates/read", account.markUpdates),
  route("GET", "apps/:app_id", async (ctx, params) => {
    const { app } = sales.appScope(ctx, params.app_id);
    return { status: 200, body: account.appSummaryJson(ctx, app, await getPlans(ctx.deps.store)) };
  }),
  route("GET", "apps/:app_id/today", sales.today),
  route("GET", "apps/:app_id/orders", sales.listOrders),
  route("GET", "apps/:app_id/orders/:order_id", sales.getOrder),
  // 306 The order on paper: a PDF for the phone's print window.
  route("GET", "apps/:app_id/orders/:order_id/print", sales.printOneOrder),
  route("GET", "apps/:app_id/site-orders/:order_id/print", siteOrders.printSiteOrder),
  // 306 The gift cards to print, for every occasion.
  route("GET", "apps/:app_id/gift-cards", sales.listGiftCards),
  // 272 One of the website's WooCommerce orders (read-only).
  route("GET", "apps/:app_id/site-orders/:order_id", siteOrders.getSiteOrder),
  // 272.8 Its status changed on the website (processing, on hold, completed, cancelled).
  route("POST", "apps/:app_id/site-orders/:order_id/status", siteOrders.changeSiteOrder),
  route("POST", "apps/:app_id/orders/:order_id/status", sales.changeOrder),
  route("PUT", "apps/:app_id/orders/:order_id/shipment", sales.shipOne),
  route("POST", "apps/:app_id/orders/:order_id/stage", sales.setStage),
  route("POST", "apps/:app_id/orders/:order_id/refund-done", sales.markRefunded),
  route("GET", "apps/:app_id/delivery-slots", sales.stageSlots),
  route("POST", "apps/:app_id/orders/:order_id/refunds", sales.refund),
  route("GET", "apps/:app_id/appointments", sales.listAppointments),
  route("POST", "apps/:app_id/appointments/:appointment_id/status", sales.changeAppointment),
  route("GET", "apps/:app_id/appointments/:appointment_id/times", sales.listRescheduleTimes),
  route("POST", "apps/:app_id/appointments/:appointment_id/reschedule", sales.rescheduleOne),
  route("GET", "apps/:app_id/events", sales.listEvents),
  route("POST", "apps/:app_id/check-in", sales.checkInTicket),
  route("GET", "apps/:app_id/donations", sales.listDonations),
  route("GET", "apps/:app_id/products", catalog.listProducts),
  route("PATCH", "apps/:app_id/products/:product_id", catalog.updateProduct),
  route("GET", "apps/:app_id/courses", catalog.listCourses),
  route("PATCH", "apps/:app_id/courses/:course_id", catalog.updateCourse),
  route("POST", "apps/:app_id/courses/:course_id/topics/:topic_id/lessons", catalog.addLesson),
  route("GET", "apps/:app_id/articles", catalog.listArticles),
  route("PATCH", "apps/:app_id/articles/:article_id", catalog.updateArticle),
  route("GET", "apps/:app_id/listings", catalog.listListings),
  route("PATCH", "apps/:app_id/listings/:listing_id", catalog.updateListing),
  // 315 The contract with Yallapp: read and signed by the account's owner.
  route("GET", "contract", contract.getContract),
  route("POST", "contract/code", contract.sendContractCode),
  route("POST", "contract/verify", contract.checkContractCode),
  route("POST", "contract/sign", contract.signContractHere),
  // 315 The dashboard's pages inside the app, signed in (lib/in-app).
  route("GET", "apps/:app_id/pages", listOwnerPages),
  route("POST", "apps/:app_id/pages/open", openOwnerPage),
  // 315 Everything the app's type holds: cars, hotels, homes, courses…, and what its people send.
  route("GET", "apps/:app_id/content", content.listCollections),
  route("POST", "apps/:app_id/content-pictures", uploadPicture),
  route("GET", "apps/:app_id/content/:collection", content.listItems),
  route("POST", "apps/:app_id/content/:collection", content.createItem),
  route("PUT", "apps/:app_id/content/:collection", content.saveSingle),
  route("GET", "apps/:app_id/content/:collection/form", content.getForm),
  route("GET", "apps/:app_id/content/:collection/items/:item", content.getItem),
  route("PUT", "apps/:app_id/content/:collection/items/:item", content.updateItem),
  route("DELETE", "apps/:app_id/content/:collection/items/:item", content.deleteItem),
  route("POST", "apps/:app_id/content/:collection/items/:item/move", content.moveItem),
  route("POST", "apps/:app_id/content/:collection/items/:item/actions/:action", content.actOnItem),
  // 326 A list's or a form's own buttons, and files.
  route("POST", "apps/:app_id/content/:collection/actions/:action", content.actOnItem),
  route("GET", "apps/:app_id/content/:collection/items/:item/files/:file", content.getFile),
  route("GET", "apps/:app_id/content/:collection/files/:file", content.getFile),
  route("POST", "apps/:app_id/content-files", uploadFile),
  route("GET", "apps/:app_id/media", library.listMedia),
  route("POST", "apps/:app_id/media/uploads", library.startMediaUpload),
  route("POST", "apps/:app_id/media/uploads/:media_id/resume", library.resumeMediaUpload),
  route("POST", "apps/:app_id/media/uploads/:media_id/complete", library.completeMediaUpload),
  route("DELETE", "apps/:app_id/media/:media_id", library.deleteMediaFile),
  route("GET", "apps/:app_id/inquiries", library.listInquiries),
  route("GET", "apps/:app_id/inquiries/:inquiry_id", library.getInquiry),
  route("POST", "apps/:app_id/inquiries/:inquiry_id/replies", library.replyInquiry),
  // 63 Course questions and reviews, and a gym's members at the door.
  route("GET", "apps/:app_id/questions", community.listQuestions),
  route("GET", "apps/:app_id/questions/:question_id", community.getQuestion),
  route("POST", "apps/:app_id/questions/:question_id/answers", community.answerQuestion),
  route("GET", "apps/:app_id/reviews", community.listReviews),
  route("PATCH", "apps/:app_id/reviews/:review_id", community.updateReview),
  route("PUT", "apps/:app_id/reviews/:review_id/reply", community.replyReview),
  // 132 Replies under the ratings of food and marketplace orders and rides.
  route("PUT", "apps/:app_id/ratings/:source/:rating_id/reply", ratings.replyRating),
  route("DELETE", "apps/:app_id/ratings/:source/:rating_id/reply", ratings.deleteRatingReply),
  route("DELETE", "apps/:app_id/reviews/:review_id/reply", community.deleteReviewReply),
  // 212 A store's product reviews with photos, and who waits for what and saved what.
  route("GET", "apps/:app_id/product-reviews", productReviews.listProductReviews),
  route("PATCH", "apps/:app_id/product-reviews/:review_id", productReviews.updateProductReview),
  route("PUT", "apps/:app_id/product-reviews/:review_id/reply", productReviews.replyProductReview),
  route("DELETE", "apps/:app_id/product-reviews/:review_id/reply", productReviews.deleteProductReviewReply),
  route("GET", "apps/:app_id/shop-wishes", productReviews.shopWishes),
  route("GET", "apps/:app_id/members", members.listMembers),
  route("POST", "apps/:app_id/members/check-in", members.checkInMember),
  route("GET", "apps/:app_id/members/check-ins", members.listCheckIns),
  // 64 Frozen memberships; hiding a question or an answer.
  route("PUT", "apps/:app_id/members/:membership_id/freeze", members.freezeMember),
  route("DELETE", "apps/:app_id/members/:membership_id/freeze", members.unfreezeMember),
  route("PATCH", "apps/:app_id/questions/:question_id", community.updateQuestion),
  route("PATCH", "apps/:app_id/questions/:question_id/answers/:answer_id", community.updateAnswer),
  // 77 The app's chat.
  route("GET", "apps/:app_id/chat/conversations", chat.listConversations),
  route("DELETE", "apps/:app_id/chat/conversations/:conversation_id", chat.clearConversation),
  route("GET", "apps/:app_id/chat/conversations/:conversation_id/messages", chat.listMessages),
  route("POST", "apps/:app_id/chat/conversations/:conversation_id/messages", chat.sendMessage),
  route("POST", "apps/:app_id/chat/conversations/:conversation_id/read", chat.readConversation),
  route("POST", "apps/:app_id/chat/conversations/:conversation_id/keep", chat.keepConversation),
  route("POST", "apps/:app_id/chat/keep", chat.keepExpiring),
  route("DELETE", "apps/:app_id/chat/messages/:message_id", chat.deleteMessage),
  route("GET", "apps/:app_id/chat/reports", chat.listReports),
  route("POST", "apps/:app_id/chat/reports/:report_id/resolve", chat.resolveReport),
  route("PUT", "apps/:app_id/chat/members/:member_id/block", chat.blockMember),
  route("DELETE", "apps/:app_id/chat/members/:member_id/block", chat.blockMember),
  route("GET", "apps/:app_id/chat/settings", chat.getSettings),
  route("PATCH", "apps/:app_id/chat/settings", chat.updateSettings),
  route("GET", "apps/:app_id/users", library.listAppUsers),
  route("GET", "apps/:app_id/analytics", insights.analytics),
  route("GET", "apps/:app_id/notifications", insights.listNotifications),
  route("POST", "apps/:app_id/notifications", insights.sendNotification),
  route("GET", "apps/:app_id/notifications/scheduled", insights.listScheduled),
  route("POST", "apps/:app_id/notifications/scheduled", insights.schedule),
  route("PUT", "apps/:app_id/notifications/scheduled/:scheduled_id", insights.editScheduled),
  route("DELETE", "apps/:app_id/notifications/scheduled/:scheduled_id", insights.cancelScheduled),
  route("POST", "apps/:app_id/preview", insights.preview),
  route("GET", "apps/:app_id/builds", insights.builds),
  route("GET", "apps/:app_id/license", insights.license, { permission: "billing" }),
  // 125 The Studio apps' tools (each checks its area: appScope), Prime.
  route("GET", "apps/:app_id/food-orders", engines.listFoodOrders),
  route("GET", "apps/:app_id/food-orders/:food_order_id", engines.getFoodOrder),
  route("POST", "apps/:app_id/food-orders/:food_order_id/step", engines.stepFoodOrder),
  route("GET", "apps/:app_id/restaurants", engines.listRestaurants),
  route("POST", "apps/:app_id/restaurants/:restaurant_id/open", engines.openRestaurant),
  // 214 Pause the shop.
  route("GET", "apps/:app_id/pause", pause.getPause),
  route("PUT", "apps/:app_id/pause", pause.setPause),
  route("DELETE", "apps/:app_id/pause", pause.deletePause),
  // 214 The end-of-day summary the push opens.
  route("GET", "apps/:app_id/day-summary", getDaySummary),
  route("POST", "apps/:app_id/restaurants/:restaurant_id/end-delay", engines.endRestaurantDelay),
  route("GET", "apps/:app_id/shipments", engines.listShipments),
  route("GET", "apps/:app_id/shipments/:shipment_id", engines.getShipment),
  route("POST", "apps/:app_id/shipments/:shipment_id/assign", engines.assignOneShipment),
  route("POST", "apps/:app_id/shipments/:shipment_id/move", engines.moveOneShipment),
  route("GET", "apps/:app_id/couriers", engines.listCouriers),
  route("GET", "apps/:app_id/rides", engines.listRides),
  route("GET", "apps/:app_id/rides/:ride_id", engines.getRide),
  route("POST", "apps/:app_id/rides/:ride_id/assign", engines.assignOneRide),
  route("POST", "apps/:app_id/rides/:ride_id/cancel", engines.cancelOneRide),
  route("GET", "apps/:app_id/drivers", engines.listDrivers),
  // 310 A real estate company's agents.
  route("GET", "apps/:app_id/realty/day", realty.day),
  route("GET", "apps/:app_id/realty/clients", realty.listClients),
  route("POST", "apps/:app_id/realty/clients", realty.addClient),
  route("GET", "apps/:app_id/realty/clients/:lead_id", realty.getClient),
  route("POST", "apps/:app_id/realty/clients/:lead_id/contact", realty.contact),
  route("POST", "apps/:app_id/realty/clients/:lead_id/stage", realty.moveStage),
  route("POST", "apps/:app_id/realty/clients/:lead_id/unit", realty.takeUnit),
  route("POST", "apps/:app_id/realty/clients/:lead_id/agent", realty.giveTo),
  route("POST", "apps/:app_id/realty/clients/:lead_id/visits", realty.addVisit),
  route("POST", "apps/:app_id/realty/visits/:visit_id/status", realty.answerOneVisit),
  route("GET", "apps/:app_id/realty/projects", realtyOffice.listProjects),
  route("GET", "apps/:app_id/realty/units", realtyOffice.listUnits),
  route("GET", "apps/:app_id/realty/contracts", realtyOffice.listContracts),
  route("GET", "apps/:app_id/realty/contracts/:contract_id", realtyOffice.getContract),
  route("GET", "apps/:app_id/realty/report", realtyOffice.report),
  // 310.9 The office changed from the phone.
  route("POST", "apps/:app_id/realty/photos", realtyEdit.addPhoto),
  route("POST", "apps/:app_id/realty/projects", realtyEdit.addProject),
  route("GET", "apps/:app_id/realty/projects/:project_id", realtyEdit.getProject),
  route("PATCH", "apps/:app_id/realty/projects/:project_id", realtyEdit.editProject),
  route("DELETE", "apps/:app_id/realty/projects/:project_id", realtyEdit.removeProject),
  route("POST", "apps/:app_id/realty/projects/:project_id/status", realtyEdit.showProject),
  route("PUT", "apps/:app_id/realty/projects/:project_id/models", realtyEdit.editModels),
  route("POST", "apps/:app_id/realty/projects/:project_id/units", realtyEdit.makeUnits),
  route("POST", "apps/:app_id/realty/units", realtyEdit.addUnit),
  route("GET", "apps/:app_id/realty/units/:unit_id", realtyEdit.getUnit),
  route("PATCH", "apps/:app_id/realty/units/:unit_id", realtyEdit.editUnit),
  route("DELETE", "apps/:app_id/realty/units/:unit_id", realtyEdit.removeUnit),
  route("GET", "apps/:app_id/realty/clients/:lead_id/form", realtyEdit.clientForm),
  route("PATCH", "apps/:app_id/realty/clients/:lead_id", realtyEdit.editClient),
  route("DELETE", "apps/:app_id/realty/clients/:lead_id", realtyEdit.deleteClient),
  route("GET", "apps/:app_id/realty/clients/:lead_id/contract", realtyEdit.contractStart),
  route("POST", "apps/:app_id/realty/clients/:lead_id/contract", realtyEdit.writeContract),
  route("GET", "apps/:app_id/realty/contracts/:contract_id/form", realtyEdit.contractForm),
  route("PATCH", "apps/:app_id/realty/contracts/:contract_id", realtyEdit.rewriteContract),
  route("POST", "apps/:app_id/realty/contracts/:contract_id/step", realtyEdit.stepContract),
  route("POST", "apps/:app_id/realty/contracts/:contract_id/payments/:payment_id", realtyEdit.markPayment),
  route("GET", "apps/:app_id/market/orders", market.listMarketOrders),
  route("GET", "apps/:app_id/market/orders/:market_order_id", market.getMarketOrder),
  route("GET", "apps/:app_id/market/complaints", market.listComplaints),
  route("GET", "apps/:app_id/market/complaints/:complaint_id", market.getComplaint),
  route("POST", "apps/:app_id/market/complaints/:complaint_id/reply", market.replyComplaint),
  route("POST", "apps/:app_id/market/complaints/:complaint_id/decide", market.decideOneComplaint),
  route("GET", "apps/:app_id/market/vendors", market.listVendors),
  // 289 A store's boutiques and each one's monthly statement.
  route("GET", "apps/:app_id/boutiques", boutiques.listOwnerBoutiques),
  route("POST", "apps/:app_id/boutiques", boutiques.createOwnerBoutique),
  route("PATCH", "apps/:app_id/boutiques/:vendor_id", boutiques.updateOwnerBoutique),
  route("GET", "apps/:app_id/boutiques/:vendor_id/statement", boutiques.ownerBoutiqueStatement),
  // 210 The shop's custom-order requests.
  route("GET", "apps/:app_id/requests", requests.listRequests),
  route("GET", "apps/:app_id/requests/:request_id", requests.getRequest),
  route("POST", "apps/:app_id/requests/:request_id/answer", requests.answerRequest),
  route("GET", "apps/:app_id/school/today", school.getSchoolToday),
  route("GET", "apps/:app_id/school/excuses", school.listExcuses),
  route("GET", "apps/:app_id/school/excuses/:excuse_id", school.getExcuse),
  route("POST", "apps/:app_id/school/excuses/:excuse_id/answer", school.answerOneExcuse),
  route("GET", "apps/:app_id/school/reports", school.listTeacherReports),
  route("GET", "apps/:app_id/school/reports/:school_report_id", school.getTeacherReport),
  route("POST", "apps/:app_id/school/reports/:school_report_id/review", school.reviewTeacherReport),
  route("GET", "apps/:app_id/school/leave", school.listLeave),
  route("POST", "apps/:app_id/school/leave/:leave_id/answer", school.answerOneLeave),
  route("GET", "apps/:app_id/prime/insights", prime.getPrimeInsights),
  route("GET", "apps/:app_id/prime/alerts", prime.getPrimeAlerts),
  route("PUT", "apps/:app_id/prime/alerts", prime.setPrimeAlerts),
  // 132 Prime's second set: customers, products, reviews, the weekly report, quick actions.
  route("GET", "apps/:app_id/prime/customers", primePlus.getPrimeCustomers),
  route("GET", "apps/:app_id/prime/products", primePlus.getPrimeProducts),
  route("GET", "apps/:app_id/prime/reviews", primePlus.getPrimeReviews),
  route("GET", "apps/:app_id/prime/weekly-report", primePlus.getWeeklyReport),
  route("PUT", "apps/:app_id/prime/weekly-report", primePlus.setWeeklyReport),
  route("POST", "apps/:app_id/prime/coupons", primePlus.createCoupon),
  route("POST", "apps/:app_id/prime/flash-sales", primePlus.createFlashSale),
  route("GET", "apps/:app_id/prime/delivery-slots", primePlus.getDeliverySlots),
  route("PUT", "apps/:app_id/prime/delivery-slots/:slot_id", primePlus.setSlotClosed),
  route("PUT", "apps/:app_id/restaurants/:restaurant_id/busy", primePlus.setRestaurantBusy),
  // 60 The owner's team.
  route("GET", "team", team.getTeam, { permission: "team" }),
  route("POST", "team/invitations", team.invite, { permission: "team" }),
  route("POST", "team/invitations/:invitation_id/resend", team.resend, { permission: "team" }),
  route("DELETE", "team/invitations/:invitation_id", team.cancel, { permission: "team" }),
  route("PATCH", "team/members/:user_id", team.update, { permission: "team" }),
  route("DELETE", "team/members/:user_id", team.remove, { permission: "team" }),
];

/** Paths that answer without a token. */
async function open(deps: OwnerDeps, req: OwnerRequest): Promise<OwnerResult | null> {
  const path = req.path.join("/");
  if (path === "auth/sign-in" && req.method === "POST") return signIn(deps, req);
  if (path === "auth/refresh" && req.method === "POST") return refresh(deps, req);
  if (path === "auth/password-reset" && req.method === "GET") {
    return { status: 200, body: { url: `${deps.baseUrl}${localePath(ownerLang(null, acceptedLang(req.acceptLanguage)), "/forgot-password")}` } };
  }
  if (path === "auth/sign-in" || path === "auth/refresh" || path === "auth/password-reset") throw new OwnerError(405, "method_not_allowed", "The request isn't valid.");
  // 214 The home-screen widget, with its own token.
  if (path === "widget" && req.method === "GET") return widgetBody(deps, req);
  if (path === "widget") throw new OwnerError(405, "method_not_allowed", "The request isn't valid.");
  // 315 The watch, with its own token too.
  if (req.path[0] === "watch") return handleWatch(deps, req);
  return null;
}

export async function handleOwner(deps: OwnerDeps, req: OwnerRequest): Promise<OwnerResult> {
  // Before sign-in, the request's language; after it, the person's.
  let k = knownTranslator(ownerLang(null, acceptedLang(req.acceptLanguage)));
  try {
    // 301 Yallapp's own team, with its own tokens and roles (lib/staff/api).
    if (req.path[0] === "staff") return await handleStaff(deps, { ...req, path: req.path.slice(1) });
    const answered = await open(deps, req);
    if (answered) return answered;
    const found = match(ROUTES, req.method, req.path);
    if (found === 404) throw new OwnerError(404, "not_found", "Not found.");
    if (found === 405) throw new OwnerError(405, "method_not_allowed", "The request isn't valid.");
    const ctx = await authenticateRequest(deps, req);
    k = ctx.k;
    if (!found.route.anyState) account.requireActive(ctx);
    // 79.3 Every path with an app answers only for the person's own apps (another client's is 404, as one that doesn't exist).
    const appId = found.params.app_id;
    if (appId && !ctx.apps.some((a) => a.id === appId)) throw notFound();
    // 60 What the route needs, on its app when it has one.
    const permission = found.route.permission;
    if (permission && !teamCan(ctx.access, permission, appId)) throw notAllowed();
    // 175 Amounts written in the person's language ("1,234.50 د.م." in Arabic), as the dashboard writes them.
    return await inMoneyLang(ctx.lang, () => found.route.handler(ctx, found.params));
  } catch (error) {
    if (error instanceof OwnerError) return errorBody(error, k);
    throw error;
  }
}
