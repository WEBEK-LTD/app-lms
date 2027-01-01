import type { Handler } from "../http";
import { uploadFile, uploadPicture } from "./pictures";
import * as content from "./service";

/** 315, 326 The paths of an app's content, after `apps/:app_id/`: the owner's (lib/owner/service.ts), and the team's on a client's app (lib/staff/content/as-client.ts). */
export const CONTENT_ROUTES: readonly (readonly [method: string, path: string, handler: Handler])[] = [
  ["GET", "content", content.listCollections],
  ["POST", "content-pictures", uploadPicture],
  ["POST", "content-files", uploadFile],
  ["GET", "content/:collection", content.listItems],
  ["POST", "content/:collection", content.createItem],
  ["PUT", "content/:collection", content.saveSingle],
  ["GET", "content/:collection/form", content.getForm],
  ["POST", "content/:collection/actions/:action", content.actOnItem],
  ["GET", "content/:collection/files/:file", content.getFile],
  ["GET", "content/:collection/items/:item", content.getItem],
  ["PUT", "content/:collection/items/:item", content.updateItem],
  ["DELETE", "content/:collection/items/:item", content.deleteItem],
  ["POST", "content/:collection/items/:item/move", content.moveItem],
  ["POST", "content/:collection/items/:item/actions/:action", content.actOnItem],
  ["GET", "content/:collection/items/:item/files/:file", content.getFile],
];
