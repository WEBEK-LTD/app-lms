"use client";

import { useId, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { deleteCardAction, moveCardAction, resetYallappCardAction, saveCardAction, setCardPublishedAction, uploadCardImageAction, type CardActionResult } from "@/app/actions/admin-cards";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import type { DashboardMessages } from "@/i18n/dashboard";
import { slugFrom, YALLAPP_CARD_ID, type CardError } from "@/lib/cards/rules";
import { CARD_LIMITS, SOCIAL_NAMES, SOCIAL_NETWORKS, type BusinessCard, type CardKind, type CardText, type SocialNetwork } from "@/lib/cards/types";

/**
 * 290 Admin › Settings › Business cards: the list in its order (move, publish
 * or hide, open, edit, delete) and the editor of one card. Texts come in
 * English, Arabic and Turkish (a tab each; English is required). Pictures
 * are made smaller in the browser before they're sent, so the contact file
 * a phone saves stays small. The words are the page's (i18n/dashboard/cards.ts).
 */

type M = DashboardMessages["cards"];

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));

type TextDraft = Record<Lang, string>;
interface SocialDraft {
  key: string;
  network: SocialNetwork | "";
  url: string;
}
interface WorkDraft {
  key: string;
  id: string;
  title: TextDraft;
  line: TextDraft;
  image: string;
  url: string;
}
interface Draft {
  id: string | null;
  kind: CardKind;
  slug: string;
  slugTouched: boolean;
  published: boolean;
  oldSlugs: string[];
  name: TextDraft;
  title: TextDraft;
  bio: TextDraft;
  location: TextDraft;
  photo: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  bookingUrl: string;
  socials: SocialDraft[];
  portfolio: WorkDraft[];
}

let keys = 0;
const nextKey = () => `k${++keys}`;
const textDraft = (text?: CardText): TextDraft => ({ en: text?.en ?? "", ar: text?.ar ?? "", tr: text?.tr ?? "" });

function draftOf(card: BusinessCard | null): Draft {
  return {
    id: card?.id ?? null,
    kind: card?.kind ?? "person",
    slug: card?.slug ?? "",
    slugTouched: Boolean(card),
    published: card?.published ?? true,
    oldSlugs: card?.oldSlugs ?? [],
    name: textDraft(card?.name),
    title: textDraft(card?.title),
    bio: textDraft(card?.bio),
    location: textDraft(card?.location),
    photo: card?.photo ?? "",
    phone: card?.phone ?? "",
    whatsapp: card?.whatsapp ?? "",
    email: card?.email ?? "",
    website: card?.website ?? "",
    bookingUrl: card?.bookingUrl ?? "",
    socials: (card?.socials ?? []).map((s) => ({ key: nextKey(), network: s.network, url: s.url })),
    portfolio: (card?.portfolio ?? []).map((w) => ({ key: nextKey(), id: w.id, title: textDraft(w.title), line: textDraft(w.line), image: w.image, url: w.url ?? "" })),
  };
}

/** What the server checks (lib/cards/rules.ts `checkCard`). */
function cardInput(d: Draft) {
  return {
    kind: d.kind,
    slug: d.slug,
    published: d.published,
    oldSlugs: d.oldSlugs,
    name: d.name,
    title: d.title,
    bio: d.bio,
    location: d.location,
    photo: d.photo,
    phone: d.phone,
    whatsapp: d.whatsapp,
    email: d.email,
    website: d.website,
    bookingUrl: d.bookingUrl,
    socials: d.socials.map((s) => ({ network: s.network, url: s.url })),
    portfolio: d.portfolio.map((w) => ({ id: w.id, title: w.title, line: w.line, image: w.image, url: w.url })),
  };
}

/** A picture made smaller in the browser: PNG stays PNG (a logo's clear background), the rest becomes JPEG. */
async function shrink(file: File, max: number): Promise<Blob> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const png = file.type === "image/png";
    if (scale === 1 && file.type === "image/jpeg" && file.size <= 400_000) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    if (!png) {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, png ? "image/png" : "image/jpeg", 0.86));
    return blob ?? file;
  } catch {
    return file;
  }
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? `${words[0]![0]}${words[words.length - 1]![0]}` : (words[0]?.slice(0, 2) ?? "")).toUpperCase();
}

