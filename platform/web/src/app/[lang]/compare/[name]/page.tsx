import type { Metadata } from "next";
import { CompareOnePage, compareOneMetadata, compareParams } from "@/site/compare";
import { routeLang } from "@/site/lang";

/**
 * 282.8 Made ahead of time, and again at most every 5 minutes once visited, like the
 * articles and the solutions: the header and footer published in the site editor show
 * even after a deploy, and what an unknown name answers (below) isn't kept for good.
 */
export const revalidate = 300;

// Unknown names get their redirect (Admin › SEO › Redirects), else notFound().
export function generateStaticParams() {
  return compareParams();
}

type Props = { params: Promise<{ lang: string; name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return compareOneMetadata(await routeLang(params), (await params).name);
}

export default async function Page({ params }: Props) {
  return <CompareOnePage lang={await routeLang(params)} name={(await params).name} />;
}
