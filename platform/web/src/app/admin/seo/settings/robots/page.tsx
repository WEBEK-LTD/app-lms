import type { Metadata } from "next";
import { ReadOnly } from "@/components/read-only";
import { Notice, Section } from "@/components/ui";
import { siteUrl } from "@/lib/seo";
import { robotsText, siteRobots } from "@/lib/seo-bot/site-apply";
import { TRAINING_CRAWLERS } from "@/lib/seo-bot/site-settings";
import { PRIVATE_PATHS } from "@/lib/sitemap";
import { Field, LastChange, SectionForm, sectionData, textarea } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: robots.txt" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/robots";

/** 280 Admin › SEO › Settings › robots.txt: as it is now, the team's lines, training crawlers kept out, and (confirmed) the whole site closed. */
export default async function SeoRobotsSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const r = settings.robots;
  const text = robotsText(siteRobots(siteUrl(), r));
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-robots-now"
        title="robots.txt now"
        description="What crawlers read at /robots.txt, made from the settings below (the website's copy follows a save within a minute)."
        actions={
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold">
            Open /robots.txt
          </a>
        }
      >
        {r.blockAll ? (
          <Notice tone="danger" icon="warning">
            Every crawler is kept out of the whole site: search engines drop its pages over the coming weeks.
          </Notice>
        ) : null}
        <pre className="m-0 max-h-[360px] overflow-auto rounded-xl bg-sand p-4 text-xs leading-relaxed" dir="ltr" data-testid="robots-text">
          {text}
        </pre>
      </Section>

      <Section titleId="seo-robots" title="Rules" description="The private areas (the dashboard, the admin, sign-in, payments and the others listed) stay closed to every crawler whatever is added here.">
        <LastChange section="robots" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="robots" from={FROM} edit={edit}>
          <div className="flex flex-wrap gap-4">
            <Field label="More Disallow lines" hint="One path a line, from /, for every crawler; * and $ work as in robots.txt. Not / alone: that's the switch below.">
              <textarea name="s.disallow" defaultValue={r.disallow.join("\n")} rows={4} dir="ltr" spellCheck={false} className={textarea} />
            </Field>
            <Field label="More Allow lines" hint="Opens a path inside one that's closed. Never one of the private areas.">
              <textarea name="s.allow" defaultValue={r.allow.join("\n")} rows={4} dir="ltr" spellCheck={false} className={textarea} />
            </Field>
          </div>
          <fieldset className="m-0 flex flex-col gap-2 rounded-xl border border-line-soft p-4">
            <legend className="px-1 text-sm font-bold">Training crawlers</legend>
            <p className="m-0 text-sm text-muted">
              These copy websites&apos; pages to train automated writing tools and send no visitors. Search engines&apos; own crawlers (Googlebot, Bingbot) aren&apos;t among them. All are let in
              today; tick those to keep out.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {TRAINING_CRAWLERS.map((c) => (
                <label key={c.agent} className="flex items-start gap-2 text-sm">
                  <input type="checkbox" name="s.blockCrawlers[]" value={c.agent} defaultChecked={r.blockCrawlers.includes(c.agent)} className="mt-1" />
                  <span>
                    <code className="font-semibold">{c.agent}</code> <span className="text-muted">· {c.owner}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="m-0 flex flex-col gap-2 rounded-xl border border-danger/40 p-4">
            <legend className="px-1 text-sm font-bold text-danger">Keep every crawler out</legend>
            <label className="flex items-start gap-2.5 text-sm">
              <input type="hidden" name="s.blockAll" value="0" />
              <input type="checkbox" name="s.blockAll" value="1" defaultChecked={r.blockAll} className="mt-1" />
              <span>
                <span className="block font-semibold">Disallow the whole site</span>
                <span className="block text-muted">Only for a site that isn&apos;t live yet: Google and the others stop reading every page and drop them from their results.</span>
              </span>
            </label>
            {!r.blockAll ? (
              <label className="flex items-start gap-2 rounded-xl bg-danger-bg px-3 py-2.5 text-[13px] leading-relaxed">
                <input type="checkbox" name="confirm" value="block-all" className="mt-0.5" />
                <span>
                  <strong>I understand this takes the whole website out of search engines.</strong> Needed to switch it on.
                </span>
              </label>
            ) : null}
          </fieldset>
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold">The private areas, always closed ({PRIVATE_PATHS.length})</summary>
            <p className="m-0 mt-2 text-xs leading-relaxed text-muted" dir="ltr">
              {PRIVATE_PATHS.join("  ")}
            </p>
          </details>
        </SectionForm>
      </Section>
    </ReadOnly>
  );
}
