import type { Metadata } from "next";
import DashboardLayout, { generateMetadata as dashboardMetadata } from "@/app/dashboard/layout";

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await dashboardMetadata()), robots: { index: false } };
}

/**
 * 297.2 The dashboard's own frame, for its addresses that aren't there. They
 * stand apart from its pages because of its loading screen
 * (app/dashboard/loading.tsx): below it an answer starts before the page is
 * known, always with 200, and an address that isn't there answers 404.
 */
export default DashboardLayout;
