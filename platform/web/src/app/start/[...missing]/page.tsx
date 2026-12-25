import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dashboardText, pageHead } from "@/lib/dashboard-lang";
import { pickerContext } from "../context";

export async function generateMetadata(): Promise<Metadata> {
  const text = await dashboardText();
  return { ...pageHead(text.t("studioKit.notFoundTitle"), text), robots: { index: false } };
}

/** 297.2 Any other address under /start: "This page isn't here" where an app is chosen (../not-found.tsx). No layout stands above it, so it asks for signing in itself, as /start's pages do. */
export default async function Page({ params }: PageProps<"/start/[...missing]">): Promise<never> {
  // No demo has such an address.
  await pickerContext((await params).missing.join("/"));
  notFound();
}
