"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { saveSeoSiteSectionAction } from "@/app/actions/admin-seo-site";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { keepChoice } from "@/lib/keep-choice";
import {
  DEFAULT_BRAND,
  DEFAULT_SEPARATOR,
  DEFAULT_TITLE_TEMPLATE,
  DESCRIPTION_VARIABLES,
  fillTemplate,
  KIND_NAMES,
  SEO_KINDS,
  SEPARATORS,
  titleFrom,
  TITLE_VARIABLES,
  type SeoKind,
} from "@/lib/seo-bot/site-template";

/**
 * 280 Admin › SEO › Settings › Titles and descriptions: each language's
 * separator, title template, brand, default description and home page
 * texts, and each kind's templates, with a live preview of a page of the
 * chosen kind in Google's results.
 */

type LangFields = { separator: string; template: string; brand: string; defaultDescription: string; homeTitle: string; homeDescription: string };
type KindFields = { title: string; description: string };

export interface Sample {
  kind: SeoKind;
  lang: Lang;
  /** The page's own title, without the brand. */
  title: string;
  description: string;
}

export interface TitlesFormProps {
  from: string;
  edit: boolean;
  langs: Record<Lang, LangFields>;
  kinds: Record<string, KindFields>;
  samples: Sample[];
  /** The home page's own title and description in each language (when nothing is set). */
  home: Record<Lang, { title: string; description: string }>;
}

const FIELD = "input w-full font-normal";
const AREA = "input w-full min-h-[76px] resize-y py-2.5 font-normal leading-relaxed";
const KINDS = SEO_KINDS.filter((k) => k !== "home");
const letters = (text: string) => [...text].length;

function SaveButton({ edit }: { edit: boolean }) {
  const { pending } = useFormStatus();
  if (!edit) return null;
  return (
    <button type="submit" className={`${btn.primary} h-11`} disabled={pending} aria-busy={pending}>
      <Icon name={pending ? "hourglass_top" : "check"} size={18} />
      {pending ? "Saving…" : "Save"}
    </button>
  );
}

function Count({ text, best }: { text: string; best: [number, number] }) {
  const n = letters(text);
  const tone = !n ? "text-muted" : n < best[0] - 10 || n > best[1] + 10 ? "text-danger" : n < best[0] || n > best[1] ? "text-warn" : "text-success";
  return (
    <span className="text-xs text-muted tabular-nums">
      <span className={`font-bold ${tone}`}>{n}</span> characters · best {best[0]} to {best[1]}
    </span>
  );
}

