import type { Metadata } from "next";
import { AppBuilderPage, appBuilderMetadata } from "@/site/app-builder";

/** 288 The app builder's page (src/site/app-builder.tsx), made ahead of time and again at most every 5 minutes. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return appBuilderMetadata("en");
}

export default function Page() {
  return <AppBuilderPage lang="en" />;
}
