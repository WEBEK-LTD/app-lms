import type { CustomApp } from "@/lib/data/types";

/**
 * 255 The first custom app, as the migration (drizzle/0188_custom_apps.sql)
 * adds it: Bedo Pro, the Australian Dental Academy's app. Assigned to nobody:
 * the team assigns it in Admin › Custom apps.
 */
export const BEDO_PRO_SEED: CustomApp = {
  id: "c0570a99-0b3d-4c0d-9e5f-bed0000000a1",
  slug: "bedo-pro",
  name: "Bedo Pro",
  siteName: "Australian Dental Academy",
  siteUrl: "https://australiandentalacademy.com",
  status: "active",
  notes: "The academy's own app: ADC Part 1 and Part 2 courses, lessons, the exam centre and live classes, in English and Arabic. Connects to the academy's WordPress site through the Yallapp plugin.",
  screenshots: ["/custom-apps/bedo-pro/01-home.png", "/custom-apps/bedo-pro/02-courses.png", "/custom-apps/bedo-pro/03-exams.png"],
  kit: null,
  createdAt: new Date("2026-12-08T00:00:00.000Z"),
  updatedAt: new Date("2026-12-08T00:00:00.000Z"),
};
