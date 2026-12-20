import type { Metadata } from "next";
import { brandedAuthMetadata, ForgotPasswordPage } from "@/site/auth";

export async function generateMetadata(): Promise<Metadata> {
  return brandedAuthMetadata("en", "forgot", "/forgot-password");
}

export default function Page() {
  return <ForgotPasswordPage lang="en" />;
}
