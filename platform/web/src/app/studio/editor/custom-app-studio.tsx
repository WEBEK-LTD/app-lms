"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { saveCustomAppLookAction, uploadCustomAppLogoAction } from "@/app/actions/studio-custom-app";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";
import { STUDIO_COLORS as C } from "./shared";

/**
 * 257 Studio for an app built from a custom app (Admin › Custom apps): the
 * banner, the fields its editor.json declares (labels already in the
 * dashboard's language), and the real app in a phone (its web build at
 * /custom-apps/<slug>/preview/), which takes every change at once.
 */

export type StudioField =
  | { id: string; label: string; note?: "publish"; type: "color" | "image" | "toggle" | "link" }
  | { id: string; label: string; note?: "publish"; type: "text"; maxLength: number; long?: boolean }
  | { id: string; label: string; note?: "publish"; type: "sections" | "toggles"; items: { id: string; label: string }[] }
  | { id: string; label: string; note?: "publish"; type: "links"; items: { id: string; label: string; default: string }[] };

export interface StudioGroup {
  id: string;
  title: string;
  fields: StudioField[];
}

type Words = Record<
  | "banner"
  | "bannerLine"
  | "preview"
  | "previewNote"
  | "save"
  | "saving"
  | "publishNote"
  | "noFields"
  | "backToDesign"
  | "uploadLogo"
  | "removeLogo"
  | "logoHint"
  | "textEn"
  | "textAr"
  | "on"
  | "off"
  | "moveUp"
  | "moveDown"
  | "linkHint"
  | "linkDefault",
  string
>;

type Values = Record<string, unknown>;

const SCREENS = [
  { id: "home", at: "/home" },
  { id: "welcome", at: "/welcome" },
  { id: "launch", at: "/launch?hold=1" },
] as const;