export function TitlesForm(props: TitlesFormProps) {
  const [langs, setLangs] = useState(props.langs);
  const [kinds, setKinds] = useState(props.kinds);
  const [lang, setLang] = useState<Lang>("en");
  const [kind, setKind] = useState<SeoKind>("solution");
  const setLangField = (l: Lang, key: keyof LangFields, value: string) => setLangs((all) => ({ ...all, [l]: { ...all[l], [key]: value } }));
  const setKindField = (k: string, key: keyof KindFields, value: string) => setKinds((all) => ({ ...all, [k]: { ...(all[k] ?? { title: "", description: "" }), [key]: value } }));

  const own = langs[lang];
  const sample = props.samples.find((s) => s.kind === kind && s.lang === lang) ?? props.samples.find((s) => s.kind === kind) ?? { kind, lang, title: KIND_NAMES[kind].en, description: "" };
  const kindName = KIND_NAMES[kind][lang];
  const home = kind === "home";
  const shownTitle = home
    ? own.homeTitle.trim() || props.home[lang].title
    : titleFrom({ separator: own.separator.trim() || null, template: own.template.trim() || null, brand: own.brand.trim() || null, kindTemplate: kinds[kind]?.title.trim() || null }, sample.title, kindName);
  const sep = own.separator.trim() || DEFAULT_SEPARATOR;
  const brand = own.brand.trim() || DEFAULT_BRAND;
  const descTemplate = kinds[kind]?.description.trim();
  const baseDescription = home ? own.homeDescription.trim() || props.home[lang].description : sample.description || own.defaultDescription.trim();
  const shownDescription = !home && descTemplate ? fillTemplate(descTemplate, { description: baseDescription, title: sample.title, sep, brand, kind: kindName }) : baseDescription;
  const dir = LANG_INFO[lang].dir;

  return (
    <form action={saveSeoSiteSectionAction} className="flex flex-col gap-5">
      <input type="hidden" name="section" value="titles" />
      <input type="hidden" name="from" value={props.from} />

      <section aria-labelledby="titles-langs" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 id="titles-langs" className="m-0 text-lg font-bold">
            Each language
          </h2>
          <p className="m-0 text-sm leading-relaxed text-muted">
            Empty fields keep what the site shows today: the page&apos;s title, then <code>{DEFAULT_SEPARATOR}</code> and <code>{DEFAULT_BRAND}</code>. Variables:{" "}
            {TITLE_VARIABLES.map((v) => (
              <code key={v} className="me-1">
                {v}
              </code>
            ))}
          </p>
        </div>
        {LANGS.map((l) => (
          <fieldset key={l} className="m-0 flex flex-col gap-3 rounded-xl border border-line-soft p-4">
            <legend className="px-1 text-sm font-bold">{LANG_INFO[l].name}</legend>
            <div className="flex flex-wrap gap-3">
              <label className="flex w-[150px] flex-col gap-1.5 text-sm font-semibold">
                Separator
                <select name={`s.langs.${l}.separator`} value={langs[l].separator || DEFAULT_SEPARATOR} ref={keepChoice} onChange={(e) => setLangField(l, "separator", e.target.value)} className={FIELD}>
                  {SEPARATORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex min-w-[220px] flex-1 flex-col gap-1.5 text-sm font-semibold">
                Title template
                <input
                  name={`s.langs.${l}.template`}
                  value={langs[l].template}
                  onChange={(e) => setLangField(l, "template", e.target.value)}
                  placeholder={DEFAULT_TITLE_TEMPLATE}
                  maxLength={120}
                  dir="ltr"
                  className={FIELD}
                />
              </label>
              <label className="flex w-[180px] flex-col gap-1.5 text-sm font-semibold">
                Brand name
                <input name={`s.langs.${l}.brand`} value={langs[l].brand} onChange={(e) => setLangField(l, "brand", e.target.value)} placeholder={DEFAULT_BRAND} maxLength={40} className={FIELD} />
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Home page title
              <input
                name={`s.langs.${l}.homeTitle`}
                value={langs[l].homeTitle}
                onChange={(e) => setLangField(l, "homeTitle", e.target.value)}
                placeholder={props.home[l].title}
                maxLength={120}
                dir={LANG_INFO[l].dir}
                lang={l}
                className={FIELD}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Home page description
              <textarea
                name={`s.langs.${l}.homeDescription`}
                value={langs[l].homeDescription}
                onChange={(e) => setLangField(l, "homeDescription", e.target.value)}
                placeholder={props.home[l].description}
                maxLength={300}
                dir={LANG_INFO[l].dir}
                lang={l}
                className={AREA}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Default description
              <textarea
                name={`s.langs.${l}.defaultDescription`}
                value={langs[l].defaultDescription}
                onChange={(e) => setLangField(l, "defaultDescription", e.target.value)}
                maxLength={300}
                dir={LANG_INFO[l].dir}
                lang={l}
                className={AREA}
              />
              <span className="text-xs font-normal text-muted">For a page without a description of its own. Every page has one today, so this is a safety net.</span>
            </label>
          </fieldset>
        ))}
      </section>

      <section aria-labelledby="titles-kinds" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 id="titles-kinds" className="m-0 text-lg font-bold">
            Each kind of page
          </h2>
          <p className="m-0 text-sm leading-relaxed text-muted">
            A kind&apos;s templates win over the language&apos;s, in every language. A title template needs <code>%title%</code>, a description template{" "}
            <code>%description%</code> (or every page of the kind would say the same). Description variables:{" "}
            {DESCRIPTION_VARIABLES.map((v) => (
              <code key={v} className="me-1">
                {v}
              </code>
            ))}
            . A page&apos;s own text set in Pages always wins.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="py-2 pe-3 text-start font-semibold">Kind</th>
                <th className="px-3 py-2 text-start font-semibold">Title template</th>
                <th className="ps-3 py-2 text-start font-semibold">Description template</th>
              </tr>
            </thead>
            <tbody>
              {KINDS.map((k) => (
                <tr key={k} className="border-t border-line-soft align-top">
                  <td className="py-2.5 pe-3 font-semibold whitespace-nowrap">{KIND_NAMES[k].en}</td>
                  <td className="px-3 py-2">
                    <input
                      name={`s.kinds.${k}.title`}
                      aria-label={`${KIND_NAMES[k].en} title template`}
                      value={kinds[k]?.title ?? ""}
                      onChange={(e) => setKindField(k, "title", e.target.value)}
                      onFocus={() => setKind(k)}
                      placeholder="The language's"
                      maxLength={120}
                      dir="ltr"
                      className={FIELD}
                    />
                  </td>
                  <td className="ps-3 py-2">
                    <input
                      name={`s.kinds.${k}.description`}
                      aria-label={`${KIND_NAMES[k].en} description template`}
                      value={kinds[k]?.description ?? ""}
                      onChange={(e) => setKindField(k, "description", e.target.value)}
                      onFocus={() => setKind(k)}
                      placeholder="%description%"
                      maxLength={300}
                      dir="ltr"
                      className={FIELD}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="titles-preview" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titles-preview" className="m-0 text-lg font-bold">
            Preview
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Kind of page" value={kind} ref={keepChoice} onChange={(e) => setKind(e.target.value as SeoKind)} className="input h-9 w-auto text-sm">
              {SEO_KINDS.map((k) => (
                <option key={k} value={k}>
                  {KIND_NAMES[k].en}
                </option>
              ))}
            </select>
            <div role="radiogroup" aria-label="Language" className="inline-flex rounded-full border border-line bg-white p-0.5">
              {LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={lang === l}
                  onClick={() => setLang(l)}
                  className={`inline-flex h-8 items-center rounded-full px-3 text-[13px] font-semibold ${lang === l ? "bg-midnight text-white" : "text-ink-3 hover:text-midnight"}`}
                >
                  {LANG_INFO[l].name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-sand p-3 sm:p-4">
          <div className="mx-auto max-w-[640px] rounded-xl bg-white p-4" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
            <p dir={dir} lang={lang} className="m-0 text-[20px] leading-[26px] text-[#1a0dab] in-dark:text-[#99c3ff]" data-testid="titles-preview-title">
              {shownTitle}
            </p>
            <p dir={dir} lang={lang} className="m-0 mt-1 text-[14px] leading-[22px] text-[#4d5156] in-dark:text-[#bfbfbf]" data-testid="titles-preview-description">
              {shownDescription || "—"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <Count text={shownTitle} best={[30, 60]} />
          <Count text={shownDescription} best={[70, 160]} />
        </div>
        <p className="m-0 text-xs text-muted">
          {home ? "The home page shows its own whole title." : `A ${KIND_NAMES[kind].en.toLowerCase()} page as an example: "${sample.title}".`} A page&apos;s own text set in Pages, or the bot&apos;s, wins over the templates.
        </p>
      </section>

      <div>
        <SaveButton edit={props.edit} />
      </div>
    </form>
  );
}
