import type { Metadata } from "next";
import { DefaultSelect } from "@/components/default-select";
import { ReadOnly } from "@/components/read-only";
import { Section } from "@/components/ui";
import { COMPANY } from "@/lib/company";
import { Field, input, LastChange, SectionForm, sectionData, textarea } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: social sharing" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/social";

/** 280 Admin › SEO › Settings › Social sharing: the default share image, X's and Facebook's tags, and the brand's profiles. */
export default async function SeoSocialSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const s = settings.social;
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-social"
        title="Social sharing"
        description="What a link to one of our pages shows when it's shared on WhatsApp, X, Facebook, LinkedIn and others. Empty fields keep what the site does today."
      >
        <LastChange section="social" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="social" from={FROM} edit={edit}>
          <Field
            label="Default share image"
            wide
            hint="For pages that don't name their own: an https address or a path of the site, best 1200 × 630. Pages that draw their own image (the home page, pricing, solutions, templates, documentation…) keep it. Empty: the site's own image."
          >
            <input name="s.image" defaultValue={s.image ?? ""} placeholder="/brand/og.png or https://…" maxLength={500} dir="ltr" inputMode="url" className={input} />
          </Field>
          <div className="flex flex-wrap gap-4">
            <Field label="X (Twitter) handle" hint="Shown as the card's site and author, like @yallapp. Empty: none.">
              <input name="s.twitterHandle" defaultValue={s.twitterHandle ?? ""} placeholder="@yallapp" maxLength={60} dir="ltr" className={input} />
            </Field>
            <Field label="X card" hint="The large image card is what the site uses today.">
              <DefaultSelect name="s.twitterCard" defaultValue={s.twitterCard ?? "summary_large_image"} className={input}>
                <option value="summary_large_image">Large image</option>
                <option value="summary">Small image beside the text</option>
              </DefaultSelect>
            </Field>
          </div>
          <div className="flex flex-wrap gap-4">
            <Field label="Facebook app ID" hint="Only if the team has a Facebook app for the site's insights. Digits only.">
              <input name="s.facebookAppId" defaultValue={s.facebookAppId ?? ""} inputMode="numeric" maxLength={20} dir="ltr" className={input} />
            </Field>
            <Field label="Facebook page" hint="Its https://www.facebook.com/… address; added to the profiles below.">
              <input name="s.facebookPage" defaultValue={s.facebookPage ?? ""} maxLength={500} dir="ltr" inputMode="url" className={input} />
            </Field>
          </div>
          <Field
            label="The brand's profiles"
            wide
            hint="One https address a line (Instagram, LinkedIn, YouTube, X…), up to 12. Search engines read them as the same organization (sameAs in the structured data). An empty box means none."
          >
            <textarea name="s.profiles" defaultValue={(s.profiles ?? COMPANY.profiles).join("\n")} rows={4} dir="ltr" className={textarea} />
          </Field>
        </SectionForm>
      </Section>
    </ReadOnly>
  );
}
