import { can, type AdminPermission } from "../../admin/permissions";
import { assetLink } from "../../owner/catalog";
import * as engine from "../../owner/content/engine";
import { forgetUploads, keepFile, keepPicture, waitingUploads, type Place } from "../../owner/content/pictures";
import { OwnerError, type OwnerResult } from "../../owner/http";
import { roleRefuses, type StaffContext } from "../api/http";
import { ADMIN_AREAS, ADMIN_COLLECTIONS, ADMIN_SAYS } from "./collections";
import { ADMIN_GROUPS } from "./groups";
import { runAdminAction } from "./run";
import { sayer } from "./says";
import type { AdminContent } from "./types";

/** 326 `/staff/content…` (docs/api/owner.yaml): the whole admin, read and changed from the phone with its own screens. */

type AdminHost = engine.Host<AdminContent, AdminPermission, StaffContext>;

/** Never another person's upload. */
const placeOf = (ctx: StaffContext): Place => ({ key: `team-${ctx.user.id}`, who: ctx.user.id, store: ctx.deps.store, now: ctx.deps.now });

export function adminContent(ctx: StaffContext, collection?: string): AdminContent {
  return {
    staff: ctx,
    role: ctx.role,
    may: (permission) => can(ctx.role, permission),
    store: ctx.deps.store,
    now: ctx.deps.now,
    lang: ctx.lang,
    // Its own area's words for it first.
    k: sayer(ctx.lang, ADMIN_AREAS.find((a) => a.collections.some((x) => x.id === collection))?.says ?? [], sayer(ctx.lang, ADMIN_SAYS, ctx.k)),
    w: (english, arabic, turkish) => (ctx.lang === "ar" ? arabic : ctx.lang === "tr" ? turkish : english),
    parent: null,
    asset: (id) => assetLink(ctx.deps.baseUrl, id),
    link: (path) => `${ctx.deps.baseUrl}${path}`,
    picked: {},
  };
}

function hostOf(ctx: StaffContext, collection?: string): AdminHost {
  const place = placeOf(ctx);
  return {
    who: ctx,
    req: ctx.req,
    c: adminContent(ctx, collection),
    collections: ADMIN_COLLECTIONS,
    may: (permission) => can(ctx.role, permission),
    closed: false,
    run: (action, data) => runAdminAction(ctx, action, data),
    waiting: (ids) => waitingUploads(place, ids),
    forget: (ids) => forgetUploads(place, ids),
    fresh: async (c) => c,
  };
}

const on = (run: (h: AdminHost, params: Record<string, string>) => Promise<OwnerResult>) => async (ctx: StaffContext, params: Record<string, string>) => {
  const h = hostOf(ctx, params.collection);
  try {
    return await run(h, params);
  } catch (error) {
    if (!(error instanceof OwnerError)) throw error;
    // The team's own words for it, and the admin's in the person's language.
    if (error.code === "not_allowed") throw roleRefuses();
    throw new OwnerError(error.status, error.code, h.c.k(error.english), { ...error.extra, ...(error.extra.errors ? { errors: Object.fromEntries(Object.entries(error.extra.errors).map(([name, text]) => [name, h.c.k(text)])) } : {}) });
  }
};

/** The admin's menu, in its groups. */
export const listCollections = on(async (h) => {
  const items = await engine.menuOf(h, ADMIN_COLLECTIONS);
  return { status: 200, body: { groups: ADMIN_GROUPS.map((g) => ({ id: g.id, label: h.c.w(g.label[0], g.label[1], g.label[2]) })).filter((g) => items.some((i) => i.group === g.id)), items } };
});
export const listItems = on(engine.listItems);
export const getItem = on(engine.getItem);
export const getForm = on(engine.getForm);
export const createItem = on(engine.createItem);
export const updateItem = on(engine.updateItem);
export const saveSingle = on(engine.saveSingle);
export const deleteItem = on(engine.deleteItem);
export const act = on(engine.act);
export const moveItem = on(engine.moveItem);
export const getFile = on(engine.getFile);
export const uploadPicture = async (ctx: StaffContext) => keepPicture(placeOf(ctx), ctx.req.body);
export const uploadFile = async (ctx: StaffContext) => keepFile(placeOf(ctx), ctx.req.body);