export function CustomAppStudio({
  name,
  slug,
  groups,
  defaults,
  initial,
  words,
  screenWords,
  lang,
}: {
  name: string;
  slug: string;
  groups: StudioGroup[];
  defaults: Values;
  initial: Values;
  words: Words;
  screenWords: Record<(typeof SCREENS)[number]["id"], string>;
  lang: string;
}) {
  const [values, setValues] = useState<Values>(initial);
  const [state, action, pending] = useActionState(saveCustomAppLookAction, initialFormState);
  const [previewLang, setPreviewLang] = useState<"en" | "ar">(lang === "ar" ? "ar" : "en");
  const [screen, setScreen] = useState<(typeof SCREENS)[number]["id"]>("home");
  const frame = useRef<HTMLIFrameElement>(null);
  const valuesRef = useRef(values);

  const send = useCallback(() => {
    const target = frame.current?.contentWindow;
    if (!target) return;
    // The preview reads the logo only from an https address: the platform's own.
    const out: Values = { ...valuesRef.current };
    if (typeof out.logo === "string" && out.logo.startsWith("/")) out.logo = `${window.location.origin}${out.logo}`;
    target.postMessage(JSON.stringify({ type: "yallapp-look", values: out }), window.location.origin);
  }, []);

  // The app in the frame says it's ready, then gets the current values; every change after is sent at once.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || typeof event.data !== "string") return;
      try {
        if (JSON.parse(event.data)?.type === "yallapp-look-ready") send();
      } catch {
        // Not the app's.
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [send]);
  useEffect(() => {
    valuesRef.current = values;
    send();
  }, [values, send]);

  // The app takes the keyboard as it starts and with each change it draws, so a field kept only the first letter typed
  // in it. Its own focus calls count only once the client is in the phone (a press in it, or Tab). Refused, not given
  // back after: in between, a colour picker or a phone's keyboard would close.
  const inPhone = useRef(false);
  const keepKeyboard = useCallback((phone: HTMLIFrameElement) => {
    try {
      const app = phone.contentWindow as (Window & typeof globalThis) | null;
      if (!app) return;
      const focus = app.HTMLElement.prototype.focus;
      app.HTMLElement.prototype.focus = function (options?: FocusOptions) {
        if (inPhone.current || app.document.hasFocus()) focus.call(this, options);
      };
      app.addEventListener("pointerdown", () => (inPhone.current = true), true);
    } catch {
      // Not on this origin: left as it is.
    }
  }, []);
  useEffect(() => {
    const back = (event: FocusEvent) => {
      if (event.target !== frame.current) inPhone.current = false;
    };
    document.addEventListener("focusin", back);
    return () => document.removeEventListener("focusin", back);
  }, []);

  const set = (id: string, value: unknown) => setValues((v) => ({ ...v, [id]: value }));
  const src = useMemo(() => {
    const at = SCREENS.find((s) => s.id === screen)!.at;
    return `/custom-apps/${slug}/preview/index.html?${new URLSearchParams({ lang: previewLang, theme: "light", at })}`;
  }, [slug, previewLang, screen]);
  // The frame's page may have loaded before this one was ready for it (onLoad below).
  useEffect(() => {
    if (frame.current) keepKeyboard(frame.current);
  }, [src, keepKeyboard]);

  const errors = state.errors ?? {};
  return (
    <div className="flex min-h-[calc(100dvh-var(--team-bar,0px))] flex-col" style={{ background: C.board, color: C.ink, fontFamily: "var(--font-studio), 'Cairo', system-ui, sans-serif" }} data-custom-app-studio={slug}>
      <div role="status" className="flex flex-wrap items-center gap-3 px-5 py-3" style={{ background: C.ink, color: C.board }} data-custom-app-banner="">
        <Icon name="design_services" className="text-[22px]" />
        <div className="flex min-w-0 flex-1 flex-col">
          <strong className="text-[15px]">{words.banner.replace("{name}", name)}</strong>
          <span className="text-[13px] opacity-80">{words.bannerLine}</span>
        </div>
      </div>
      <div className="grid flex-1 items-start justify-center gap-6 p-5 max-sm:p-3 lg:grid-cols-[minmax(0,620px)_auto]">
        <form action={action} className="flex min-w-0 flex-col gap-4">
          <input type="hidden" name="values" value={JSON.stringify(values)} />
          {groups.length === 0 ? (
            <p className="rounded-2xl p-5 text-sm" style={{ background: C.surface, border: `1px solid ${C.line}` }} data-custom-app-empty="">
              {words.noFields}
            </p>
          ) : null}
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`g-${group.id}`} className="flex flex-col gap-4 rounded-2xl p-5" style={{ background: C.surface, border: `1px solid ${C.line}` }} data-custom-app-group={group.id}>
              <h2 id={`g-${group.id}`} className="m-0 text-[17px] font-extrabold">
                {group.title}
              </h2>
              {group.fields.map((field) => (
                <FieldEditor key={field.id} field={field} value={values[field.id]} fallback={defaults[field.id]} errors={errors} words={words} onChange={(v) => set(field.id, v)} />
              ))}
            </section>
          ))}
          <p className="m-0 text-[13px]" style={{ color: C.muted }}>
            {words.publishNote}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="h-11 rounded-full px-6 text-sm font-bold" style={{ background: C.ink, color: C.board }}>
              {pending ? words.saving : words.save}
            </button>
            {state.message ? (
              <span role={state.ok ? "status" : "alert"} className="text-sm font-semibold" style={{ color: state.ok ? "var(--color-success)" : "var(--color-danger)" }}>
                {state.message}
              </span>
            ) : null}
          </div>
        </form>
        <aside className="flex flex-col items-center gap-3 lg:sticky lg:top-4" aria-label={words.preview}>
          <div className="flex flex-wrap items-center gap-2">
            {SCREENS.map((s) => (
              <button key={s.id} type="button" onClick={() => setScreen(s.id)} aria-pressed={screen === s.id} className="h-8 rounded-full px-3 text-xs font-bold" style={screen === s.id ? { background: C.ink, color: C.board } : { background: C.surface, border: `1px solid ${C.line}` }}>
                {screenWords[s.id]}
              </button>
            ))}
            {(["en", "ar"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setPreviewLang(l)} aria-pressed={previewLang === l} className="h-8 rounded-full px-3 text-xs font-bold" style={previewLang === l ? { background: C.ink, color: C.board } : { background: C.surface, border: `1px solid ${C.line}` }}>
                {l === "en" ? words.textEn : words.textAr}
              </button>
            ))}
          </div>
          <div className="overflow-hidden rounded-[44px] p-2.5" style={{ background: C.ink, width: 390 * 0.82 + 20, height: 844 * 0.82 + 20 }}>
            <div className="overflow-hidden rounded-[36px]" style={{ width: 390 * 0.82, height: 844 * 0.82 }}>
              <iframe
                ref={frame}
                key={src}
                src={src}
                title={words.preview}
                onLoad={(event) => {
                  keepKeyboard(event.currentTarget);
                  setTimeout(send, 400);
                }}
                style={{ width: 390, height: 844, border: 0, transform: "scale(0.82)", transformOrigin: "0 0" }}
                data-custom-app-preview=""
              />
            </div>
          </div>
          <span className="text-xs" style={{ color: C.muted }}>
            {words.previewNote}
          </span>
        </aside>
      </div>
    </div>
  );
}

