import { DashboardNotFound } from "@/components/dashboard-not-found";
import { dashboardTextFor } from "@/lib/dashboard-lang";

/** 297.2 An admin page that isn't there (a deleted coupon, an old link), in the admin's menu and in English. */
export default function NotFound() {
  return <DashboardNotFound home="/admin" text={dashboardTextFor("en")} />;
}
