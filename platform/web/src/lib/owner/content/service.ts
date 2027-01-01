import type { OwnerContext, OwnerResult } from "../http";
import type { App } from "../../data/types";
import type { TeamPermission } from "../../team/permissions";
import { teamCan } from "../../team/permissions";
import { usersLabelOf } from "../../app/kinds";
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

/** 1.0.10 and older. The version is the one it signed in with: an app that says `v` is newer whatever it was. */
function before326(version: string | null): boolean {
  const [major = 0, minor = 0, patch = 0] = (version ?? "").split(".").map((n) => Number.parseInt(n, 10) || 0);
  return version !== null && (major * 1_000_000 + minor * 1000 + patch) < 1_000_011;
}

function hostOf(owner: OwnerContext, app: App): OwnerHost {
  const body = owner.req.body && typeof owner.req.body === "object" ? (owner.req.body as { v?: unknown }) : {};
  // What it sends says it in the body.
  const old = owner.req.query.get("v") === null && body.v === undefined && before326(owner.device.appVersion);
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
    old,
  };
  const place = ownerPlace(owner);
  return {
    who: owner,
    req: owner.req,
    c,
    collections: COLLECTIONS.filter((x) => x.has?.(app) ?? true),
    may: (permission) => teamCan(owner.access, permission, app.id),
    old,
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
export const listCollections = on(async (h) => {
  const items = await engine.menuOf(h, collectionsOf(h.who, h.c.app));
  const { c } = h;
  // 326 The dashboard's own groups; the phone has words of its own for the first three (an app from before knows only those).
  const groups = [
    { id: "content", label: "" },
    { id: "requests", label: "" },
    { id: "settings", label: "" },
    { id: "app", label: c.t("studio.groupApp") },
    { id: "people", label: c.k(usersLabelOf(c.app)) },
    { id: "publishing", label: c.t("studio.groupPublish") },
    { id: "account", label: c.t("nav.account") },
  ];
  return { status: 200, body: { groups: groups.filter((g) => items.some((i) => i.group === g.id)), items } };
});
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