function FieldEditor({ field, value, fallback, errors, words, onChange }: { field: StudioField; value: unknown; fallback: unknown; errors: Record<string, string>; words: Words; onChange: (v: unknown) => void }) {
  const id = `f-${field.id}`;
  const error = (key: string) =>
    errors[key] ? (
      <span role="alert" className="text-xs font-semibold" style={{ color: "var(--color-danger)" }}>
        {errors[key]}
      </span>
    ) : null;
  const label = (
    <span className="text-sm font-semibold">
      {field.label}
    </span>
  );
  const box = { background: C.board, border: `1px solid ${C.line}`, color: C.ink } as const;
  switch (field.type) {
    case "color": {
      const color = typeof value === "string" ? value : String(fallback);
      return (
        <div className="flex flex-col gap-1.5" data-field={field.id}>
          <label htmlFor={id}>{label}</label>
          <div className="flex items-center gap-2">
            <input id={id} type="color" value={color} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-10 w-14 cursor-pointer rounded-lg" style={box} />
            <input aria-label={field.label} value={color} onChange={(e) => onChange(e.target.value)} dir="ltr" className="h-10 w-28 rounded-lg px-2 font-mono text-sm" style={box} maxLength={7} />
            {color.toUpperCase() !== String(fallback).toUpperCase() ? (
              <button type="button" onClick={() => onChange(fallback)} className="text-xs font-bold underline">
                {words.backToDesign}
              </button>
            ) : null}
          </div>
          {error(field.id)}
        </div>
      );
    }
    case "image":
      return <LogoField field={field} value={typeof value === "string" ? value : null} words={words} onChange={onChange} error={error(field.id)} />;
    case "text": {
      const text = (value && typeof value === "object" ? value : {}) as Record<string, string>;
      return (
        <fieldset className="flex flex-col gap-2 border-0 p-0" data-field={field.id}>
          <legend className="mb-1">{label}</legend>
          {(["en", "ar"] as const).map((l) => {
            const props = {
              id: `${id}-${l}`,
              value: text[l] ?? "",
              maxLength: field.maxLength,
              dir: l === "ar" ? ("rtl" as const) : ("ltr" as const),
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...text, [l]: e.target.value }),
              className: "w-full rounded-lg px-3 py-2 text-sm",
              style: box,
            };
            return (
              <div key={l} className="flex flex-col gap-1">
                <label htmlFor={`${id}-${l}`} className="text-xs" style={{ color: C.muted }}>
                  {l === "en" ? words.textEn : words.textAr} · {(text[l] ?? "").length}/{field.maxLength}
                </label>
                {field.long ? <textarea rows={3} {...props} /> : <input {...props} />}
                {error(`${field.id}.${l}`)}
              </div>
            );
          })}
        </fieldset>
      );
    }
    case "toggle":
      return (
        <label className="flex items-center gap-2.5" data-field={field.id}>
          <input type="checkbox" checked={value === true} ref={keepChoice} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5" />
          {label}
        </label>
      );
    case "link":
      return (
        <div className="flex flex-col gap-1.5" data-field={field.id}>
          <label htmlFor={id}>{label}</label>
          <input id={id} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} dir="ltr" className="h-10 rounded-lg px-3 text-sm" style={box} maxLength={500} placeholder="/about/" />
          <span className="text-xs" style={{ color: C.muted }}>
            {words.linkHint}
          </span>
          {error(field.id)}
        </div>
      );
    case "sections": {
      const list = (Array.isArray(value) ? value : []) as { id: string; visible: boolean }[];
      const move = (i: number, by: number) => {
        const next = [...list];
        const [row] = next.splice(i, 1);
        next.splice(i + by, 0, row!);
        onChange(next);
      };
      return (
        <fieldset className="flex flex-col gap-2 border-0 p-0" data-field={field.id}>
          <legend className="mb-1">{label}</legend>
          <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
            {list.map((row, i) => {
              const item = field.items.find((x) => x.id === row.id);
              return (
                <li key={row.id} className="flex items-center gap-2 rounded-lg px-3 py-2" style={box} data-section={row.id}>
                  <label className="flex flex-1 items-center gap-2 text-sm">
                    <input type="checkbox" checked={row.visible} ref={keepChoice} onChange={(e) => onChange(list.map((r) => (r.id === row.id ? { ...r, visible: e.target.checked } : r)))} className="h-4 w-4" />
                    {item?.label ?? row.id}
                  </label>
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`${words.moveUp}: ${item?.label ?? row.id}`} className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-30">
                    <Icon name="arrow_upward" className="text-[18px]" />
                  </button>
                  <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`${words.moveDown}: ${item?.label ?? row.id}`} className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-30">
                    <Icon name="arrow_downward" className="text-[18px]" />
                  </button>
                </li>
              );
            })}
          </ol>
          {error(field.id)}
        </fieldset>
      );
    }
    case "toggles": {
      const map = (value && typeof value === "object" ? value : {}) as Record<string, boolean>;
      return (
        <fieldset className="flex flex-col gap-2 border-0 p-0" data-field={field.id}>
          <legend className="mb-1">{label}</legend>
          {field.items.map((item) => (
            <label key={item.id} className="flex items-center gap-2.5 text-sm" data-toggle={item.id}>
              <input type="checkbox" checked={map[item.id] !== false} ref={keepChoice} onChange={(e) => onChange({ ...map, [item.id]: e.target.checked })} className="h-5 w-5" />
              {item.label}
            </label>
          ))}
        </fieldset>
      );
    }
    case "links": {
      const map = (value && typeof value === "object" ? value : {}) as Record<string, string>;
      return (
        <fieldset className="flex flex-col gap-2.5 border-0 p-0" data-field={field.id}>
          <legend className="mb-1">{label}</legend>
          {field.items.map((item) => (
            <div key={item.id} className="flex flex-col gap-1" data-link={item.id}>
              <label htmlFor={`${id}-${item.id}`} className="text-xs" style={{ color: C.muted }}>
                {item.label}
              </label>
              <input
                id={`${id}-${item.id}`}
                value={map[item.id] ?? ""}
                onChange={(e) => onChange({ ...map, [item.id]: e.target.value })}
                dir="ltr"
                className="h-10 rounded-lg px-3 text-sm"
                style={box}
                maxLength={500}
                placeholder={item.default}
              />
              {error(`${field.id}.${item.id}`)}
            </div>
          ))}
          <span className="text-xs" style={{ color: C.muted }}>
            {words.linkHint}
          </span>
        </fieldset>
      );
    }
  }
}

