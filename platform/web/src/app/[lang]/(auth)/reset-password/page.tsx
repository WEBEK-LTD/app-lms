import type { Metadata } from "next";
import { brandedAuthMetadata, ResetPasswordPage } from "@/site/auth";
import { routeLang } from "@/site/lang";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return brandedAuthMetadata(await routeLang(params), "reset", "/reset-password");
}

export default async function Page({ params, searchParams }: Props) {
  return <ResetPasswordPage lang={await routeLang(params)} token={(await searchParams).token} />;
}
