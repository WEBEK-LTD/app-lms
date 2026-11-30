import type { Metadata } from "next";
import { CourierPage, courierPageMetadata } from "@/site/courier-page";
import { routeLang } from "@/site/lang";

/** Its store links are read from the settings per request (Admin › Settings › Yallapp Courier). */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return courierPageMetadata(await routeLang(params));
}

export default async function Page({ params }: Props) {
  return <CourierPage lang={await routeLang(params)} />;
}