function LogoField({ field, value, words, onChange, error }: { field: StudioField; value: string | null; words: Words; onChange: (v: unknown) => void; error: React.ReactNode }) {
  const [state, upload, pending] = useActionState(uploadCustomAppLogoAction, initialFormState);
  const last = useRef<string | null>(null);
  useEffect(() => {
    const url = state.values?.url;
    if (state.ok && url && url !== last.current) {
      last.current = url;
      onChange(url);
    }
  }, [state, onChange]);
  return (
    <div className="flex flex-col gap-1.5" data-field={field.id}>
      <span className="text-sm font-semibold">{field.label}</span>
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- the client's uploaded logo, shown as it is */}
        {value ? <img src={value} alt="" className="h-14 w-14 rounded-xl object-contain" style={{ background: C.board, border: `1px solid ${C.line}` }} /> : null}
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-bold" style={{ background: C.board, border: `1px solid ${C.line}` }}>
          <Icon name="upload" className="text-[18px]" />
          {pending ? words.saving : words.uploadLogo}
          <input
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const data = new FormData();
              data.set("image", file);
              upload(data);
            }}
          />
        </label>
        {value ? (
          <button type="button" onClick={() => onChange(null)} className="text-xs font-bold underline">
            {words.removeLogo}
          </button>
        ) : null}
      </div>
      <span className="text-xs" style={{ color: C.muted }}>
        {words.logoHint}
      </span>
      {state.message && !state.ok ? (
        <span role="alert" className="text-xs font-semibold" style={{ color: "var(--color-danger)" }}>
          {state.message}
        </span>
      ) : null}
      {error}
    </div>
  );
}
