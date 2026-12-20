import type { Metadata } from "next";
import { brandedAuthMetadata, SignInPage } from "@/site/auth";

export async function generateMetadata(): Promise<Metadata> {
  return brandedAuthMetadata("en", "signIn", "/sign-in");
}

export default function Page() {
  return <SignInPage lang="en" />;
}
