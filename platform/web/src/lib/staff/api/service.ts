import { can } from "../../admin/permissions";
import { errorBody, notFound, OwnerError, type OwnerDeps, type OwnerRequest, type OwnerResult } from "../../owner/http";
import { acceptedLang, ownerLang } from "../../owner/lang";
import { listAdminPages, openAdminPage } from "../../in-app/pages";
import { roleRefuses, staffRoute, type StaffContext, type StaffRoute } from "./http";
import { AS_CLIENT_ROUTES } from "../content/as-client";
import { listContracts } from "./contracts";
import * as mail from "./mail";
import * as session from "./session";
import * as work from "./work";

/** 326 Read when asked for: the admin's collections bring most of the site's code with them. */
type Content = typeof import("../content/service");
type ContentHandler = (ctx: StaffContext, params: Record<string, string>) => Promise<OwnerResult>;
const content =
  (name: { [K in keyof Content]: Content[K] extends ContentHandler ? K : never }[keyof Content]): ContentHandler =>
  async (ctx, params) =>
    (await import("../content/service"))[name](ctx, params);

/**
 * 301 `/api/owner/v1/staff/…`: Yallapp's own team in Yallapp Business. Only
 * the team's own tokens open it (never an owner's), and each path asks for
 * the role's permission, as the admin's pages do.
 */
export const STAFF_ROUTES: StaffRoute[] = [
  staffRoute("GET", "me", session.getMe),
  staffRoute("PUT", "language", session.setLanguage),
  staffRoute("POST", "sign-out", session.signOut),
  staffRoute("GET", "devices", session.listDevices),
  staffRoute("DELETE", "devices/:device_id", session.signOutDevice),
  staffRoute("PUT", "push-token", session.setPushToken),
  staffRoute("DELETE", "push-token", session.deletePushToken),
  staffRoute("GET", "push-settings", session.getPushSettings),
  staffRoute("PUT", "push-settings", session.setPushSettings),

  // 315 Every page of the admin, inside the app (lib/in-app).
  staffRoute("GET", "pages", listAdminPages),
  staffRoute("POST", "pages/open", openAdminPage),

  // 326 The whole admin with the phone's own screens (lib/staff/content): each collection asks for its page's permission.
  staffRoute("GET", "content", content("listCollections")),
  staffRoute("POST", "content-pictures", content("uploadPicture")),
  staffRoute("POST", "content-files", content("uploadFile")),
  staffRoute("GET", "content/:collection", content("listItems")),
  staffRoute("POST", "content/:collection", content("createItem")),
  staffRoute("PUT", "content/:collection", content("saveSingle")),
  staffRoute("GET", "content/:collection/form", content("getForm")),
  staffRoute("POST", "content/:collection/actions/:action", content("act")),
  staffRoute("GET", "content/:collection/files/:file", content("getFile")),
  staffRoute("GET", "content/:collection/items/:item", content("getItem")),
  staffRoute("PUT", "content/:collection/items/:item", content("updateItem")),
  staffRoute("DELETE", "content/:collection/items/:item", content("deleteItem")),
  staffRoute("POST", "content/:collection/items/:item/move", content("moveItem")),
  staffRoute("POST", "content/:collection/items/:item/actions/:action", content("act")),
  staffRoute("GET", "content/:collection/items/:item/files/:file", content("getFile")),

  // 326 A client's app, as the client has it.
  ...AS_CLIENT_ROUTES,

  staffRoute("GET", "home", work.getHome),
  staffRoute("GET", "clients", work.listClients),
  staffRoute("GET", "clients/:client_id", work.getClient),
  staffRoute("GET", "payments", work.listPayments),
  staffRoute("GET", "builds", work.listBuilds),
  staffRoute("POST", "builds/:build_id/close", work.closeBuild, "builds.manage"),
  staffRoute("GET", "publishing", work.listPublishing),
  staffRoute("GET", "publishing/:app_id", work.getPublishing),
  staffRoute("PUT", "publishing/:app_id/notes", work.setPublishingNotes, "publishing.manage"),
  // 315 Who signed their contract and who didn't.
  staffRoute("GET", "contracts", listContracts),
  staffRoute("GET", "alerts", work.listAlerts),
  staffRoute("POST", "alerts/:alert_id/done", work.closeAlert, "builds.manage"),
  staffRoute("GET", "calls", work.listCalls),
  staffRoute("POST", "calls/:call_id", work.stepCall, "clients.edit"),
  staffRoute("GET", "reviews", work.listReviews),
  staffRoute("PUT", "reviews/:review_id", work.setReview, "marketing.edit"),

  staffRoute("GET", "mail/mailboxes", mail.listMine),
  staffRoute("POST", "mail/mailboxes", mail.createOne),
  staffRoute("GET", "mail/mailboxes/:mailbox_id", mail.getMailbox),
  staffRoute("PATCH", "mail/mailboxes/:mailbox_id", mail.changeOne),
  staffRoute("DELETE", "mail/mailboxes/:mailbox_id", mail.removeOne),
  staffRoute("PUT", "mail/mailboxes/:mailbox_id/people", mail.setPeople, "mailboxes.manage"),
  staffRoute("GET", "mail/manage", mail.manageMailboxes, "mailboxes.manage"),
  staffRoute("POST", "mail/test", mail.testOne),
  staffRoute("POST", "mail/check", mail.checkNow),
  staffRoute("GET", "mail/threads", mail.listThreads),
  staffRoute("GET", "mail/threads/:thread_id", mail.getThread),
  staffRoute("GET", "mail/threads/:thread_id/people", mail.listReaders),
  staffRoute("POST", "mail/threads/:thread_id/read", mail.readThread),
  staffRoute("POST", "mail/threads/:thread_id/move", mail.moveOne),
  staffRoute("PUT", "mail/threads/:thread_id/assign", mail.assignOne),
  staffRoute("GET", "mail/messages/:message_id/html", mail.messageHtml),
  staffRoute("GET", "mail/messages/:message_id/attachments/:part", mail.getAttachment),
  staffRoute("GET", "mail/messages/:message_id/attachments/:part/link", mail.attachmentLink),
  staffRoute("POST", "mail/send", mail.sendOne),
  staffRoute("GET", "mail/drafts", mail.listDrafts),
  staffRoute("PUT", "mail/drafts/:draft_id", mail.saveDraft),
  staffRoute("DELETE", "mail/drafts/:draft_id", mail.removeDraft),
  staffRoute("GET", "mail/templates", mail.listTemplates),
  staffRoute("POST", "mail/templates", mail.saveTemplate, "mail.reply"),
  staffRoute("PUT", "mail/templates/:template_id", mail.saveTemplate, "mail.reply"),
  staffRoute("DELETE", "mail/templates/:template_id", mail.removeTemplate, "mail.reply"),
];

