import type { AdminArea, AdminCollection, Says } from "../types";
import { homeArea } from "./home";
import { analyticsArea } from "./analytics";
import { clientsArea } from "./clients";
import { clientToolsArea } from "./client-tools";
import { contractsCallsArea } from "./contracts-calls";
import { buildsPublishingArea } from "./builds-publishing";
import { agenciesArea } from "./agencies";
import { plansArea } from "./plans";
import { salesArea } from "./sales";
import { couponsArea } from "./coupons";
import { occasionsArea } from "./occasions";
import { marketArea } from "./market";
import { releasesArea } from "./releases";
import { campaignsArea } from "./campaigns";
import { messagesArea } from "./messages";
import { websiteArea } from "./website";
import { siteEditorArea } from "./site-editor";
import { seoArea } from "./seo";
import { seoSettingsArea } from "./seo-settings";
import { settingsArea } from "./settings";
import { platformArea } from "./platform";

/** 326 Every area of the admin, in the menu's order. */
export const ADMIN_AREAS: AdminArea[] = [homeArea, analyticsArea, clientsArea, clientToolsArea, contractsCallsArea, buildsPublishingArea, agenciesArea, plansArea, salesArea, couponsArea, occasionsArea, marketArea, releasesArea, campaignsArea, messagesArea, websiteArea, siteEditorArea, seoArea, seoSettingsArea, settingsArea, platformArea];

export const ADMIN_COLLECTIONS: AdminCollection[] = ADMIN_AREAS.flatMap((a) => a.collections);
export const ADMIN_SAYS: Says[] = ADMIN_AREAS.flatMap((a) => a.says ?? []);
