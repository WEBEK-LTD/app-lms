import type { Metadata } from "next";
import { NewYearPage, newYearMetadata } from "@/site/occasions/new-year";

/** 253 The saved occasion, its plan and its prices in the visitor's currency are read per request. */
export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return newYearMetadata("en");
}

export default function Page() {
  return <NewYearPage lang="en" />;
}
