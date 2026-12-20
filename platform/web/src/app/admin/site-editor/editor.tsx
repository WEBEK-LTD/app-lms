"use client";

import Link from "@/app/admin/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  createSitePageAction,
  deleteSitePageAction,
  listSiteVersionsAction,
  publishSitePageAction,
  restoreSiteVersionAction,
  saveSiteDraftAction,
  unpublishSitePageAction,
  uploadSiteImageAction,
  type SiteSaveResult,
  type SiteVersionRow,
} from "@/app/actions/site-editor";
import { Icon } from "@/components/icon";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { addWidget, duplicate, moveSection, removeSection, setImage, setText, stepSection } from "@/lib/site-editor/edit";
import { CHANNEL, readToEditor, type ToCanvas, type ToEditor } from "@/lib/site-editor/protocol";
import { DEVICE_LABELS, DEVICES, type Device, type SiteDocument } from "@/lib/site-editor/types";
import { widgetInfo } from "@/lib/site-editor/widgets";
import { DEVICE_ICONS, LayersPane, SectionPane, WidgetsPane, type EditorDefaults, type PanelApi } from "./panel";
import { NewPageDialog, PageSettingsDialog } from "./pages";

export type { EditorDefaults } from "./panel";

/**
 * 281 The site editor (Admin › Site editor): a full-screen editor over the
 * admin. The page itself is drawn in a frame (app/site-editor-canvas) by
 * the site's own widgets; this side keeps the working copy, its undo and
 * redo, the side panel, the draft (saved by itself a few seconds after a
 * change) and publishing. Visitors never load any of it.
 */

interface PageChoice {
  key: string;
  label: string;
  path: string;
  editable: boolean;
  /** 281 The site's own pages, the header and footer (shared by every page), and pages made from scratch. */
  kind: "page" | "part" | "custom";
  live?: boolean;
  /** 281 part 5: a page template's pages, in words ("solution pages"). */
  template?: string;
}

/** 281 part 5: the items a page template can show in the canvas, and what they're called. */
export interface TemplateItems {
  noun: string;
  list: { id: string; label: string }[];
  first?: string;
}

/** 281 The page picker's "+ New page" choice. */
const NEW_PAGE = "+new";

interface Saved {
  draftAt: string | null;
  draftBy: string | null;
  version: number;
  publishedAt: string | null;
  publishedBy: string | null;
  live: boolean;
}

type Status = { kind: "saved" | "dirty" | "saving" | "error"; text: string };
type Modal =
  | { kind: "publish" }
  | { kind: "versions" }
  | { kind: "conflict"; message: string; rev: number | undefined }
  // 281 Part 2
  | { kind: "part"; part: "header" | "footer" }
  | { kind: "new" }
  | { kind: "settings" }
  | { kind: "unpublish" }
  | { kind: "delete" }
  | null;

/** The width each device's page is drawn at, scaled down when the stage is narrower. */
const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, tablet: 768, phone: 390 };
const AUTOSAVE_MS = 3000;
const HISTORY_MAX = 100;
/** Typing in one field within this long is one undo step. */
const COALESCE_MS = 1200;

const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const when = (iso: string) => {
  const at = new Date(iso);
  const today = new Date().toDateString() === at.toDateString();
  return today ? `today, ${clock(iso)}` : `${at.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, ${clock(iso)}`;
};

function firstStatus(saved: Saved, kind: PageChoice["kind"] = "page"): Status {
  if (saved.draftAt && (!saved.publishedAt || saved.draftAt > saved.publishedAt)) return { kind: "saved", text: `Draft saved ${when(saved.draftAt)}` };
  if (saved.live && saved.publishedAt) return { kind: "saved", text: `Published ${when(saved.publishedAt)}` };
  return { kind: "saved", text: kind === "custom" ? "Not on the site" : kind === "part" ? "As it is in code" : "The page as it is in code" };
}

