"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SitePageCreateResult } from "@/app/actions/site-editor";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { customPagePath, PAGE_LAYOUTS, slugify, type PageLayout } from "@/lib/site-editor/custom-pages";
import { fieldProblem, META_FIELDS, ownText, PAGE_SLUG_MAX } from "@/lib/site-editor/document";
import type { PageMeta, SiteDocument } from "@/lib/site-editor/types";
import { ImageField } from "./panel";

/**
 * 281 The site editor's pages made from scratch: "+ New page" (its title,
 * its address and the layout it starts from) and a page's settings (its
 * title and description per language, its address and its share image,
 * taking it off the site, deleting it).
 */

function Dialog({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>("input, textarea, .yse-pri, button")?.focus();
  }, []);
  return (
    <div className="yse-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`yse-dlg${wide ? " yse-dlg-wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="yse-dlg-p" ref={box}>
        <h3 id="yse-dlg-p">{title}</h3>
        {children}
      </div>
    </div>
  );
}

/** The three addresses of a page, as visitors type them. */
function Addresses({ slug }: { slug: string }) {
  if (!slug) return null;
  return (
    <span className="yse-hint yse-hint-tight" dir="ltr">
      {customPagePath(slug, "en")}, {customPagePath(slug, "ar")} and {customPagePath(slug, "tr")}
    </span>
  );
}

export function NewPageDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (input: { title: string; slug: string; layout: PageLayout }) => Promise<SitePageCreateResult> }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [typed, setTyped] = useState(false);
  const [layout, setLayout] = useState<PageLayout>("landing");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; field?: "title" | "slug" } | null>(null);
  const address = typed ? slug : slugify(title);
  return (
    <Dialog title="New page" onClose={onClose} wide>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          const result = await onCreate({ title, slug: address, layout });
          setBusy(false);
          if (!result.ok) setError({ text: result.error, field: result.field });
        }}
      >
        <p>Start from an empty page or one of the site&apos;s layouts, built from the widgets and the site&apos;s sections. It shows on the site once you publish it.</p>
        <div className="yse-fld">
          <label htmlFor="yse-new-title">Title (for search engines and the browser&apos;s tab)</label>
          <input
            id="yse-new-title"
            className="yse-f"
            value={title}
            maxLength={70}
            required
            autoComplete="off"
            aria-invalid={error?.field === "title" ? true : undefined}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="yse-fld">
          <label htmlFor="yse-new-slug">Address</label>
          <div className="yse-addr">
            <span>yallapp.com.tr/</span>
            <input
              id="yse-new-slug"
              className="yse-f"
              dir="ltr"
              value={address}
              maxLength={PAGE_SLUG_MAX}
              autoComplete="off"
              placeholder="summer-offer"
              aria-invalid={error?.field === "slug" ? true : undefined}
              onChange={(e) => {
                setTyped(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
              }}
            />
          </div>
          <Addresses slug={address} />
        </div>
        <fieldset className="yse-layouts">
          <legend>Start from</legend>
          {PAGE_LAYOUTS.map((l) => (
            <label key={l.id}>
              <input type="radio" name="layout" value={l.id} checked={layout === l.id} onChange={() => setLayout(l.id)} />
              <b>{l.name}</b>
              {l.text}
            </label>
          ))}
        </fieldset>
        {error ? (
          <p className="yse-bad" role="alert">
            {error.text}
          </p>
        ) : null}
        <div className="yse-row yse-end">
          <button type="button" className="yse-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="yse-btn yse-pri" disabled={busy || !title.trim()}>
            {busy ? "Making the page…" : "Make the page"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function PageSettingsDialog({
  doc,
  lang,
  edit,
  live,
  onChange,
  toast,
  onClose,
  onUnpublish,
  onDelete,
}: {
  doc: SiteDocument;
  lang: Lang;
  edit: boolean;
  live: boolean;
  onChange: (doc: SiteDocument, key?: string) => void;
  toast: (message: string) => void;
  onClose: () => void;
  onUnpublish: () => void;
  onDelete: () => void;
}) {
  const meta = doc.meta!;
  const name = LANG_INFO[lang].name;
  const dir = LANG_INFO[lang].dir;
  const set = (patch: Partial<PageMeta>, key: string) => onChange({ ...doc, meta: { ...meta, ...patch } }, key);
  const setText = (field: string, value: string) => {
    const own = { ...(meta.text[lang] ?? {}) };
    if (value === "") delete own[field];
    else own[field] = value;
    const text = { ...meta.text };
    if (Object.keys(own).length) text[lang] = own;
    else delete text[lang];
    set({ text }, `meta:${field}:${lang}`);
  };
  const [title, description] = META_FIELDS;
  const value = (field: string) => ownText(meta.text, lang, field);
  const placeholder = (field: string) => (lang === "en" ? "" : ownText(meta.text, "en", field));
  return (
    <Dialog title="Page settings" onClose={onClose} wide>
      <p>What search engines and shared links show, and where the page is. Changes go in the draft, and on the site when you publish.</p>
      <div className="yse-fld">
        <label htmlFor="yse-meta-title">Title ({name})</label>
        <input
          id="yse-meta-title"
          className="yse-f"
          dir={dir}
          value={value("title")}
          placeholder={placeholder("title")}
          maxLength={title!.max}
          disabled={!edit}
          autoComplete="off"
          onChange={(e) => setText("title", e.target.value)}
        />
        {fieldProblem(title!, value("title")) ? <span className="yse-bad">{fieldProblem(title!, value("title"))}</span> : null}
        {lang === "en" && !value("title") ? <span className="yse-bad">The page needs a title in English.</span> : null}
      </div>
      <div className="yse-fld">
        <label htmlFor="yse-meta-desc">Description ({name})</label>
        <textarea
          id="yse-meta-desc"
          className="yse-f"
          rows={3}
          dir={dir}
          value={value("description")}
          placeholder={placeholder("description") || "One or two sentences for search results"}
          maxLength={description!.max}
          disabled={!edit}
          onChange={(e) => setText("description", e.target.value)}
        />
        <span className="yse-hint yse-hint-tight">The other languages: switch the language at the top. A language without its own shows the English ones.</span>
      </div>
      <div className="yse-fld">
        <label htmlFor="yse-meta-slug">Address</label>
        <div className="yse-addr">
          <span>yallapp.com.tr/</span>
          <input
            id="yse-meta-slug"
            className="yse-f"
            dir="ltr"
            value={meta.slug}
            maxLength={PAGE_SLUG_MAX}
            disabled={!edit}
            autoComplete="off"
            onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }, "meta:slug")}
          />
        </div>
        <Addresses slug={meta.slug} />
        {live ? <span className="yse-hint yse-hint-tight">The page is on the site: a new address takes effect when you publish, and the old one then answers &quot;page not found&quot; (add a redirect in Admin › SEO › Redirects).</span> : null}
      </div>
      <ImageField label="Share image (for links shared on social media and in messages)" value={meta.image} onChange={(image) => set({ image }, "meta:image")} edit={edit} toast={toast} />
      <div className="yse-row yse-end">
        {live ? (
          <button type="button" className="yse-btn" disabled={!edit} onClick={onUnpublish}>
            Take it off the site
          </button>
        ) : null}
        <button type="button" className="yse-btn" disabled={!edit} onClick={onDelete}>
          Delete the page
        </button>
        <button type="button" className="yse-btn yse-pri" onClick={onClose}>
          Done
        </button>
      </div>
    </Dialog>
  );
}
