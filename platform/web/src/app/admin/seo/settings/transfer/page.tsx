import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { btn, Section } from "@/components/ui";
import { sectionData } from "../form-kit";
import { ImportSettings } from "./import";

export const metadata: Metadata = { title: "SEO settings: export and import" };
export const dynamic = "force-dynamic";

/** 280 Admin › SEO › Settings › Export and import: every setting as a JSON file, and one read back after showing what it changes. */
export default async function SeoTransferSettingsPage() {
  const { edit } = await sectionData();
  return (
    <>
      <Section
        titleId="seo-export"
        title="Export"
        description="Every SEO setting as a JSON file: the website's (titles, sharing, structured data, verification, robots.txt, sitemap, indexing, IndexNow, the bot's automation) and the bot's own (its limits and competitors). Search Console's connection and each person's email choice aren't in it."
      >
        {edit ? (
          // A file download from a route: a plain link, not a client-side one.
          <a href="/api/admin/seo/settings" download className={`${btn.secondary} h-11 w-fit`}>
            <Icon name="download" size={18} />
            Download the settings
          </a>
        ) : (
          <span className="text-sm text-muted">Your role can&apos;t export the settings.</span>
        )}
      </Section>
      <Section
        titleId="seo-import"
        title="Import"
        description="An export from here (or another copy of the site): every value is checked as the forms check it, and you see what would change before anything is saved. Sections it doesn't have stay as they are; each saved section can be undone on its own page."
      >
        <ImportSettings edit={edit} />
      </Section>
    </>
  );
}
