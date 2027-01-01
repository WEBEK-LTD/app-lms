import type { Handler } from "../http";

/**
 * 326 The collections bring most of the site's code with them: they are read
 * when one is asked for, so the other paths, and the pages that share a
 * little with them, stay light.
 */
type Content = typeof import("./service");
const on =
  (name: { [K in keyof Content]: Content[K] extends Handler ? K : never }[keyof Content]): Handler =>
  async (ctx, params) =>
    (await import("./service"))[name](ctx, params);
type Pictures = typeof import("./pictures");
const sent =
  (name: "uploadPicture" | "uploadFile"): Handler =>
  async (ctx, params) =>
    ((await import("./pictures")) as Pictures)[name](ctx, params);

/** 315, 326 The paths of an app's content, after `apps/:app_id/`: the owner's (lib/owner/service.ts), and the team's on a client's app (lib/staff/content/as-client.ts). */
export const CONTENT_ROUTES: readonly (readonly [method: string, path: string, handler: Handler])[] = [
  ["GET", "content", on("listCollections")],
  ["POST", "content-pictures", sent("uploadPicture")],
  ["POST", "content-files", sent("uploadFile")],
  ["GET", "content/:collection", on("listItems")],
  ["POST", "content/:collection", on("createItem")],
  ["PUT", "content/:collection", on("saveSingle")],
  ["GET", "content/:collection/form", on("getForm")],
  ["POST", "content/:collection/actions/:action", on("actOnItem")],
  ["GET", "content/:collection/files/:file", on("getFile")],
  ["GET", "content/:collection/items/:item", on("getItem")],
  ["PUT", "content/:collection/items/:item", on("updateItem")],
  ["DELETE", "content/:collection/items/:item", on("deleteItem")],
  ["POST", "content/:collection/items/:item/move", on("moveItem")],
  ["POST", "content/:collection/items/:item/actions/:action", on("actOnItem")],
  ["GET", "content/:collection/items/:item/files/:file", on("getFile")],
];
