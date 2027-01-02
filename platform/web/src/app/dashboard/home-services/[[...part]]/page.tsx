export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import * as complaints from "../complaints/screen";
import * as map from "../map/screen";
import * as money from "../money/screen";
import * as newPro from "../professionals/new-screen";
import * as onePro from "../professionals/one-screen";
import * as pros from "../professionals/screen";
import * as reports from "../reports/screen";
import * as oneRequest from "../requests/one-screen";
import * as requests from "../requests/screen";
import * as services from "../services/screen";
import * as settings from "../settings/screen";

/**
 * 331 The home services company's pages behind one route: each route of the
 * site, in the dashboard and in Studio's frame, weighs on the server function,
 * which has a limit (scripts/handler-size.mjs). Every page is its own file
 * beside this one.
 */
type Asked = Promise<Record<string, string | undefined>>;
interface Screen {
  default: (props: { params: Promise<{ id: string }>; searchParams: Asked }) => Promise<ReactNode>;
  generateMetadata: () => Promise<Metadata>;
}
const SCREENS: Readonly<Record<string, Screen>> = { "": requests, requests, professionals: pros, "professionals/new": newPro, map, services, money, complaints, reports, settings };
const ONE: Readonly<Record<string, Screen>> = { requests: oneRequest, professionals: onePro };

const screenOf = (part: readonly string[] = []): Screen | undefined => SCREENS[part.join("/")] ?? (part.length === 2 && /^[1-9]\d{0,14}$/.test(part[1]!) ? ONE[part[0]!] : undefined);

interface Props {
  params: Promise<{ part?: string[] }>;
  searchParams: Asked;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return (await screenOf((await params).part)?.generateMetadata()) ?? {};
}

export default async function HomeServicesPage({ params, searchParams }: Props) {
  const { part } = await params;
  const screen = screenOf(part);
  if (!screen) notFound();
  return screen.default({ params: Promise.resolve({ id: part?.[1] ?? "" }), searchParams });
}
