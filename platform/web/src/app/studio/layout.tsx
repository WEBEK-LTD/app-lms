import type { Metadata } from "next";
import localFont from "next/font/local";
import { DashboardI18n, DocumentLang } from "@/components/dashboard-i18n";
import { WorkingAsAgency } from "@/components/working-as-agency";
import { WorkingInAccount } from "@/components/working-in-account";
import { getClientContext } from "@/lib/auth/session";
import { currentBrand } from "@/lib/agencies/current";
import { dashboardText } from "@/lib/dashboard-lang";
import { OurPagesProvider } from "@/components/our-pages";
import { ShopSampleProvider } from "@/components/studio/shop-sample";
import { getStore } from "@/lib/data";
import { brandHead, browserWords } from "@/lib/dashboard-words";
import { currentRates } from "@/lib/money/rates";
import { shopSampleOf } from "@/lib/studio/shop-sample";

/**
 * 103R The approved design's font, for the editor around the phone: Cairo
 * (variable, 400 to 800 in use), the files Google Fonts serves for its Latin
 * and Arabic subsets, kept in the repository (app/fonts/cairo). Latin first,
 * then Arabic with the size-matched fallback, as one stack in --font-studio.
 */
const cairoLatin = localFont({
  src: "../fonts/cairo/cairo-latin.woff2",
  weight: "400 800",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});
const cairoArabic = localFont({
  src: "../fonts/cairo/cairo-arabic.woff2",
  weight: "400 800",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1" }],
});
const studioFont = `${cairoLatin.style.fontFamily}, ${cairoArabic.style.fontFamily}`;

export async function generateMetadata(): Promise<Metadata> {
  return { ...brandHead(await dashboardText()), ...(await frameTitle()) };
}

async function frameTitle(): Promise<Metadata> {
  const { t } = await dashboardText();
  // 92.8 A white-labelled agency's client: its agency's name on the tab.
  const brand = await currentBrand();
  return { title: { default: t("studio.title"), template: brand ? `%s · ${brand.name}` : "%s · Yallapp Studio" }, robots: { index: false } };
}

/**
 * 103R Yallapp Studio: its own section of the account, apart from the
 * dashboard (its own screens, without the dashboard's side menu), in the
 * dashboard's language.
 */
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const text = await dashboardText();
  const { lang, dir } = text;
  const brand = await currentBrand();
  // 132.110 Our team in a client's account, 92.14 or its agency: the banner on every Studio page (the editor keeps its full height below it).
  const context = await getClientContext();
  const visiting = Boolean(context?.staff || context?.agency);
  return (
    <DashboardI18n {...browserWords(text)}>
      <DocumentLang lang={lang} />
      {/* 132.4 132.70 Studio's colours are its frame's tokens (`--sf-…`, globals.css), light and dark: every Studio screen is a frame (`StudioScreen`, the editor). */}
      <div style={{ ["--font-studio" as string]: studioFont, ["--team-bar" as string]: visiting ? "72px" : "0px" }}>
        {context && visiting ? (
          <div lang={lang} dir={dir} className="box-border flex min-h-[72px] items-center bg-[#0E0D24] px-3 sm:px-4" style={{ fontFamily: "var(--font-studio), 'Cairo', system-ui, sans-serif" }}>
            {context.staff ? <WorkingInAccount context={context} text={text} className="w-full py-2" /> : <WorkingAsAgency context={context} text={text} className="w-full py-2" />}
          </div>
        ) : null}
        {/* 175 Studio's samples (the gift checkout's) in the shop's currency, places and today. */}
        <ShopSampleProvider value={context ? shopSampleOf(context.app, context.client, await currentRates(await getStore()), new Date()) : null}>
          {/* 92.14 The editor's help: none of our guides for a white-labelled agency's client. */}
          <OurPagesProvider whiteLabel={brand !== null}>{children}</OurPagesProvider>
        </ShopSampleProvider>
      </div>
    </DashboardI18n>
  );
}
