import type { Metadata } from "next";
import { ReadOnly } from "@/components/read-only";
import { Badge, Section } from "@/components/ui";
import { VERIFICATION_ENGINES, VERIFICATION_META, type VerificationEngine } from "@/lib/seo-bot/site-settings";
import { Field, input, LastChange, SectionForm, sectionData } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: verification" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/verification";

const ENGINE: Record<VerificationEngine, { name: string; where: string }> = {
  google: { name: "Google Search Console", where: "Search Console › Add property › URL prefix › HTML tag" },
  bing: { name: "Bing Webmaster Tools", where: "Bing Webmaster Tools › Add a site › HTML Meta Tag" },
  yandex: { name: "Yandex Webmaster", where: "Yandex Webmaster › Add site › Meta tag" },
  baidu: { name: "Baidu Search Resource Platform", where: "Baidu › Site verification › HTML tag" },
  pinterest: { name: "Pinterest", where: "Pinterest › Settings › Claimed accounts › Website › Add HTML tag" },
};

/** 280 Admin › SEO › Settings › Webmaster verification: the meta tags search engines check to prove the site is ours. */
export default async function SeoVerificationSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-verification"
        title="Webmaster verification"
        description="Search engines' tools ask for a tag on the site to prove it's ours. Paste the code, or the whole <meta …> tag they give; it goes on every public page (never the dashboard)."
      >
        <LastChange section="verification" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="verification" from={FROM} edit={edit}>
          {VERIFICATION_ENGINES.map((engine) => (
            <Field
              key={engine}
              wide
              label={
                <span className="flex flex-wrap items-center gap-2">
                  {ENGINE[engine].name}
                  {settings.verification[engine] ? <Badge tone="success">On the site</Badge> : null}
                </span>
              }
              hint={
                <>
                  {ENGINE[engine].where}. Shown as <code>{`<meta name="${VERIFICATION_META[engine]}" content="…">`}</code>
                </>
              }
            >
              <input name={`s.${engine}`} defaultValue={settings.verification[engine] ?? ""} maxLength={400} dir="ltr" spellCheck={false} autoComplete="off" className={input} />
            </Field>
          ))}
        </SectionForm>
      </Section>
    </ReadOnly>
  );
}
