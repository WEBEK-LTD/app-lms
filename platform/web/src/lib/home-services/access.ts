import "server-only";
import { redirect } from "next/navigation";
import { appZone } from "../analytics/zone";
import { clientFor, contextCan, mayUseDashboard, requireClient, type ClientContext } from "../auth/session";
import { getStore } from "../data";
import type { App } from "../data/types";
import { appUrl } from "../env";
import { getMediaStorage } from "../media/storage";
import { PICTURE_CDN_SECONDS, fileUrl } from "../media/files";
import type { TeamPermission } from "../team/permissions";
import { startingHsSettings } from "./settings";
import { getHomeServicesStore } from "./store/server";
import type { HsPicture } from "./types";
import { pictureUrl } from "./views";

export const isHomeServices = (app: App | null): app is App => app?.connector?.kind === "home_services";

export async function settingsOf(app: Pick<App, "id" | "catalogSettings" | "timeZone" | "clientId">) {
  return (await (await getHomeServicesStore()).getSettings(app.id)) ?? startingHsSettings(app, await appZone(await getStore(), app));
}

/** Who works on the company's pages now, and on which app. */
export interface HsDesk {
  context: ClientContext & { app: App };
  app: App;
  /** May change the company's money and settings. */
  settings: boolean;
}
const deskOf = (context: ClientContext & { app: App }): HsDesk => ({ context, app: context.app, settings: contextCan(context, "settings") });

/** For a page: null on another type of app. */
export async function hsPage(permission: TeamPermission): Promise<HsDesk | null> {
  const context = await requireClient(permission);
  return isHomeServices(context.app) ? deskOf(context as ClientContext & { app: App }) : null;
}

/** For an action: everyone who may not is sent away. */
export async function hsAction(permission: TeamPermission): Promise<HsDesk> {
  const context = await clientFor(permission);
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!isHomeServices(context.app)) redirect("/dashboard");
  return deskOf(context as ClientContext & { app: App });
}

/** A picture's address on the company's pages. */
export const hsPictureUrl = (picture: HsPicture | null) => pictureUrl({ assetUrl: (id) => `/api/v1/assets/${id}`, baseUrl: appUrl() }, picture);

/** A professional's papers, each opened by a link signed for an hour; null for one that is gone. */
export async function paperLinks(app: Pick<App, "id">, papers: { name: string; file: HsPicture }[]): Promise<{ name: string; url: string | null }[]> {
  const storage = getMediaStorage();
  const store = await getStore();
  return Promise.all(
    papers.map(async ({ name, file }) => {
      const row = "media" in file ? await store.getMediaFile(app.id, file.media) : null;
      return { name, url: storage && row?.status === "ready" ? fileUrl(storage, row, { ttlSeconds: PICTURE_CDN_SECONDS }).url : null };
    }),
  );
}
