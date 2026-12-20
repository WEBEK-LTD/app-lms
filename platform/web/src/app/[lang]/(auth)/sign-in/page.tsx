import type { Metadata } from "next";
import { brandedAuthMetadata, SignInPage } from "@/site/auth";
import { routeLang } from "@/site/lang";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return brandedAuthMetadata(await routeLang(params), "signIn", "/sign-in");
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <SignInPage lang={await routeLang(params)} />;
}
