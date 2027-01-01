import { can, type AdminPermission } from "../../admin/permissions";
import { assetLink } from "../../owner/catalog";
import * as engine from "../../owner/content/engine";
import { forgetUploads, keepFile, keepPicture, waitingUploads, type Place } from "../../owner/content/pictures";
import type { OwnerResult } from "../../owner/http";
import type { StaffContext } from "../api/http";
import { ADMIN_COLLECTIONS, ADMIN_SAYS } from "./collections";
import { ADMIN_GROUPS } from "./groups";
import { runAdminAction } from "./run";
import { sayer } from "./says";
import type { AdminContent } from "./types";

/** 326 `/staff/content…` (docs/api/owner.yaml): the whole admin, read and changed from the phone with its own screens. */

type AdminHost = engine.Host<AdminContent, AdminPermission, StaffContext>;

/** Never another person's upload. */
const placeOf = (ctx: StaffContext): Place => ({ key: `team-${ctx.user.id}`, who: ctx.user.id, store: ctx.deps.store, now: ctx.deps.now });

export function adminContent(ctx: StaffContext): AdminContent {
  return {
    staff: ctx,
    role: ctx.role,
    may: (permission) => can(ctx.role, permission),
    store: ctx.deps.store,
    now: ctx.deps.now,
    lang: ctx.lang,
    k: sayer(ctx.lang, ADMIN_SAYS, ctx.k),
    w: (english, arabic, turkish) => (ctx.lang === "ar" ? arabic : ctx.lang === "tr" ? turkish : english),
    parent: null,
    asset: (id) => assetLink(ctx.deps.baseUrl, id),
    link: (path) => `${ctx.deps.baseUrl}${path}`,
    picked: {},
  };
}

function hostOf(ctx: StaffContext): AdminHost {
  const place = placeOf(ctx);
  return {
    who: ctx,
    req: ctx.req,
    c: adminContent(ctx),
    collections: ADMIN_COLLECTIONS,
    may: (permission) => can(ctx.role, permission),
    closed: false,
    run: (action, data) => runAdminAction(ctx, action, data),
    waiting: (ids) => waitingUploads(place, ids),
    forget: (ids) => forgetUploads(place, ids),
    fresh: async (c) => c,
  };
}

const on = (run: (h: AdminHost, params: Record<string, string>) => Promise<OwnerResult>) => (ctx: StaffContext, params: Record<string, string>) => run(hostOf(ctx), params);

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
