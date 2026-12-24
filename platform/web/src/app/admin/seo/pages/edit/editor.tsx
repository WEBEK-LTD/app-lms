"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useFormStatus } from "react-dom";
import { savePageTextsAction } from "@/app/actions/admin-seo-pages";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import type { Lang } from "@/i18n/config";
import { breadcrumbOf, estimateWidth, fitWidth, SERP_LIMITS, type Measure, type SerpDevice } from "@/lib/seo-bot/serp";
import { focusChecks } from "@/lib/seo-bot/site-template";

/**
 * 277 Admin › SEO › Pages › a page: its title, description and share image
 * with a live preview of the page in Google's results (on a computer and on a
 * phone) and of its share card. The counters give letters and the width
 * Google cuts by, measured with the browser's own Arial.
 */

export interface EditorProps {
  path: string;
  lang: Lang;
  dir: "ltr" | "rtl";
  url: string;
  from: string;
  edit: boolean;
  /** The team's own texts (or the bot's, as the fields start with them). */
  title: string;
  description: string;
  image: string;
  /** What shows when a field is empty: the page's built-in texts. */
  builtInTitle: string;
  builtInDescription: string;
  /** The page draws its own share image, so one set here doesn't show. */
  ownImage: boolean;
  /** 280 The page's focus keyword in this language, and what the checks read beyond the texts (undefined: not known). */
  focus: string;
  h1?: string | null;
  summary?: string | null;
  /** The best lengths and the most the fields take (from the bot's rules, kept on the server). */
  limits: { titleMin: number; titleMax: number; descMin: number; descMax: number; maxTitle: number; maxDescription: number; maxImage: number; maxFocus: number };
}

const subscribe = () => () => {};

/** The browser's text width, once hydrated; an estimate before. */
function useMeasure(): Measure {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return useMemo(() => {
    if (!hydrated) return estimateWidth;
    const context = document.createElement("canvas").getContext("2d");
    if (!context) return estimateWidth;
    return (text: string, font: string) => {
      context.font = `${font}, Helvetica, sans-serif`;
      return context.measureText(text).width;
    };
  }, [hydrated]);
}

type Band = "good" | "near" | "off";
const BAND_TEXT: Record<Band, string> = { good: "text-success", near: "text-warn", off: "text-danger" };
const BAND_FILL: Record<Band, string> = { good: "bg-success", near: "bg-warn", off: "bg-danger" };

/** Letters and pixel width against Google's limits, as a line and a thin meter. */
function Meter({ id, letters, min, max, width, limit, empty }: { id: string; letters: number; min: number; max: number; width: number; limit: number; empty: boolean }) {
  const band: Band = empty ? "near" : width > limit || letters > max + 10 || letters < min - 10 ? "off" : width > limit * 0.97 || letters > max || letters < min ? "near" : "good";
  const share = Math.min(1, width / limit);
  return (
    <div id={id} className="flex flex-col gap-1.5">
      <span aria-hidden="true" className="relative block h-1 overflow-hidden rounded-full bg-ivory">
        <span className={`seo-fill absolute inset-y-0 start-0 rounded-full ${BAND_FILL[band]}`} style={{ width: `${share * 100}%` }} />
      </span>
      <span className="flex flex-wrap justify-between gap-x-3 text-xs text-muted tabular-nums">
        <span>
          <span className={`font-bold ${BAND_TEXT[band]}`}>{letters}</span> characters · best {min} to {max}
        </span>
        <span>
          <span className={`font-bold ${BAND_TEXT[band]}`}>{Math.round(width)}</span> of {limit} px
          {width > limit ? <span className="font-bold text-danger"> · Google cuts it</span> : null}
        </span>
      </span>
    </div>
  );
}

