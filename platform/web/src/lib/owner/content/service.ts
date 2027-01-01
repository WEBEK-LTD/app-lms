import type { OwnerContext, OwnerResult } from "../http";
import type { App } from "../../data/types";
import type { TeamPermission } from "../../team/permissions";
import { teamCan } from "../../team/permissions";
import { assetLink } from "../catalog";
import { appScope } from "../sales";
import { COLLECTIONS } from "./collections";
import * as engine from "./engine";
import { collectionsOf } from "./has";
import { forgetUploads, ownerPlace, waitingUploads } from "./pictures";
import { runAction } from "./run";
import type { Content } from "./types";

/**
 * 315 `/apps/{app_id}/content…` (docs/api/owner.yaml): what the app holds and
 * what its people send, by collection (collections/), for a phone that draws
 * any of them. The person's permission is the dashboard page's; the changes
 * run the dashboard's own actions, which check it once more.
 */

type OwnerHost = engine.Host<Content, TeamPermission, OwnerContext>;

function hostOf(owner: OwnerContext, app: App): OwnerHost {
  const c: Content = {
    owner,
    app,
    store: owner.deps.store,
    now: owner.deps.now,
    lang: owner.lang,
    t: owner.t,
    tk: (key) => owner.t(key as Parameters<typeof owner.t>[0]),
    k: owner.k,
    parent: null,
    asset: (id) => assetLink(owner.deps.baseUrl, id),
    link: (path) => `${owner.deps.baseUrl}${path}`,
    picked: {},
  };
  const place = ownerPlace(owner);
  return {
    who: owner,
    req: owner.req,
    c,
    collections: COLLECTIONS.filter((x) => x.has?.(app) ?? true),
    may: (permission) => teamCan(owner.access, permission, app.id),
    closed: app.movedAt !== null && app.movedAt !== undefined,
    run: (action, data) => runAction(owner, app, action, data),
    waiting: (ids) => waitingUploads(place, ids),
    forget: (ids) => forgetUploads(place, ids),
    // An action may have changed the app's row (courses and services live there).
    fresh: async (old) => ({ ...old, app: (await old.store.getAppById(app.id)) ?? old.app }),
  };
}

const on = (run: (h: OwnerHost, params: Record<string, string>) => Promise<OwnerResult>) => (ctx: OwnerContext, params: Record<string, string>) => run(hostOf(ctx, appScope(ctx, params.app_id).app), params);

/** What the app has, for the person: the phone's menu. */
export const listCollections = on(async (h) => ({ status: 200, body: { items: await engine.menuOf(h, collectionsOf(h.who, h.c.app)) } }));
export const listItems = on(engine.listItems);
export const getItem = on(engine.getItem);
export const getForm = on(engine.getForm);
export const createItem = on(engine.createItem);
export const updateItem = on(engine.updateItem);
export const saveSingle = on(engine.saveSingle);
export const deleteItem = on(engine.deleteItem);
export const actOnItem = on(engine.act);
export const moveItem = on(engine.moveItem);
export const getFile = on(engine.getFile);
