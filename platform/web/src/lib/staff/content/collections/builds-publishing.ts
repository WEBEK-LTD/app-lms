import type { AdminArea } from "../types";
import { builds, buildsSays, fileRequests } from "./builds-queue";
import { customAppImages, customAppKitTexts } from "./custom-apps-kit";
import { customAppClients, customAppLooks, customApps, customAppsSays, customAppUses } from "./custom-apps-list";
import { publishingAccounts } from "./publishing-accounts";
import { publishing, publishingCourier, publishingVersions } from "./publishing-list";
import { publishingSays } from "./publishing-words";

/** 326 Admin › Build queue, File requests, Custom apps, Publishing, and Settings › Publishing accounts. */
export const buildsPublishingArea: AdminArea = {
  collections: [builds, fileRequests, customApps, customAppUses, customAppClients, customAppLooks, customAppKitTexts, customAppImages, publishing, publishingVersions, publishingCourier, publishingAccounts],
  says: [...buildsSays, ...publishingSays, ...customAppsSays],
  pages: { builds: "builds", "file-requests": "file-requests", "custom-apps": "custom-apps", "custom-apps/[id]/kit": "custom-app-kit", publishing: "publishing", "settings/publishing-accounts": "publishing-accounts" },
};