function SaveButton({ dirty }: { dirty: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${btn.primary} h-11`} disabled={pending || !dirty} aria-busy={pending}>
      <Icon name={pending ? "hourglass_top" : "check"} size={18} />
      {pending ? "Saving…" : "Save"}
    </button>
  );
}

const letters = (text: string) => [...text.replace(/\s+/g, " ").trim()].length;

/**
 * The saved share image, only when it can be shown as a picture: an https
 * address or one of the site's own paths. Anything else (javascript:, data:,
 * //other-host) shows the placeholder instead.
 */
function previewImage(saved: string): string | null {
  const value = saved.trim();
  if (value.startsWith("https://")) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    try {
      const url = new URL(value, "https://site.invalid");
      return url.host === "site.invalid" ? `${url.pathname}${url.search}` : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function PageEditor(props: EditorProps) {
  const [title, setTitle] = useState(props.title);
  const [description, setDescription] = useState(props.description);
  const [image, setImage] = useState(props.image);
  const [focus, setFocus] = useState(props.focus);
  // A save, an undo or the bot changes what's saved: the fields follow it (the page stays mounted).
  const saved = [props.path, props.lang, props.title, props.description, props.image, props.focus].join("\u0000");
  const [shown, setShown] = useState(saved);
  if (shown !== saved) {
    setShown(saved);
    setTitle(props.title);
    setDescription(props.description);
    setImage(props.image);
    setFocus(props.focus);
  }
  const [device, setDevice] = useState<SerpDevice>("desktop");
  const measure = useMeasure();
  const limits = SERP_LIMITS[device];
  const shownTitle = title.trim() || props.builtInTitle;
  const shownDescription = description.trim() || props.builtInDescription;
  const fittedTitle = fitWidth(shownTitle, limits.titleFont, limits.titlePx, measure);
  const fittedDescription = fitWidth(shownDescription, limits.descriptionFont, limits.descriptionPx, measure);
  const titleWidth = measure(shownTitle.replace(/\s+/g, " ").trim(), limits.titleFont);
  const descriptionWidth = measure(shownDescription.replace(/\s+/g, " ").trim(), limits.descriptionFont);
  const crumb = breadcrumbOf(props.url);
  const dirty = title !== props.title || description !== props.description || image !== props.image || focus !== props.focus;
  // 280 Where the page says its focus keyword, as it would show with these texts.
  const checks = focusChecks(focus, { title: shownTitle, description: shownDescription, path: props.path, h1: props.h1, summary: props.summary }, props.lang);
  // The picture is the saved address's, never the text being typed: a typed one shows a note
  // until it's saved.
  const imageShown = previewImage(props.image);
  const imageUnsaved = image.trim() !== props.image.trim();
  const field = "input w-full font-normal leading-relaxed";

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form action={savePageTextsAction} className="flex min-w-0 flex-col gap-5" aria-label="The page's texts">
        <input type="hidden" name="path" value={props.path} />
        <input type="hidden" name="lang" value={props.lang} />
        <input type="hidden" name="from" value={props.from} />

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Title
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={props.limits.maxTitle}
            placeholder={props.builtInTitle}
            dir={props.dir}
            lang={props.lang}
            disabled={!props.edit}
            aria-describedby="seo-title-meter"
            className={field}
          />
          <Meter id="seo-title-meter" letters={letters(shownTitle)} min={props.limits.titleMin} max={props.limits.titleMax} width={titleWidth} limit={limits.titlePx} empty={!shownTitle} />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Description
          <textarea
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={props.limits.maxDescription}
            rows={4}
            placeholder={props.builtInDescription}
            dir={props.dir}
            lang={props.lang}
            disabled={!props.edit}
            aria-describedby="seo-description-meter"
            className={`${field} min-h-[112px] resize-y py-2.5`}
          />
          <Meter id="seo-description-meter" letters={letters(shownDescription)} min={props.limits.descMin} max={props.limits.descMax} width={descriptionWidth} limit={limits.descriptionPx} empty={!shownDescription} />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Share image
          <input
            name="image"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            maxLength={props.limits.maxImage}
            placeholder="https://… or /images/…"
            dir="ltr"
            inputMode="url"
            disabled={!props.edit}
            aria-describedby="seo-image-hint"
            className={field}
          />
          <span id="seo-image-hint" className="text-xs leading-relaxed font-normal text-muted">
            {props.ownImage
              ? "This page draws its own share image, which comes first: an image set here is kept but doesn't show on it."
              : "An https address or a path of the site, best 1200 × 630. Empty: the site's usual image."}
          </span>
        </label>

        <div className="flex flex-col gap-1.5">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Focus keyword
            <input
              name="focus"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              maxLength={props.limits.maxFocus}
              placeholder="The words this page should be found for"
              dir={props.dir}
              lang={props.lang}
              disabled={!props.edit}
              aria-describedby="seo-focus-hint"
              className={field}
            />
          </label>
          <span id="seo-focus-hint" className="text-xs leading-relaxed text-muted">
            In this language. The bot brings it into the page&apos;s title or description when it fits, before any other keyword (unless the texts are the team&apos;s or the page is locked).
          </span>
          {checks.length ? (
            <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0" aria-label="Focus keyword checks" data-testid="focus-checks">
              {checks.map((c) => (
                <li key={c.id} className="flex items-start gap-2 text-[13px]" data-pass={c.pass === null ? "unknown" : String(c.pass)}>
                  <Icon
                    name={c.pass === null ? "help" : c.pass ? "check_circle" : "cancel"}
                    size={18}
                    className={c.pass === null ? "text-muted" : c.pass ? "text-success" : "text-danger"}
                  />
                  <span>
                    <span className="font-semibold">{c.label}</span>
                    <span className="text-muted"> · {c.pass === null ? c.hint : c.pass ? "Yes" : `No. ${c.hint}`}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <p className="m-0 text-xs leading-relaxed text-muted">
          An empty field shows the page&apos;s own text. Saved texts are the team&apos;s: the bot leaves them as they are until they&apos;re given back to it.
        </p>

        {props.edit ? (
          <div className="flex flex-wrap items-center gap-2">
            <SaveButton dirty={dirty} />
            {dirty ? (
              <button
                type="button"
                className={`${btn.ghost} h-11`}
                onClick={() => {
                  setTitle(props.title);
                  setDescription(props.description);
                  setImage(props.image);
                  setFocus(props.focus);
                }}
              >
                Discard
              </button>
            ) : null}
          </div>
        ) : null}
      </form>

      <section aria-label="Preview" className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-sm font-bold">In Google&apos;s results</h3>
          <div role="radiogroup" aria-label="Device" className="inline-flex rounded-full border border-line bg-white p-0.5">
            {(
              [
                ["desktop", "computer", "Computer"],
                ["mobile", "smartphone", "Phone"],
              ] as const
            ).map(([value, icon, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={device === value}
                onClick={() => setDevice(value)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors ${device === value ? "bg-midnight text-white" : "text-ink-3 hover:text-midnight"}`}
              >
                <Icon name={icon} size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-sand p-3 sm:p-4">
          <div
            className={`mx-auto rounded-xl bg-white transition-[max-width] duration-300 ease-out ${device === "mobile" ? "max-w-[380px] p-4 shadow-[0_1px_2px_rgba(14,13,36,0.06)]" : "max-w-[640px] p-4"}`}
            style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
          >
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#dadce0] bg-[#f1f3f4] text-[12px] font-bold text-[#202124] in-dark:border-[#3c4043] in-dark:bg-[#303134] in-dark:text-[#dadce0]">
                {crumb.site.slice(0, 1).toUpperCase()}
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-[14px] text-[#202124] in-dark:text-[#dadce0]">{crumb.site}</span>
                <span className="truncate text-[12px] text-[#4d5156] in-dark:text-[#bfbfbf]" dir="ltr">
                  {[`https://${crumb.site}`, ...crumb.trail].join(" › ")}
                </span>
              </span>
            </div>
            <p
              dir={props.dir}
              lang={props.lang}
              className={`m-0 mt-2 text-[#1a0dab] in-dark:text-[#99c3ff] ${device === "mobile" ? "text-[16px] leading-[22px]" : "text-[20px] leading-[26px]"}`}
              style={device === "mobile" ? { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" } : undefined}
            >
              {device === "mobile" ? shownTitle : fittedTitle.text}
            </p>
            <p dir={props.dir} lang={props.lang} className="m-0 mt-1 text-[14px] leading-[22px] text-[#4d5156] in-dark:text-[#bfbfbf]">
              {fittedDescription.text}
            </p>
          </div>
        </div>

        <h3 className="m-0 mt-2 text-sm font-bold">When shared</h3>
        <div className="overflow-hidden rounded-2xl border border-line bg-white sm:max-w-[520px]">
          <div className="relative flex aspect-[1200/630] items-center justify-center bg-ivory text-muted">
            {imageShown && !imageUnsaved && !props.ownImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- any address the team types, shown as it is
              <img src={imageShown} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs">
                <Icon name="image" size={28} />
                {props.ownImage ? "The page's own share image" : imageUnsaved && image.trim() ? "Save to see the new image" : "The site's usual image"}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 border-t border-line px-4 py-3" dir={props.dir} lang={props.lang}>
            <span className="text-[11px] tracking-wide text-muted uppercase" dir="ltr">
              {crumb.site}
            </span>
            <span className="line-clamp-1 text-sm font-bold text-midnight">{shownTitle}</span>
            <span className="line-clamp-2 text-[13px] text-ink-4">{shownDescription}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
