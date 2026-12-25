import { DashboardNotFound } from "@/components/dashboard-not-found";

/** 297.2 A page of Studio outside a project (the market's, the account's) that isn't there, in the dashboard's language and Studio's menu. */
export default function NotFound() {
  return <DashboardNotFound home="/studio" />;
}
