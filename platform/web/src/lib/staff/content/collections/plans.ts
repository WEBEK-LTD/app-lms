import type { AdminArea } from "../types";
import { ADDON_SAYS, addonTasks, addonTop, addons } from "./plans-addons";
import { PLAN_SAYS, plans } from "./plans-list";
import { PLAN_SETTINGS_SAYS, planLimits, planPacks, planPayments, planTrialPage } from "./plans-settings";
import { YALLA_SAYS, yalla, yallaBundle, yallaPrices, yallaRules } from "./plans-yalla";

/** 326 Admin › Plans, Add-ons and Yalla LMS & theme. */
export const plansArea: AdminArea = {
  collections: [plans, planPacks, planLimits, planTrialPage, addons, addonTasks, addonTop, yalla, yallaPrices, yallaBundle, yallaRules, planPayments],
  says: [...PLAN_SAYS, ...PLAN_SETTINGS_SAYS, ...ADDON_SAYS, ...YALLA_SAYS],
  pages: { plans: "plans", addons: "addons", yalla: "yalla" },
};