export function SiteEditor({
  page,
  pages,
  doc: initial,
  rev: initialRev,
  saved,
  defaults,
  edit,
  items,
}: {
  page: string;
  pages: PageChoice[];
  doc: SiteDocument;
  rev: number;
  saved: Saved;
  defaults: EditorDefaults;
  edit: boolean;
  items?: TemplateItems;
}) {
  const router = useRouter();
  const pageInfo = pages.find((p) => p.key === page)!;
  // 281 part 5: a page template is "Solution page"; any other page "Pricing page"; part 2: the header and footer "Header", "Footer".
  const pageName = pageInfo.template ? pageInfo.label.replace(/ \(template\)$/, "") : pageInfo.kind === "part" ? pageInfo.label : `${pageInfo.label} page`;
  const [item, setItem] = useState(items?.list.find((i) => i.id === items.first)?.id ?? items?.list[0]?.id ?? "");
  const itemLabel = items?.list.find((i) => i.id === item)?.label;
  const [hist, setHist] = useState<{ list: SiteDocument[]; at: number }>({ list: [initial], at: 0 });
  const doc = hist.list[hist.at]!;
  const [lang, setLang] = useState<Lang>("en");
  const [device, setDevice] = useState<Device>("desktop");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<"widgets" | "layers">("widgets");
  const [etab, setEtab] = useState<"content" | "style" | "advanced">("content");
  const [preview, setPreview] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [status, setStatus] = useState<Status>(() => firstStatus(saved, pageInfo.kind));
  const [live, setLive] = useState(saved.live);
  const custom = pageInfo.kind === "custom";
  const [version, setVersion] = useState(saved.version);
  const [modal, setModal] = useState<Modal>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selected = doc.sections.find((s) => s.id === selectedId) ?? null;
  const rev = useRef(initialRev);
  /** Changes made and changes saved: the draft is behind while they differ. */
  const changes = useRef({ made: 0, saved: 0 });
  // The page as it is in code, brought back from Versions: its change count then, to publish it as the code's page while unchanged.
  const inCodeAt = useRef<number | null>(null);
  const last = useRef<{ key: string | null; at: number }>({ key: null, at: 0 });
  /** The document typing on the page made: the page already shows it. */
  const fromCanvas = useRef<SiteDocument | null>(null);
  /** A conflict stops saving by itself until the editor chooses. */
  const stopped = useRef(false);
  const docRef = useRef(doc);
  const histRef = useRef(hist);
  useLayoutEffect(() => {
    docRef.current = doc;
    histRef.current = hist;
  }, [doc, hist]);

  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((message: string) => {
    setToastText(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastText(null), 4200);
  }, []);

  const change = useCallback(
    (next: SiteDocument, key?: string) => {
      if (!edit) return;
      const now = Date.now();
      const merge = Boolean(key) && last.current.key === key && now - last.current.at < COALESCE_MS;
      last.current = { key: key ?? null, at: now };
      docRef.current = next;
      setHist((h) => {
        if (h.list[h.at] === next) return h;
        const list = h.list.slice(0, h.at + (merge ? 0 : 1));
        list.push(next);
        const over = Math.max(0, list.length - HISTORY_MAX);
        return { list: list.slice(over), at: list.length - 1 - over };
      });
      changes.current.made++;
      setStatus({ kind: "dirty", text: "Unsaved changes" });
    },
    [edit],
  );

  const step = useCallback(
    (by: -1 | 1) => {
      const h = histRef.current;
      if (!edit || h.at + by < 0 || h.at + by >= h.list.length) return;
      last.current = { key: null, at: 0 };
      setHist((h) => {
        const at = h.at + by;
        if (at < 0 || at >= h.list.length) return h;
        return { ...h, at };
      });
      changes.current.made++;
      setStatus({ kind: "dirty", text: "Unsaved changes" });
    },
    [edit],
  );

  const select = useCallback((id: string | null) => setSelectedId(id), []);

  /** The section selected last: a widget clicked in the panel goes under it (else at the end). */
  const lastSelected = useRef<string | null>(null);
  useEffect(() => {
    if (selectedId) lastSelected.current = selectedId;
  }, [selectedId]);

  const add = useCallback(
    (type: string) => {
      const current = docRef.current;
      const under = selectedId ?? lastSelected.current;
      const at = under ? current.sections.findIndex((s) => s.id === under) + 1 : current.sections.length;
      const added = addWidget(current, type, at || current.sections.length);
      if (!added) return toast(`${widgetInfo(type)?.name ?? "That section"} is already on the page.`);
      change(added.doc);
      setSelectedId(added.id);
      setEtab("content");
    },
    [change, selectedId, toast],
  );

  const remove = useCallback(
    (id: string) => {
      const section = docRef.current.sections.find((s) => s.id === id);
      if (!section) return;
      change(removeSection(docRef.current, id));
      setSelectedId(null);
      toast(`${widgetInfo(section.type)?.name ?? "Section"} deleted. Undo brings it back.`);
    },
    [change, toast],
  );

  const dropAt = useCallback(
    (payload: string, index: number) => {
      if (!edit) return;
      const current = docRef.current;
      if (payload.startsWith("new:")) {
        const type = payload.slice(4);
        const added = addWidget(current, type, index);
        if (!added) return toast(`${widgetInfo(type)?.name ?? "That section"} is already on the page.`);
        change(added.doc);
        setSelectedId(added.id);
        setEtab("content");
      } else if (payload.startsWith("move:")) {
        const next = moveSection(current, payload.slice(5), index);
        if (next !== current) change(next);
      }
    },
    [change, edit, toast],
  );

  const sectionAction = useCallback(
    (id: string, action: "up" | "down" | "duplicate" | "delete") => {
      if (!edit) return;
      const current = docRef.current;
      if (action === "delete") return remove(id);
      if (action === "duplicate") {
        const copy = duplicate(current, id);
        if (!copy) return toast("The page's own sections can be on it once. Use a basic widget for more.");
        change(copy.doc);
        setSelectedId(copy.id);
        return;
      }
      const next = stepSection(current, id, action === "up" ? -1 : 1);
      if (next !== current) change(next);
    },
    [change, edit, remove, toast],
  );

  // ---- Saving ----
  const saving = useRef(false);
  const save = useCallback(
    async (auto: boolean): Promise<boolean> => {
      if (!edit || saving.current) return false;
      if (auto && stopped.current) return false;
      const made = changes.current.made;
      saving.current = true;
      setStatus({ kind: "saving", text: "Saving…" });
      let result: SiteSaveResult;
      try {
        result = await saveSiteDraftAction({ page, doc: docRef.current, rev: rev.current, auto });
      } catch {
        result = { ok: false, error: "The draft couldn't be saved. Check the connection; it tries again with your next change." };
      }
      saving.current = false;
      if (result.ok) {
        rev.current = result.rev;
        changes.current.saved = made;
        stopped.current = false;
        const behind = changes.current.made !== made;
        setStatus(behind ? { kind: "dirty", text: "Unsaved changes" } : { kind: "saved", text: `Draft saved ${clock(result.at)}` });
        if (!auto) toast("Draft saved. The site still shows the published version.");
        return true;
      }
      setStatus({ kind: "error", text: result.conflict ? "Not saved: changed by someone else" : "Not saved" });
      if (result.conflict) {
        stopped.current = true;
        setModal({ kind: "conflict", message: result.error, rev: result.rev });
      } else if (!auto || !result.error.startsWith("The draft couldn't")) toast(result.error);
      return false;
    },
    [edit, page, toast],
  );

  // A draft saved by itself a few seconds after the last change.
  useEffect(() => {
    if (!edit || status.kind !== "dirty") return;
    const timer = setTimeout(() => void save(true), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [doc, status, edit, save]);

  // Leaving with changes the draft doesn't have yet asks first.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (changes.current.made !== changes.current.saved) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const publish = async (note: string) => {
    if (!edit) return;
    setBusy(true);
    const made = changes.current.made;
    let result: SiteSaveResult;
    try {
      result = await publishSitePageAction({ page, doc: docRef.current, rev: rev.current, note, inCode: inCodeAt.current !== null && inCodeAt.current === changes.current.made });
    } catch {
      result = { ok: false, error: "The page couldn't be published. Check the connection and try again." };
    }
    setBusy(false);
    if (result.ok) {
      rev.current = result.rev;
      changes.current.saved = made;
      stopped.current = false;
      setVersion(result.version);
      setLive(!(inCodeAt.current !== null && inCodeAt.current === made && !custom));
      setModal(null);
      setStatus(changes.current.made !== made ? { kind: "dirty", text: "Unsaved changes" } : { kind: "saved", text: `Published ${clock(result.at)}` });
      toast(`Published. Visitors see version ${result.version} now, in ${LANGS.map((l) => LANG_INFO[l].name).join(", ")}.`);
      return;
    }
    if (result.conflict) setModal({ kind: "conflict", message: result.error, rev: result.rev });
    else toast(result.error);
  };

  const restore = async (row: SiteVersionRow | null) => {
    if (!edit) return;
    setBusy(true);
    let result: Awaited<ReturnType<typeof restoreSiteVersionAction>>;
    try {
      result = await restoreSiteVersionAction({ page, version: row?.version ?? 0, rev: rev.current });
    } catch {
      result = { ok: false, error: "That version couldn't be brought back. Try again." };
    }
    setBusy(false);
    if (result.ok) {
      rev.current = result.rev;
      const restored = result.doc;
      setHist((h) => {
        const list = [...h.list.slice(0, h.at + 1), restored].slice(-HISTORY_MAX);
        return { list, at: list.length - 1 };
      });
      changes.current.made++;
      changes.current.saved = changes.current.made;
      inCodeAt.current = row ? null : changes.current.made;
      setSelectedId(null);
      setModal(null);
      setStatus({ kind: "saved", text: `Draft saved ${clock(result.at)}` });
      toast(row ? `Version ${row.version} is the draft now. Publish to put it on the site.` : "The page as it is in code is the draft now. Publish to put it on the site.");
      return;
    }
    if (result.conflict) setModal({ kind: "conflict", message: result.error, rev: result.rev });
    else toast(result.error);
  };

  // ---- The canvas ----
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const seq = useRef(0);
  const post = useCallback((message: ToCanvas extends infer T ? (T extends ToCanvas ? Omit<T, "ns"> : never) : never) => {
    const target = frame.current?.contentWindow;
    if (ready.current && target) target.postMessage({ ns: CHANNEL, ...message }, window.location.origin);
  }, []);
  const postRender = useCallback(() => post({ type: "render", doc: docRef.current, seq: ++seq.current }), [post]);
  const postState = useCallback(() => post({ type: "state", selected: preview ? null : selectedId, device, preview, editable: edit && !preview, langName: LANG_INFO[lang].name }), [device, edit, lang, post, preview, selectedId]);

  useEffect(() => {
    if (fromCanvas.current === doc) return;
    fromCanvas.current = null;
    const timer = setTimeout(postRender, 120);
    return () => clearTimeout(timer);
  }, [doc, postRender]);
  useEffect(postState, [postState]);

  const uploadTo = useCallback(
    async (id: string, file: File) => {
      if (!edit) return;
      const form = new FormData();
      form.set("image", file);
      toast("Uploading the image…");
      const result = await uploadSiteImageAction(form).catch(() => ({ ok: false as const, error: "The image couldn't be uploaded. Try again." }));
      if (!result.ok) return toast(result.error);
      change(setImage(docRef.current, id, lang, result.src));
      toast("Image added.");
    },
    [change, edit, lang, toast],
  );

  const keyRef = useRef<(key: string, shift: boolean, mod: boolean) => boolean>(() => false);
  const onEditorKey = (key: string, shift: boolean, mod: boolean): boolean => {
    const k = key.toLowerCase();
    if (mod && k === "z") {
      step(shift ? 1 : -1);
      return true;
    }
    if (mod && k === "y") {
      step(1);
      return true;
    }
    if (mod && k === "s") {
      void save(false);
      return true;
    }
    if (k === "escape") {
      if (modal) setModal(null);
      else if (selectedId) setSelectedId(null);
      else if (preview) setPreview(false);
      else return false;
      return true;
    }
    if ((k === "delete" || k === "backspace") && selectedId && edit && !preview && !modal) {
      remove(selectedId);
      return true;
    }
    return false;
  };

  useLayoutEffect(() => {
    keyRef.current = onEditorKey;
  });

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !frame.current || event.source !== frame.current.contentWindow) return;
      const message: ToEditor | null = readToEditor(event.data);
      if (!message) return;
      switch (message.type) {
        case "ready":
          ready.current = true;
          postRender();
          postState();
          break;
        case "rendered":
          if (message.error) toast(message.error);
          break;
        case "select":
          setSelectedId(message.id);
          if (message.id) setPanelOpen(true);
          break;
        case "text":
          {
            const next = setText(docRef.current, message.id, message.path, lang, message.value);
            fromCanvas.current = next;
            change(next, `text:${message.id}:${message.path}:${lang}`);
          }
          break;
        case "textDone":
          postRender();
          break;
        case "action":
          sectionAction(message.id, message.action);
          break;
        case "drop":
          dropAt(message.payload, message.index);
          break;
        case "image":
          void uploadTo(message.id, message.file);
          break;
        case "key":
          keyRef.current(message.key, message.shift, message.mod);
          break;
        case "part":
          // 281 The header and footer are edited on their own: shared by every page.
          if (page !== message.part) setModal({ kind: "part", part: message.part });
          break;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [change, dropAt, lang, page, postRender, postState, sectionAction, toast, uploadTo]);

  // The editor's own keys; typing in a field keeps its own undo and delete.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const mod = event.ctrlKey || event.metaKey;
      if (typing && event.key !== "Escape" && !(mod && event.key.toLowerCase() === "s")) return;
      if (keyRef.current(event.key, event.shiftKey, mod)) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The page drawn at its device's width, scaled to the stage.
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setRoom({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const gutter = preview ? 0 : 32;
  const logical = DEVICE_WIDTH[device];
  const scale = room.width ? Math.min(1, (room.width - gutter) / logical) : 1;
  const frameHeight = room.height ? (room.height - (preview ? 0 : 24)) / scale : 800;

  // A new language loads the page again in it.
  const src = `/site-editor-canvas?page=${encodeURIComponent(page)}&lang=${lang}${item ? `&item=${encodeURIComponent(item)}` : ""}`;
  useEffect(() => {
    ready.current = false;
  }, [src]);

  /** 281 Opens another page of the editor once the draft has what was changed (it saves by itself otherwise). */
  const go = useCallback(
    async (key: string) => {
      if (changes.current.made !== changes.current.saved && edit && !(await save(true))) return;
      changes.current.saved = changes.current.made;
      router.push(`/admin/site-editor?page=${encodeURIComponent(key)}`);
    },
    [edit, router, save],
  );
  const openPart = useCallback((part: "header" | "footer") => setModal({ kind: "part", part }), []);

  const api: PanelApi = useMemo(
    () => ({ doc, page, pageLabel: pageName, lang, device, selected, edit, defaults, change, select, add, remove, dropAt, toast, kind: pageInfo.kind, openPart }),
    [add, change, defaults, device, doc, dropAt, edit, lang, openPart, page, pageInfo.kind, pageName, remove, select, selected, toast],
  );

  const unpublish = async () => {
    if (!edit) return;
    setBusy(true);
    const made = changes.current.made;
    const result = await unpublishSitePageAction({ page, doc: docRef.current, rev: rev.current }).catch(() => ({ ok: false as const, error: "The page couldn't be taken off the site. Try again." }));
    setBusy(false);
    if (result.ok) {
      rev.current = result.rev;
      changes.current.saved = made;
      setVersion(result.version);
      setLive(false);
      setModal(null);
      setStatus({ kind: "saved", text: `Taken off the site ${clock(result.at)}` });
      toast(`${pageInfo.label} is off the site: its address answers "page not found". What it had is kept as the draft.`);
      return;
    }
    if ("conflict" in result && result.conflict) setModal({ kind: "conflict", message: result.error, rev: result.rev });
    else toast(result.error);
  };

  const removePage = async () => {
    if (!edit) return;
    setBusy(true);
    const result = await deleteSitePageAction({ page, rev: rev.current }).catch(() => ({ ok: false as const, error: "The page couldn't be deleted. Try again." }));
    setBusy(false);
    if (result.ok) {
      changes.current.saved = changes.current.made;
      setModal(null);
      toast(`${pageInfo.label} is deleted.`);
      router.push("/admin/site-editor?page=home");
      return;
    }
    if ("conflict" in result && result.conflict) setModal({ kind: "conflict", message: result.error, rev: result.rev });
    else toast(result.error);
  };

  const canUndo = edit && hist.at > 0;
  const canRedo = edit && hist.at < hist.list.length - 1;

  return (
    <div className={`yse${preview ? " is-preview" : ""}${panelOpen ? " is-open" : ""}`}>
      {!edit ? (
        <div className="yse-note" role="status">
          <Icon name="visibility" size={18} />
          <span>
            <b>Read only.</b> You can look around, but your role can&apos;t change the website&apos;s pages. An owner can give your role the Site editor permission in Admin › Team.
          </span>
        </div>
      ) : null}
      <header className="yse-bar">
        <Link href="/admin" prefetch={false} className="yse-ib" title="Back to Admin">
          <Icon name="arrow_back" size={18} />
          <span className="yse-hide-s">Admin</span>
        </Link>
        <select
          className="yse-page"
          aria-label="Page"
          value={page}
          onChange={(e) => {
            if (e.target.value === NEW_PAGE) {
              if (edit) setModal({ kind: "new" });
              else toast("Your role can't make pages.");
              return;
            }
            const choice = pages.find((p) => p.key === e.target.value);
            if (choice?.editable) void go(choice.key);
            else toast(`${choice?.label ?? "That page"} comes next: it can't be edited here yet.`);
          }}
        >
          {pages
            .filter((p) => p.kind === "page")
            .map((p) => (
              <option key={p.key} value={p.key} disabled={!p.editable}>
                {p.label}
                {p.editable ? "" : " (coming next)"}
              </option>
            ))}
          <optgroup label="Every page">
            {pages
              .filter((p) => p.kind === "part")
              .map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
          </optgroup>
          {pages.some((p) => p.kind === "custom") ? (
            <optgroup label="Made in the editor">
              {pages
                .filter((p) => p.kind === "custom")
                .map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                    {p.live ? "" : " (not on the site)"}
                  </option>
                ))}
            </optgroup>
          ) : null}
          <option value={NEW_PAGE}>+ New page</option>
        </select>
        {custom ? (
          <button type="button" className="yse-ib" title="Page settings" aria-label="Page settings" onClick={() => setModal({ kind: "settings" })}>
            <Icon name="settings" size={18} />
          </button>
        ) : null}
        {items?.list.length ? (
          // 281 part 5: the item the template shows in the canvas; its sections and texts are the same on every one.
          <select className="yse-page" aria-label={`Show the template with this ${items.noun}`} title={`Show the template with this ${items.noun}`} value={item} onChange={(e) => setItem(e.target.value)}>
            {items.list.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>
        ) : null}
        <div className="yse-grp" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button key={l} type="button" className="yse-ib" aria-pressed={lang === l} title={LANG_INFO[l].name} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="yse-grp" role="group" aria-label="Device">
          {DEVICES.map((d) => (
            <button key={d} type="button" className="yse-ib" aria-pressed={device === d} title={DEVICE_LABELS[d]} aria-label={DEVICE_LABELS[d]} onClick={() => setDevice(d)}>
              <Icon name={DEVICE_ICONS[d]} size={18} />
            </button>
          ))}
        </div>
        <div className="yse-grp">
          <button type="button" className="yse-ib" disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo" onClick={() => step(-1)}>
            <Icon name="undo" size={18} />
          </button>
          <button type="button" className="yse-ib" disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" aria-label="Redo" onClick={() => step(1)}>
            <Icon name="redo" size={18} />
          </button>
        </div>
        <div className="yse-sp" />
        <span className={`yse-status is-${status.kind}`} role="status" aria-live="polite">
          {status.kind === "saved" ? <b aria-hidden>●</b> : null} {status.text}
          {version ? <span className="yse-hide-s"> · live: version {version}</span> : null}
        </span>
        <button type="button" className="yse-ib" title="Versions" aria-label="Versions" onClick={() => setModal({ kind: "versions" })}>
          <Icon name="history" size={18} />
        </button>
        <button
          type="button"
          className="yse-ib"
          aria-pressed={preview}
          title="Preview"
          onClick={() => {
            setPreview((p) => !p);
            setSelectedId(null);
          }}
        >
          <Icon name="visibility" size={18} />
          <span className="yse-hide-s">Preview</span>
        </button>
        <button type="button" className="yse-ib yse-side-tg" aria-pressed={panelOpen} title="Panel" aria-label="Show the panel" onClick={() => setPanelOpen((o) => !o)}>
          <Icon name="tune" size={18} />
        </button>
        <button type="button" className="yse-btn" disabled={!edit || status.kind === "saving"} onClick={() => void save(false)}>
          Save draft
        </button>
        <button type="button" className="yse-btn yse-pri" disabled={!edit || busy} onClick={() => setModal({ kind: "publish" })}>
          Publish
        </button>
      </header>
      <div className="yse-body">
        <aside className="yse-side" aria-label="Editor panel">
          {selected && !preview ? (
            <SectionPane api={api} section={selected} tab={etab} setTab={setEtab} />
          ) : (
            <>
              <div className="yse-tabs" role="tablist" aria-label="Panel">
                <button type="button" role="tab" className="yse-tab" aria-selected={tab === "widgets"} onClick={() => setTab("widgets")}>
                  <Icon name="add" size={18} />
                  Widgets
                </button>
                <button type="button" role="tab" className="yse-tab" aria-selected={tab === "layers"} onClick={() => setTab("layers")}>
                  <Icon name="layers" size={18} />
                  Layers
                </button>
              </div>
              {tab === "widgets" ? <WidgetsPane api={api} /> : <LayersPane api={api} />}
            </>
          )}
        </aside>
        <main className="yse-stage" ref={stage}>
          <div className="yse-frame" style={{ width: logical * scale, height: frameHeight * scale }} data-device={device}>
            <iframe
              key={src}
              ref={frame}
              src={src}
              title={`${pageInfo.kind === "part" ? `${pageInfo.label} page` : pageName}${itemLabel ? ` (${itemLabel})` : ""}, ${LANG_INFO[lang].name}, ${DEVICE_LABELS[device].toLowerCase()}`}
              style={{ width: logical, height: frameHeight, transform: `scale(${scale})` }}
            />
          </div>
        </main>
      </div>
      {modal?.kind === "publish" ? (
        <PublishDialog page={pageInfo.label} kind={pageInfo.kind} path={doc.meta ? `/${doc.meta.slug}` : pageInfo.path} template={pageInfo.template} busy={busy} onClose={() => setModal(null)} onPublish={publish} />
      ) : null}
      {modal?.kind === "versions" ? <VersionsDialog page={page} kind={pageInfo.kind} edit={edit} busy={busy} onClose={() => setModal(null)} onRestore={restore} /> : null}
      {modal?.kind === "part" ? (
        <Dialog title={`Edit the ${modal.part}?`} onClose={() => setModal(null)}>
          <p>
            The {modal.part} is the same on every page of the site, so it&apos;s edited once, on its own. Your changes to this page are kept as its draft.
          </p>
          <div className="yse-row yse-end">
            <button type="button" className="yse-btn" onClick={() => setModal(null)}>
              Stay here
            </button>
            <button type="button" className="yse-btn yse-pri" onClick={() => void go(modal.part)}>
              Edit the {modal.part}
            </button>
          </div>
        </Dialog>
      ) : null}
      {modal?.kind === "new" ? (
        <NewPageDialog
          onClose={() => setModal(null)}
          onCreate={async (input) => {
            const result = await createSitePageAction(input).catch(() => ({ ok: false as const, error: "The page couldn't be made. Try again.", field: undefined }));
            if (result.ok) void go(result.key);
            return result;
          }}
        />
      ) : null}
      {modal?.kind === "settings" && doc.meta ? (
        <PageSettingsDialog
          doc={doc}
          lang={lang}
          edit={edit}
          live={live}
          onChange={(next, key) => change(next, key)}
          toast={toast}
          onClose={() => setModal(null)}
          onUnpublish={() => setModal({ kind: "unpublish" })}
          onDelete={() => setModal({ kind: "delete" })}
        />
      ) : null}
      {modal?.kind === "unpublish" ? (
        <Dialog title="Take this page off the site?" onClose={() => setModal(null)}>
          <p>
            {pageInfo.label} leaves the site at once, in every language: its address answers &quot;page not found&quot;, and it leaves the sitemap. What it has stays here as the draft, to publish again
            later.
          </p>
          <div className="yse-row yse-end">
            <button type="button" className="yse-btn" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="button" className="yse-btn yse-pri" disabled={busy} onClick={() => void unpublish()}>
              {busy ? "Taking it off…" : "Take it off the site"}
            </button>
          </div>
        </Dialog>
      ) : null}
      {modal?.kind === "delete" ? (
        <Dialog title="Delete this page?" onClose={() => setModal(null)}>
          <p>
            {pageInfo.label} is deleted{live ? " and leaves the site at once (its address answers \"page not found\")" : ""}. Its address is free for another page. Its published versions are kept for the record,
            but the page can&apos;t be opened here again.
          </p>
          <div className="yse-row yse-end">
            <button type="button" className="yse-btn" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="button" className="yse-btn yse-pri yse-danger" disabled={busy} onClick={() => void removePage()}>
              {busy ? "Deleting…" : "Delete the page"}
            </button>
          </div>
        </Dialog>
      ) : null}
      {modal?.kind === "conflict" ? (
        <Dialog title="Someone else changed this page" onClose={() => setModal(null)}>
          <p>{modal.message}</p>
          <p>Open the latest version to see their changes (yours since then are dropped), or keep yours: saving them replaces theirs.</p>
          <div className="yse-row yse-end">
            <button
              type="button"
              className="yse-btn"
              onClick={() => {
                changes.current.saved = changes.current.made;
                window.location.reload();
              }}
            >
              Open the latest version
            </button>
            <button
              type="button"
              className="yse-btn yse-pri"
              onClick={() => {
                if (modal.rev !== undefined) rev.current = modal.rev;
                stopped.current = false;
                setModal(null);
                void save(false);
              }}
            >
              Keep my changes
            </button>
          </div>
        </Dialog>
      ) : null}
      {toastText ? (
        <div className="yse-toast" role="status">
          {toastText}
        </div>
      ) : null}
    </div>
  );
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>("input, textarea, .yse-pri, button")?.focus();
  }, []);
  return (
    <div className="yse-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="yse-dlg" role="dialog" aria-modal="true" aria-labelledby="yse-dlg-h" ref={box}>
        <h3 id="yse-dlg-h">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function PublishDialog({
  page,
  kind,
  path,
  template,
  busy,
  onClose,
  onPublish,
}: {
  page: string;
  kind: PageChoice["kind"];
  path: string;
  template?: string;
  busy: boolean;
  onClose: () => void;
  onPublish: (note: string) => void;
}) {
  const [note, setNote] = useState("");
  const langs = LANGS.map((l) => LANG_INFO[l].name).join(", ");
  return (
    <Dialog title={template ? "Publish this template?" : "Publish this page?"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onPublish(note);
        }}
      >
        {template ? (
          <p>
            Every one of the {template} gets it in {langs}, and the site&apos;s cache of them is refreshed. The version before stays in Versions.
          </p>
        ) : (
          <p>
            {kind === "part" ? `The ${page.toLowerCase()} goes live on every page of the site` : kind === "custom" ? `${page} goes live at ${path}` : `The ${page} page goes live`} in {langs}, and the
            site&apos;s cache is refreshed. The version before stays in Versions.
          </p>
        )}
        <div className="yse-fld">
          <label htmlFor="yse-note">What changed (for the team, optional)</label>
          <input id="yse-note" className="yse-f" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} autoComplete="off" />
        </div>
        <div className="yse-row yse-end">
          <button type="button" className="yse-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="yse-btn yse-pri" disabled={busy}>
            {busy ? "Publishing…" : "Publish"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function VersionsDialog({ page, kind, edit, busy, onClose, onRestore }: { page: string; kind: PageChoice["kind"]; edit: boolean; busy: boolean; onClose: () => void; onRestore: (row: SiteVersionRow | null) => void }) {
  const [rows, setRows] = useState<SiteVersionRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    listSiteVersionsAction(page)
      .then((list) => live && setRows(list))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [page]);
  return (
    <Dialog title="Versions" onClose={onClose}>
      <p>Every publish is kept. Bring one back as the draft, look it over, then publish it.</p>
      <ul className="yse-versions">
        {failed ? <li>The versions couldn&apos;t be loaded. Close this and try again.</li> : null}
        {!failed && rows === null ? <li>Loading…</li> : null}
        {(rows ?? []).map((row) => (
          <li key={row.version}>
            <span>
              <b>Version {row.version}</b> · {when(row.at)} by {row.by}
              {row.note ? <em>{row.note}</em> : null}
            </span>
            {/* 281 A page made from scratch: a version without a document is the page taken off the site. */}
            {kind === "custom" && row.builtIn ? (
              <em className="yse-faint">Off the site</em>
            ) : (
              <button type="button" className="yse-btn" disabled={!edit || busy} onClick={() => onRestore(row)}>
                Use as draft
              </button>
            )}
          </li>
        ))}
        {kind === "custom" ? null : (
          <li>
            <span>
              <b>{kind === "part" ? "As it is in code" : "The page as it is in code"}</b>
              <em>What the site shows with nothing published</em>
            </span>
            <button type="button" className="yse-btn" disabled={!edit || busy} onClick={() => onRestore(null)}>
              Use as draft
            </button>
          </li>
        )}
      </ul>
      <div className="yse-row yse-end">
        <button type="button" className="yse-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </Dialog>
  );
}
