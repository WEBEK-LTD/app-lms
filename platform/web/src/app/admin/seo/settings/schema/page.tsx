import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { ReadOnly } from "@/components/read-only";
import { Notice, Section } from "@/components/ui";
import { COMPANY } from "@/lib/company";
import { LOGO_PATH } from "@/lib/seo";
import { Field, input, LastChange, SectionForm, sectionData, Switch } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: structured data" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/schema";

/** 280 Admin › SEO › Settings › Structured data: the Organization, the search box, offers, breadcrumbs and FAQ. */
export default async function SeoSchemaSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const s = settings.schema;
  const profiles = [...(settings.social.profiles ?? COMPANY.profiles), ...(settings.social.facebookPage ? [settings.social.facebookPage] : [])];
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-schema"
        title="Structured data"
        description="What search engines read about Yallapp and its pages beyond the text (schema.org JSON-LD): the organization on the home page, the product with its plans, the trail of each page and the questions and answers."
      >
        <LastChange section="schema" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="schema" from={FROM} edit={edit}>
          <div className="flex flex-wrap gap-4">
            <Field label="Organization name" hint={`Empty: ${COMPANY.name}.`}>
              <input name="s.name" defaultValue={s.name ?? ""} placeholder={COMPANY.name} maxLength={80} className={input} />
            </Field>
            <Field label="Logo" hint="A square image, at least 112 px: an https address or a path of the site. Empty: the square logo.">
              <input name="s.logo" defaultValue={s.logo ?? ""} placeholder={LOGO_PATH} maxLength={500} dir="ltr" className={input} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-4">
            <Field label="Contact email" hint="Empty: the support email in the admin's Settings.">
              <input name="s.email" type="email" defaultValue={s.email ?? ""} maxLength={200} dir="ltr" className={input} />
            </Field>
            <Field label="Contact phone" hint="With the country code, like +90 555 000 00 00. Set, it replaces the support numbers (Egypt's, Türkiye's and the international one) with this one.">
              <input name="s.phone" type="tel" defaultValue={s.phone ?? ""} maxLength={30} dir="ltr" className={input} />
            </Field>
          </div>
          <div className="flex flex-col gap-3">
            <Switch name="s.searchAction" on={s.searchAction} title="Search box" hint="Tells Google the site can be searched (the documentation's search), so it may show a search box under the site's result. Off today." />
            <Switch name="s.offers" on={s.offers} title="Plans and prices" hint="The product's offers (each plan with a price) on the home page and the pricing page." />
            <Switch name="s.breadcrumbs" on={s.breadcrumbs} title="Breadcrumbs" hint="Each page's trail from the home page, shown by Google instead of the address." />
            <Switch name="s.faq" on={s.faq} title="Questions and answers" hint="The FAQ page's and the solutions' questions, for search engines that show them." />
          </div>
          <div className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold">Profiles (sameAs)</span>
            <ul className="m-0 flex flex-col gap-0.5 ps-5 text-muted" dir="ltr">
              {profiles.map((p) => (
                <li key={p} className="break-all">
                  {p}
                </li>
              ))}
            </ul>
            <span className="text-xs text-muted">
              Set in <Link href="/admin/seo/settings/social">Social sharing</Link>.
            </span>
          </div>
        </SectionForm>
        <Notice tone="neutral" icon="info">
          The company in the structured data is YALLAPP LTD with its registered office in London, as in the footer of the website. No registration or tax number goes in it.
        </Notice>
      </Section>
    </ReadOnly>
  );
}
