import type { Metadata } from "next";
import { DefaultSelect } from "@/components/default-select";
import { ReadOnly } from "@/components/read-only";
import { Notice, Section } from "@/components/ui";
import { LANG_INFO, LANGS } from "@/i18n/config";
import { PROTECTED_TERMS } from "@/lib/seo-bot/text";
import { RUN_EVERY_LABEL, type RunEvery } from "@/lib/seo-bot/site-settings";
import { AUTO_REDIRECT_MIN_SCORE, AUTO_REDIRECTS_A_RUN } from "@/lib/seo-bot/stages";
import { Field, input, LastChange, SectionForm, sectionData, Switch, textarea } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: the bot's automation" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/automation";

/** 280 Admin › SEO › Settings › The bot's automation: what it changes on its own, where, what it never touches, and how often it runs. */
export default async function SeoAutomationSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const a = settings.automation;
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-automation"
        title="What the bot does on its own"
        description="The bot always checks every page and suggests; these decide what it changes without asking. Every change it makes is on the Changes page with an undo."
      >
        <LastChange section="automation" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="automation" from={FROM} edit={edit}>
          <div className="flex flex-col gap-3">
            <Switch name="s.titles" on={a.titles} title="Change titles" hint="Shorten long ones, lengthen short ones with the page's keyword, tell duplicates apart, bring in searched words." />
            <Switch name="s.descriptions" on={a.descriptions} title="Change descriptions" hint="Write missing ones from the page's own text, shorten long ones, lengthen short ones." />
          </div>
          <fieldset className="m-0 flex flex-col gap-2 rounded-xl border border-line-soft p-4">
            <legend className="px-1 text-sm font-bold">Redirects from the link check</legend>
            <label className="flex items-start gap-2 text-sm">
              <input type="radio" name="s.redirects" value="suggest" defaultChecked={a.redirects === "suggest"} className="mt-1" />
              <span>
                <span className="block font-semibold">Suggest only</span>
                <span className="block text-muted">Shown on the Links page; the team adds one with a click (as today).</span>
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input type="radio" name="s.redirects" value="auto" defaultChecked={a.redirects === "auto"} className="mt-1" />
              <span>
                <span className="block font-semibold">Add the closest ones</span>
                <span className="block text-muted">
                  An old address that answers 404 goes to the page it most likely means when they match closely (a score of {AUTO_REDIRECT_MIN_SCORE} or more), up to {AUTO_REDIRECTS_A_RUN} a run, as
                  301. Never from a live page or a private area. Each is in Redirects to change or remove.
                </span>
              </span>
            </label>
          </fieldset>
          <fieldset className="m-0 flex flex-col gap-2 rounded-xl border border-line-soft p-4">
            <legend className="px-1 text-sm font-bold">Languages it changes</legend>
            <input type="hidden" name="s.langs[]" value="" />
            <div className="flex flex-wrap gap-4">
              {LANGS.map((l) => (
                <label key={l} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="s.langs[]" value={l} defaultChecked={a.langs.includes(l)} />
                  {LANG_INFO[l].name}
                </label>
              ))}
            </div>
            <span className="text-xs text-muted">It still checks every language; it changes only these.</span>
          </fieldset>
          <div className="flex flex-wrap gap-4">
            <Field label="Pages it never changes" hint="One English path a line, in every language, like /pricing; end one with * for what's under it, like /docs/*. One page alone: Pages › Lock.">
              <textarea name="s.neverPaths" defaultValue={a.neverPaths.join("\n")} rows={4} dir="ltr" spellCheck={false} className={textarea} />
            </Field>
            <Field
              label="Protected words"
              hint={`One a line: a change that would cut or change one of them in a title or description isn't made. Always kept whole besides: ${PROTECTED_TERMS.slice(0, 6).join(", ")} and the competitors' names.`}
            >
              <textarea name="s.protectedWords" defaultValue={a.protectedWords.join("\n")} rows={4} className={textarea} />
            </Field>
          </div>
          <Field label="A new run starts" hint="A run checks every page, reads keywords, makes its changes, then checks links and speed. Run now on the Overview starts one at once.">
            <DefaultSelect name="s.runEvery" defaultValue={a.runEvery} className={`${input} max-w-[260px]`}>
              {(Object.keys(RUN_EVERY_LABEL) as RunEvery[]).map((k) => (
                <option key={k} value={k}>
                  {RUN_EVERY_LABEL[k]}
                </option>
              ))}
            </DefaultSelect>
          </Field>
        </SectionForm>
        <Notice tone="neutral" icon="schedule">
          The schedule that wakes the bot is fixed: every 10 minutes (Netlify&apos;s scheduled function <code>seo-bot</code>, set in the code and applied at each deploy, so it can&apos;t be changed
          here). Each call works about 10 seconds; a run carries on call after call until it&apos;s done, and a new run starts only as often as set above.
        </Notice>
      </Section>
    </ReadOnly>
  );
}
