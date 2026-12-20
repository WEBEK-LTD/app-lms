import type { Metadata } from "next";
import { brandedAuthMetadata, TwoStepPage } from "@/site/auth";

export async function generateMetadata(): Promise<Metadata> {
  return brandedAuthMetadata("en", "code", "/sign-in/code");
}

/** 70 The code from the authenticator app, after the password. */
export default async function Page() {
  return <TwoStepPage lang="en" />;
}