function Thumb({ src, name, round, size = 48 }: { src: string | null; name: string; round: boolean; size?: number }) {
  const shape = round ? "rounded-full" : "rounded-xl";
  if (!src) {
    return (
      <span aria-hidden="true" style={{ width: size, height: size }} className={`flex flex-none items-center justify-center bg-sand text-sm font-extrabold text-ink-3 ${shape}`}>
        {initials(name)}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- a small preview of the team's own picture
  return <img src={src} alt="" width={size} height={size} style={{ width: size, height: size }} className={`flex-none border border-line bg-sand object-cover ${shape}`} />;
}

const errorText = (m: M, code: CardError | undefined) => (code ? m.errors[code] : undefined);

// ---------------------------------------------------------------------------

export function CardsEditor({ m, cards, savedYallapp, hubUrl, readOnly }: { m: M; cards: BusinessCard[]; savedYallapp: boolean; hubUrl: string; readOnly: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const hubPath = new URL(hubUrl).pathname;

  const run = (action: () => Promise<CardActionResult>) => {
    setMessage(null);
    start(async () => {
      const result = await action().catch((): CardActionResult => ({ ok: false, error: "failed" }));
      if (result.ok) router.refresh();
      else setMessage({ ok: false, text: m.errors[result.error] });
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hubUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(m.copyLink, hubUrl);
    }
  };

  if (editing) {
    return (
      <CardForm
        m={m}
        initial={editing}
        readOnly={readOnly}
        onDone={(saved) => {
          setEditing(null);
          if (saved) {
            setMessage({ ok: true, text: m.saved });
            router.refresh();
          }
        }}
      />
    );
  }

  return (
    <section aria-labelledby="h-cards" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6" data-cards-admin="">
      <div className="flex flex-col gap-1">
        <h2 id="h-cards" className="m-0 text-[19px] font-bold">
          {m.title}
        </h2>
        <p className="m-0 text-[15px] leading-relaxed text-ink-4">
          {m.intro.split("{link}")[0]}
          <a href={hubPath} target="_blank" rel="noopener noreferrer" className="font-semibold" dir="ltr">
            {hubUrl.replace(/^https?:\/\//, "")}
          </a>
          {m.intro.split("{link}")[1]}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={hubPath} target="_blank" rel="noopener noreferrer" className={`${btn.secondary} h-10 px-4 text-sm`}>
          <Icon name="open_in_new" size={18} />
          {m.openHub}
        </a>
        <button type="button" onClick={copy} className={`${btn.secondary} h-10 px-4 text-sm`}>
          <Icon name={copied ? "check" : "content_copy"} size={18} />
          {copied ? m.copied : m.copyLink}
        </button>
        <button type="button" onClick={() => setEditing(draftOf(null))} disabled={readOnly || pending} className={`${btn.primary} h-10 px-4 text-sm`} data-card-add="">
          <Icon name="add" size={18} />
          {m.add}
        </button>
      </div>
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={`m-0 rounded-xl px-4 py-3 text-[15px] font-semibold ${message.ok ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}>
          {message.text}
        </p>
      ) : null}
      <h3 className="m-0 mt-1 text-[15px] font-bold text-muted">{m.list}</h3>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0" aria-busy={pending || undefined}>
        {cards.map((card, i) => {
          const name = card.name.en;
          const path = `${hubPath}/${card.slug}`;
          const builtIn = card.id === YALLAPP_CARD_ID && !savedYallapp;
          return (
            <li key={card.id} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-3" data-card-row={card.slug}>
              <div className="flex min-w-0 items-center gap-3">
                <Thumb src={card.photo} name={name} round={card.kind === "person"} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold">{name}</span>
                    <span className={`inline-flex items-center rounded-xl px-2.5 py-0.5 text-xs font-bold ${card.published ? "bg-success-bg text-success" : "bg-line-soft text-muted"}`}>{card.published ? m.published : m.hidden}</span>
                    <span className="inline-flex items-center rounded-xl bg-sand px-2.5 py-0.5 text-xs font-bold text-ink-3">{card.kind === "company" ? m.company : m.person}</span>
                    {builtIn ? <span className="inline-flex items-center rounded-xl bg-peach px-2.5 py-0.5 text-xs font-bold text-midnight">{m.builtIn}</span> : null}
                  </div>
                  <span className="truncate text-sm text-muted" dir="ltr">
                    {path}
                  </span>
                  {builtIn ? <span className="text-xs text-muted">{m.builtInHint}</span> : null}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:ps-[60px]">
                <button type="button" onClick={() => run(() => moveCardAction({ id: card.id, direction: "up" }))} disabled={readOnly || pending || i === 0} aria-label={fill(m.moveUp, { name })} className={`${btn.pill} h-9 w-9 px-0`}>
                  <Icon name="arrow_upward" size={18} />
                </button>
                <button type="button" onClick={() => run(() => moveCardAction({ id: card.id, direction: "down" }))} disabled={readOnly || pending || i === cards.length - 1} aria-label={fill(m.moveDown, { name })} className={`${btn.pill} h-9 w-9 px-0`}>
                  <Icon name="arrow_downward" size={18} />
                </button>
                <button type="button" onClick={() => run(() => setCardPublishedAction({ id: card.id, published: !card.published }))} disabled={readOnly || pending} className={`${btn.pill} h-9`} data-card-publish={card.slug}>
                  <Icon name={card.published ? "visibility_off" : "visibility"} size={18} />
                  {card.published ? m.hide : m.publish}
                </button>
                <a href={card.published ? path : `${path}?preview=1`} target="_blank" rel="noopener noreferrer" aria-label={fill(card.published ? m.openName : m.previewName, { name })} className={`${btn.pill} h-9`} data-card-open={card.slug}>
                  <Icon name="open_in_new" size={18} />
                  {card.published ? m.open : m.preview}
                </a>
                <button type="button" onClick={() => setEditing(draftOf(card))} disabled={pending} aria-label={fill(m.editName, { name })} className={`${btn.pill} h-9`} data-card-edit={card.slug}>
                  <Icon name="edit" size={18} />
                  {m.edit}
                </button>
                {card.id === YALLAPP_CARD_ID ? (
                  savedYallapp ? (
                    <button type="button" onClick={() => window.confirm(m.backConfirm) && run(() => resetYallappCardAction())} disabled={readOnly || pending} className={`${btn.pill} h-9`}>
                      <Icon name="undo" size={18} />
                      {m.backToBuiltIn}
                    </button>
                  ) : null
                ) : (
                  <button
                    type="button"
                    onClick={() => window.confirm(fill(m.deleteConfirm, { name })) && run(() => deleteCardAction({ id: card.id }))}
                    disabled={readOnly || pending}
                    aria-label={fill(m.deleteName, { name })}
                    className={`${btn.pill} h-9 w-9 px-0 text-danger hover:border-danger hover:text-danger`}
                  >
                    <Icon name="delete" size={18} />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ---------------------------------------------------------------------------
// One card.

function Label({ htmlFor, children, hint, hintId }: { htmlFor: string; children: ReactNode; hint?: string; hintId?: string }) {
  return (
    <>
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {children}
      </label>
      {hint ? (
        <span id={hintId} className="order-last text-xs text-muted">
          {hint}
        </span>
      ) : null}
    </>
  );
}

function Problem({ id, text }: { id: string; text?: string }) {
  return text ? (
    <span id={id} className="order-last text-[13px] font-semibold text-danger">
      {text}
    </span>
  ) : null;
}

function Input({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  type = "text",
  lang,
  multiline = false,
  placeholder,
  maxLength,
  disabled,
  ltr = false,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  lang?: Lang;
  multiline?: boolean;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  ltr?: boolean;
}) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    value,
    placeholder,
    maxLength,
    disabled,
    lang,
    dir: ltr ? "ltr" : lang ? LANG_INFO[lang].dir : undefined,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: "input",
  } as const;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} hint={hint} hintId={`${id}-hint`}>
        {label}
      </Label>
      {multiline ? <textarea {...common} rows={4} onChange={(e) => onChange(e.target.value)} /> : <input {...common} type={type} onChange={(e) => onChange(e.target.value)} />}
      <Problem id={`${id}-error`} text={error} />
    </div>
  );
}

function ImagePicker({ m, id, label, value, round, max, error, disabled, hideLabel = false, onChange }: { m: M; id: string; label: string; value: string; round: boolean; max: number; error?: string; disabled?: boolean; hideLabel?: boolean; onChange: (src: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setFailed(false);
    try {
      const blob = await shrink(file, max);
      const data = new FormData();
      data.append("image", blob, blob.type === "image/png" ? "image.png" : blob.type === "image/webp" ? "image.webp" : "image.jpg");
      const result = await uploadCardImageAction(data);
      if (result.ok) onChange(result.src);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  const problem = failed ? m.errors.image : error;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={`${id}-label`} className={hideLabel ? "sr-only" : "text-sm font-semibold"}>
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-3">
        {value ? <Thumb src={value} name="" round={round} size={64} /> : <span className="flex h-16 w-16 flex-none items-center justify-center rounded-xl border border-dashed border-line-strong text-muted"><Icon name="image" size={22} /></span>}
        <input ref={input} id={id} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-labelledby={`${id}-label`} disabled={disabled || busy} onChange={(e) => void pick(e.target.files?.[0])} data-card-image={id} />
        <button type="button" onClick={() => input.current?.click()} disabled={disabled || busy} className={`${btn.secondary} h-9 px-3 text-sm`}>
          <Icon name={busy ? "progress_activity" : "upload"} size={18} className={busy ? "animate-spin" : undefined} />
          {busy ? m.uploading : value ? m.change : m.upload}
        </button>
        {value ? (
          <button type="button" onClick={() => onChange("")} disabled={disabled || busy} className={`${btn.ghost} h-9 px-3 text-sm`}>
            {m.remove}
          </button>
        ) : (
          <span className="text-sm text-muted">{m.noImage}</span>
        )}
      </div>
      <span className="text-xs text-muted">{m.photoHint}</span>
      <Problem id={`${id}-error`} text={problem} />
    </div>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 border-t border-line-soft p-0 pt-5">
      <legend className="float-left mb-1 w-full p-0 text-[16px] font-bold">{title}</legend>
      {hint ? <p className="m-0 -mt-2 text-sm text-muted">{hint}</p> : null}
      {children}
    </fieldset>
  );
}

function CardForm({ m, initial, readOnly, onDone }: { m: M; initial: Draft; readOnly: boolean; onDone: (saved: boolean) => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [lang, setLang] = useState<Lang>("en");
  const [errors, setErrors] = useState<Record<string, CardError>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const uid = useId();
  const f = (name: string) => `${uid}-${name}`;
  const yallapp = initial.id === YALLAPP_CARD_ID;
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((prev) => ({ ...prev, [key]: value }));
  const setText = (key: "name" | "title" | "bio" | "location", value: string) =>
    setD((prev) => {
      const next = { ...prev, [key]: { ...prev[key], [lang]: value } };
      // A new card's address follows its English name until it's changed by hand.
      if (key === "name" && lang === "en" && !prev.slugTouched) next.slug = slugFrom(value);
      return next;
    });
  const err = (path: string) => errorText(m, errors[path]);
  const langHasErrors = (l: Lang) => Object.keys(errors).some((k) => k.endsWith(`.${l}`));
  const titleName = initial.name.en || m.newCard;

  const save = () => {
    setFailure(null);
    start(async () => {
      try {
        const result = await saveCardAction({ id: d.id, card: cardInput(d) });
        if (result.ok) {
          onDone(true);
          return;
        }
        if (result.errors) {
          setErrors(result.errors);
          const firstLang = LANGS.find(langHasErrorsIn(result.errors));
          if (firstLang && !Object.keys(result.errors).some((k) => k.endsWith(`.${lang}`))) setLang(firstLang);
          setFailure(m.fixErrors);
        } else setFailure(m.errors[result.error]);
      } catch {
        setFailure(m.errors.failed);
      }
    });
  };

  const textInputs = (l: Lang) => (
    <div key={l} className="grid gap-4 sm:grid-cols-2">
      <Input id={f(`name-${l}`)} label={m.name} lang={l} value={d.name[l]} onChange={(v) => setText("name", v)} error={err(`name.${l}`)} maxLength={CARD_LIMITS.name} placeholder={l === "en" ? undefined : d.name.en} disabled={readOnly} />
      <Input id={f(`title-${l}`)} label={m.jobTitle} hint={m.jobTitleHint} lang={l} value={d.title[l]} onChange={(v) => setText("title", v)} error={err(`title.${l}`)} maxLength={CARD_LIMITS.title} placeholder={l === "en" ? undefined : d.title.en} disabled={readOnly} />
      <div className="sm:col-span-2">
        <Input id={f(`bio-${l}`)} label={m.bio} lang={l} multiline value={d.bio[l]} onChange={(v) => setText("bio", v)} error={err(`bio.${l}`)} maxLength={CARD_LIMITS.bio} placeholder={l === "en" ? undefined : d.bio.en} disabled={readOnly} />
      </div>
      <Input id={f(`location-${l}`)} label={m.location} hint={m.locationHint} lang={l} value={d.location[l]} onChange={(v) => setText("location", v)} error={err(`location.${l}`)} maxLength={CARD_LIMITS.location} placeholder={l === "en" ? undefined : d.location.en} disabled={readOnly} />
    </div>
  );

  const updateSocial = (key: string, change: Partial<SocialDraft>) => set("socials", d.socials.map((s) => (s.key === key ? { ...s, ...change } : s)));
  const updateWork = (key: string, change: (w: WorkDraft) => WorkDraft) => set("portfolio", d.portfolio.map((w) => (w.key === key ? change(w) : w)));
  const moveWork = (at: number, by: -1 | 1) => {
    const list = [...d.portfolio];
    const to = at + by;
    if (to < 0 || to >= list.length) return;
    [list[at], list[to]] = [list[to]!, list[at]!];
    set("portfolio", list);
  };

  return (
    <section aria-labelledby={f("h")} className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6" data-card-form="">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => onDone(false)} aria-label={m.backToList} className={`${btn.pill} h-9 w-9 px-0`}>
          <Icon name="arrow_back" size={18} className="rtl:-scale-x-100" />
        </button>
        <h2 id={f("h")} className="m-0 min-w-0 flex-1 text-[19px] font-bold">
          {initial.id ? fill(m.editing, { name: titleName }) : m.newCard}
        </h2>
      </div>

      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!readOnly) save();
        }}
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1.5 p-0 text-sm font-semibold">{m.kind}</legend>
            <div className="flex flex-wrap gap-2">
              {(["person", "company"] as const).map((kind) => (
                <label key={kind} className={`flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border px-3 text-sm font-semibold ${d.kind === kind ? "border-midnight" : "border-line-strong"}`}>
                  <input type="radio" name={f("kind")} value={kind} checked={d.kind === kind} onChange={() => set("kind", kind)} disabled={readOnly} className="h-4 w-4 accent-midnight" />
                  {kind === "person" ? m.kindPerson : m.kindCompany}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={f("slug")} hint={m.addressHint} hintId={f("slug-hint")}>
              {m.address}
            </Label>
            <div className="flex min-w-0 items-stretch" dir="ltr">
              <span className="flex items-center rounded-s-[10px] border border-e-0 border-line-strong bg-sand px-3 text-sm whitespace-nowrap text-muted">/card/</span>
              <input
                id={f("slug")}
                value={d.slug}
                onChange={(e) => setD((prev) => ({ ...prev, slug: e.target.value.toLowerCase(), slugTouched: true }))}
                className="input min-w-0 flex-1 rounded-s-none"
                maxLength={CARD_LIMITS.slugMax}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={errors.slug ? true : undefined}
                aria-describedby={`${f("slug-hint")}${errors.slug ? ` ${f("slug-error")}` : ""}`}
                disabled={readOnly}
                data-card-slug=""
              />
            </div>
            <Problem id={f("slug-error")} text={err("slug")} />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-semibold">
          <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} disabled={readOnly} className="h-4 w-4 accent-midnight" data-card-published="" />
          {m.publishedField}
        </label>

        <Group title={m.textsIn} hint={m.textsHint}>
          <div role="tablist" aria-label={m.textsIn} className="flex flex-wrap gap-1.5">
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                id={f(`tab-${l}`)}
                aria-selected={lang === l}
                aria-controls={f(`panel-${l}`)}
                onClick={() => setLang(l)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-bold ${lang === l ? "border-midnight bg-midnight text-white" : "border-line-strong bg-white text-midnight"}`}
                lang={l}
              >
                {LANG_INFO[l].nativeName}
                {langHasErrors(l) ? (
                  <>
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-danger" />
                    <span className="sr-only">{fill(m.hasErrors, { language: LANG_INFO[l].nativeName })}</span>
                  </>
                ) : null}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={f(`panel-${lang}`)} aria-labelledby={f(`tab-${lang}`)}>
            {textInputs(lang)}
          </div>
        </Group>

        <Group title={d.kind === "company" ? m.logo : m.photo}>
          <ImagePicker m={m} id={f("photo")} label={d.kind === "company" ? m.logo : m.photo} value={d.photo} round={d.kind === "person"} max={640} error={err("photo")} disabled={readOnly} hideLabel onChange={(src) => set("photo", src)} />
        </Group>

        <Group title={m.contact} hint={yallapp ? m.yallappContactHint : undefined}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id={f("whatsapp")} label={m.whatsapp} hint={m.phoneHint} type="tel" ltr value={d.whatsapp} onChange={(v) => set("whatsapp", v)} error={err("whatsapp")} placeholder="+90 555 123 45 67" disabled={readOnly} />
            <Input id={f("phone")} label={m.phone} hint={m.phoneHint} type="tel" ltr value={d.phone} onChange={(v) => set("phone", v)} error={err("phone")} placeholder="+90 555 123 45 67" disabled={readOnly} />
            <Input id={f("email")} label={m.email} type="email" ltr value={d.email} onChange={(v) => set("email", v)} error={err("email")} maxLength={CARD_LIMITS.email} disabled={readOnly} />
            <Input id={f("website")} label={m.website} type="url" ltr value={d.website} onChange={(v) => set("website", v)} error={err("website")} placeholder="https://" maxLength={CARD_LIMITS.url} disabled={readOnly} />
            <div className="sm:col-span-2">
              <Input id={f("booking")} label={m.booking} hint={m.bookingHint} type="url" ltr value={d.bookingUrl} onChange={(v) => set("bookingUrl", v)} error={err("bookingUrl")} placeholder="https://" maxLength={CARD_LIMITS.url} disabled={readOnly} />
            </div>
          </div>
        </Group>

        <Group title={m.socials}>
          {d.socials.length ? (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {d.socials.map((s, i) => (
                <li key={s.key} className="grid items-start gap-2 sm:grid-cols-[180px_minmax(0,1fr)_auto]" data-card-social-row={i}>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label htmlFor={f(`net-${s.key}`)} className="text-sm font-semibold">
                      {m.network}
                    </label>
                    <select id={f(`net-${s.key}`)} value={s.network} onChange={(e) => updateSocial(s.key, { network: e.target.value as SocialNetwork | "" })} className="input" disabled={readOnly} aria-invalid={errors[`socials.${i}.network`] ? true : undefined}>
                      <option value="">{m.chooseNetwork}</option>
                      {SOCIAL_NETWORKS.map((n) => (
                        <option key={n} value={n}>
                          {SOCIAL_NAMES[n]}
                        </option>
                      ))}
                    </select>
                    <Problem id={f(`net-${s.key}-error`)} text={err(`socials.${i}.network`)} />
                  </div>
                  <Input id={f(`url-${s.key}`)} label={m.link} type="url" ltr value={s.url} onChange={(v) => updateSocial(s.key, { url: v })} error={err(`socials.${i}.url`)} placeholder="https://" maxLength={CARD_LIMITS.url} disabled={readOnly} />
                  <button type="button" onClick={() => set("socials", d.socials.filter((x) => x.key !== s.key))} disabled={readOnly} aria-label={fill(m.removeSocial, { number: i + 1 })} className={`${btn.pill} mt-7 h-10 w-10 px-0`}>
                    <Icon name="close" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Problem id={f("socials-error")} text={err("socials")} />
          {d.socials.length < CARD_LIMITS.socials ? (
            <button type="button" onClick={() => set("socials", [...d.socials, { key: nextKey(), network: "", url: "" }])} disabled={readOnly} className={`${btn.secondary} h-10 self-start px-4 text-sm`}>
              <Icon name="add" size={18} />
              {m.addSocial}
            </button>
          ) : null}
        </Group>

        <Group title={m.work} hint={fill(m.workHint, { count: CARD_LIMITS.portfolio })}>
          {d.portfolio.length ? (
            <ol className="m-0 flex list-none flex-col gap-4 p-0">
              {d.portfolio.map((w, i) => (
                <li key={w.key} className="flex flex-col gap-4 rounded-xl border border-line bg-sand p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex-1 text-sm font-bold">{fill(m.workItem, { number: i + 1 })}</span>
                    <button type="button" onClick={() => moveWork(i, -1)} disabled={readOnly || i === 0} aria-label={fill(m.moveWorkUp, { number: i + 1 })} className={`${btn.pill} h-9 w-9 px-0`}>
                      <Icon name="arrow_upward" size={18} />
                    </button>
                    <button type="button" onClick={() => moveWork(i, 1)} disabled={readOnly || i === d.portfolio.length - 1} aria-label={fill(m.moveWorkDown, { number: i + 1 })} className={`${btn.pill} h-9 w-9 px-0`}>
                      <Icon name="arrow_downward" size={18} />
                    </button>
                    <button type="button" onClick={() => set("portfolio", d.portfolio.filter((x) => x.key !== w.key))} disabled={readOnly} aria-label={fill(m.removeWork, { number: i + 1 })} className={`${btn.pill} h-9 w-9 px-0 text-danger hover:border-danger hover:text-danger`}>
                      <Icon name="delete" size={18} />
                    </button>
                  </div>
                  <ImagePicker m={m} id={f(`work-img-${w.key}`)} label={m.workImage} value={w.image} round={false} max={1200} error={err(`portfolio.${i}.image`)} disabled={readOnly} onChange={(src) => updateWork(w.key, (x) => ({ ...x, image: src }))} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id={f(`work-title-${w.key}-${lang}`)}
                      label={`${m.workTitle} · ${LANG_INFO[lang].nativeName}`}
                      lang={lang}
                      value={w.title[lang]}
                      onChange={(v) => updateWork(w.key, (x) => ({ ...x, title: { ...x.title, [lang]: v } }))}
                      error={err(`portfolio.${i}.title.${lang}`)}
                      maxLength={CARD_LIMITS.workTitle}
                      placeholder={lang === "en" ? undefined : w.title.en}
                      disabled={readOnly}
                    />
                    <Input
                      id={f(`work-line-${w.key}-${lang}`)}
                      label={`${m.workLine} · ${LANG_INFO[lang].nativeName}`}
                      lang={lang}
                      value={w.line[lang]}
                      onChange={(v) => updateWork(w.key, (x) => ({ ...x, line: { ...x.line, [lang]: v } }))}
                      error={err(`portfolio.${i}.line.${lang}`)}
                      maxLength={CARD_LIMITS.workLine}
                      placeholder={lang === "en" ? undefined : w.line.en}
                      disabled={readOnly}
                    />
                    <div className="sm:col-span-2">
                      <Input id={f(`work-url-${w.key}`)} label={m.workLink} type="url" ltr value={w.url} onChange={(v) => updateWork(w.key, (x) => ({ ...x, url: v }))} error={err(`portfolio.${i}.url`)} placeholder="https://" maxLength={CARD_LIMITS.url} disabled={readOnly} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
          <Problem id={f("work-error")} text={err("portfolio")} />
          {d.portfolio.length < CARD_LIMITS.portfolio ? (
            <button
              type="button"
              onClick={() => set("portfolio", [...d.portfolio, { key: nextKey(), id: "", title: textDraft(), line: textDraft(), image: "", url: "" }])}
              disabled={readOnly}
              className={`${btn.secondary} h-10 self-start px-4 text-sm`}
            >
              <Icon name="add" size={18} />
              {m.addWork}
            </button>
          ) : null}
        </Group>

        {d.oldSlugs.length ? (
          <Group title={m.oldAddresses} hint={m.oldAddressesHint}>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {d.oldSlugs.map((old) => (
                <li key={old} className="inline-flex h-9 items-center gap-1 rounded-full border border-line-strong bg-white ps-3 pe-1 text-sm" dir="ltr" data-card-old={old}>
                  /card/{old}
                  <button type="button" onClick={() => set("oldSlugs", d.oldSlugs.filter((s) => s !== old))} disabled={readOnly} aria-label={fill(m.removeOld, { path: `/card/${old}` })} className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-midnight">
                    <Icon name="close" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </Group>
        ) : null}

        {failure ? (
          <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-[15px] font-semibold text-danger">
            {failure}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 border-t border-line-soft pt-5">
          <button type="submit" disabled={readOnly || pending} className={`${btn.primary} h-11`} data-card-save-form="">
            {pending ? <Icon name="progress_activity" size={20} className="animate-spin" /> : null}
            {pending ? m.saving : m.save}
          </button>
          <button type="button" onClick={() => onDone(false)} disabled={pending} className={`${btn.secondary} h-11`}>
            {m.cancel}
          </button>
        </div>
      </form>
    </section>
  );
}

/** Whether a language's tab has an error, for a list of errors. */
const langHasErrorsIn = (errors: Record<string, CardError>) => (l: Lang) => Object.keys(errors).some((k) => k.endsWith(`.${l}`));