function find(method: string, path: string[]): { route: StaffRoute; params: Record<string, string> } {
  let other = false;
  for (const route of STAFF_ROUTES) {
    if (route.pattern.length !== path.length || !route.pattern.every((p, i) => p.startsWith(":") || p === path[i])) continue;
    if (route.method === method) return { route, params: Object.fromEntries(route.pattern.flatMap((p, i) => (p.startsWith(":") ? [[p.slice(1), path[i]!]] : []))) };
    other = true;
  }
  throw other ? new OwnerError(405, "method_not_allowed", "The request isn't valid.") : notFound();
}

/** Answers a request under `staff/` (`req.path` without it). */
export async function handleStaff(deps: OwnerDeps, req: OwnerRequest): Promise<OwnerResult> {
  let k = session.translatorFor(ownerLang(null, acceptedLang(req.acceptLanguage)));
  try {
    const staff = deps.staff;
    if (!staff) throw notFound();
    if (req.path.join("/") === "refresh" && req.method === "POST") return await session.refreshStaff(deps, staff, req);
    if (req.path.join("/") === "file" && req.method === "GET") return await mail.openFile(deps, staff, req);
    const { route, params } = find(req.method, req.path);
    const ctx = await session.authenticateStaff(deps, staff, req);
    k = ctx.k;
    if (!can(ctx.role, route.permission)) throw roleRefuses();
    return await route.handler(ctx, params);
  } catch (error) {
    if (error instanceof OwnerError) return errorBody(error, k);
    throw error;
  }
}
