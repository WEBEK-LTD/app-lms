import type { Metadata } from "next";
import { CourierPage, courierPageMetadata } from "@/site/courier-page";

/** Its store links are read from the settings per request (Admin › Settings › Yallapp Courier). */
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return courierPageMetadata("en");
}

export default function Page() {
  return <CourierPage lang="en" />;
}
