import type { Metadata } from "next";
import { brandedAuthMetadata, ResetPasswordPage } from "@/site/auth";

export async function generateMetadata(): Promise<Metadata> {
  return brandedAuthMetadata("en", "reset", "/reset-password");
}

export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  return <ResetPasswordPage lang="en" token={(await searchParams).token} />;
}
