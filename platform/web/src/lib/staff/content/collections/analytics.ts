import type { AdminArea } from "../types";
import { appUsers } from "./analytics-app-users";
import { apps } from "./analytics-apps";
import { clients } from "./analytics-clients";
import { emails } from "./analytics-emails";
import { numbers } from "./analytics-kit";
import { live } from "./analytics-live";
import { market } from "./analytics-market";
import { sales } from "./analytics-sales";
import { SITE_PAGES } from "./analytics-site";

/** 326 Admin › Analytics: the website's visits and the business, each page with its period, its filters and its file. */
export const analyticsArea: AdminArea = {
  collections: [...SITE_PAGES, live, sales, clients, apps, appUsers, market, emails, numbers],
  says: [],
  pages: {
    analytics: "analytics",
    "analytics/app-users": "analytics-app-users",
    "analytics/apps": "analytics-apps",
    "analytics/clients": "analytics-clients",
    "analytics/devices": "analytics-devices",
    "analytics/emails": "analytics-emails",
    "analytics/funnel": "analytics-funnel",
    "analytics/live": "analytics-live",
    "analytics/market": "analytics-market",
    "analytics/pages": "analytics-pages",
    "analytics/places": "analytics-places",
    "analytics/sales": "analytics-sales",
    "analytics/sources": "analytics-sources",
    "analytics/speed": "analytics-speed",
    "analytics/visitors": "analytics-visitors",
  },
};
