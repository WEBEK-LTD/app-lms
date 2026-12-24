import { DashboardNotFound } from "@/components/dashboard-not-found";

/** 297.2 An address of the dashboard that isn't there, in the dashboard's language and menu. */
export default function NotFound() {
  return <DashboardNotFound home="/dashboard" />;
}
