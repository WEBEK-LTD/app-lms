"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { renderSiteCanvasAction } from "@/app/actions/site-editor";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { setDocumentLang } from "@/components/html-shell";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { CHANNEL, DRAG_PAYLOAD, DRAG_TYPE, readToCanvas, type SectionAction, type ToEditor } from "@/lib/site-editor/protocol";
import { DEVICE_LABELS, type Device } from "@/lib/site-editor/types";
import { widgetInfo } from "@/lib/site-editor/widgets";

/**
 * 281 The canvas's side of the site editor: draws the editor's working copy
 * (rendered on the server by the site's own widgets), and over it the
 * section under the pointer and the selected one with its label and
 * toolbar, and where a dragged widget or section would land. Texts of the
 * selected section are edited in place, as plain text only. Everything it
 * learns goes to the editor (the parent window, same origin only).
 */

type Out = ToEditor extends infer M ? (M extends { ns: unknown } ? Omit<M, "ns"> : never) : never;

function send(message: Out) {
  if (window.parent !== window) window.parent.postMessage({ ns: CHANNEL, ...message }, window.location.origin);
}

interface View {
  selected: string | null;
  device: Device;
  preview: boolean;
  editable: boolean;
  langName: string;
}

interface Box {
  id: string;
  label: string;
  icon: IconName;
  top: number;
  left: number;
  width: number;
  height: number;
}

const TOOLS: { action: SectionAction; icon: IconName; label: string }[] = [
  { action: "up", icon: "arrow_upward", label: "Move up" },
  { action: "down", icon: "arrow_downward", label: "Move down" },
  { action: "duplicate", icon: "content_copy", label: "Duplicate" },
  { action: "delete", icon: "delete", label: "Delete" },
];

let plainOnly: boolean | null = null;
/** "plaintext-only" where the browser has it (typing and pasting stay plain text); else "true", with pastes made plain here. */
function editableValue(): string {
  if (plainOnly === null) {
    const probe = document.createElement("div");
    probe.contentEditable = "plaintext-only";
    plainOnly = probe.contentEditable === "plaintext-only";
  }
  return plainOnly ? "plaintext-only" : "true";
}

const fieldOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("[data-se-field]") : null);
const sectionOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("[data-se-id]") : null);

/** A field's text as typed: no hard spaces, and one line where the field is one line. */
function typed(field: HTMLElement): string {
  const text = field.innerText.replace(/ /g, " ");
  return field.hasAttribute("data-se-multi") ? text.replace(/\n$/, "") : text.replace(/\s*\n\s*/g, " ");
}

/**
 * 281 part 5: `item` is the page template's item the canvas shows, `className` the look of `<main>` where the page has its sections in a box of its own.
 * Part 2: `part` is the header or the footer: its entries anywhere in it, reordered in Layers (no drop lines).
 */
export function CanvasShell({ page, lang, item, className, children, part = false }: { page: string; lang: Lang; item?: string; className?: string; children: ReactNode; part?: boolean }) {
  const main = useRef<HTMLElement>(null);
  const [node, setNode] = useState<ReactNode | null>(null);
  const pending = useRef<ReactNode | null>(null);
  const latest = useRef(0);
  const view = useRef<View>({ selected: null, device: "desktop", preview: false, editable: false, langName: LANG_INFO[lang].nativeName });
  const [boxes, setBoxes] = useState<{ hover: Box | null; selected: Box | null; drop: number | null; empty: boolean; editable: boolean }>({ hover: null, selected: null, drop: null, empty: false, editable: false });
  const hoverId = useRef<string | null>(null);
  /** 281 The header or footer under the pointer, on a page's canvas: shared by every page, edited on its own. */
  const hoverPart = useRef<HTMLElement | null>(null);
  const dropIndex = useRef<number | null>(null);
  const frame = useRef(0);

  const sections = useCallback(() => (main.current ? Array.from(main.current.querySelectorAll<HTMLElement>(part ? "[data-se-id]" : ":scope > [data-se-id]")) : []), [part]);

  const boxOf = useCallback((el: HTMLElement | null | undefined): Box | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const info = widgetInfo(el.dataset.seType ?? "");
    const label = `${info?.name ?? "Section"}${info?.group === "part" ? " · every page" : ""}`;
    return { id: el.dataset.seId!, label, icon: info?.icon ?? "widgets", top: r.top, left: r.left, width: r.width, height: r.height };
  }, []);

  /** Draws the outlines again (after a scroll, a render or a change of view), once a frame. */
  const redraw = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const v = view.current;
      const list = sections();
      const find = (id: string | null) => (id ? list.find((el) => el.dataset.seId === id) : null);
      let drop: number | null = null;
      if (dropIndex.current !== null) {
        const at = list[dropIndex.current];
        const last = list[list.length - 1];
        drop = at ? at.getBoundingClientRect().top : last ? last.getBoundingClientRect().bottom : (main.current?.getBoundingClientRect().top ?? 0) + 40;
      }
      const partBox = (el: HTMLElement | null): Box | null => {
        const shown = el?.firstElementChild;
        if (!el || !shown) return null;
        const r = shown.getBoundingClientRect();
        const name = el.dataset.sePart === "header" ? "Header" : "Footer";
        return { id: `part-${el.dataset.sePart}`, label: `${name} · every page`, icon: "lock", top: r.top, left: r.left, width: r.width, height: r.height };
      };
      setBoxes({
        hover: v.preview ? null : hoverPart.current ? partBox(hoverPart.current) : hoverId.current === v.selected ? null : boxOf(find(hoverId.current)),
        selected: v.preview ? null : boxOf(find(v.selected)),
        drop,
        empty: list.length === 0 && !v.preview,
        editable: v.editable && !v.preview,
      });
    });
  }, [boxOf, sections]);

  /** The marks on the page itself: hidden sections dimmed (or gone in the preview), texts editable in the selected section. */
  const mark = useCallback(() => {
    const v = view.current;
    for (const el of sections()) {
      const hidden = (el.dataset.seHidden ?? "").split(" ").includes(v.device);
      const outside = el.hasAttribute("data-se-outside");
      const tag = hidden ? `Hidden on ${DEVICE_LABELS[v.device].toLowerCase()}` : outside ? "Outside its days" : null;
      el.toggleAttribute("data-se-gone", v.preview && (hidden || outside));
      el.toggleAttribute("data-se-dim", !v.preview && Boolean(tag));
      if (tag && !v.preview) el.setAttribute("data-se-tag", tag);
      else el.removeAttribute("data-se-tag");
      if (el.hasAttribute("data-se-untranslated") && !v.preview) el.setAttribute("data-se-untr", `Not in ${v.langName} yet`);
      else el.removeAttribute("data-se-untr");
      const editable = v.editable && !v.preview && el.dataset.seId === v.selected;
      for (const field of el.querySelectorAll<HTMLElement>("[data-se-field]")) {
        if (editable) {
          if (!field.isContentEditable) {
            field.contentEditable = editableValue();
            field.spellcheck = false;
          }
        } else if (field.hasAttribute("contenteditable")) field.removeAttribute("contenteditable");
      }
    }
    redraw();
  }, [redraw, sections]);

  const select = useCallback(
    (id: string | null) => {
      if (view.current.selected === id) return;
      view.current = { ...view.current, selected: id };
      send({ type: "select", id });
      mark();
    },
    [mark],
  );

  // The page's language and direction (the route has none of its own).
  useEffect(() => {
    setDocumentLang(lang);
    return () => setDocumentLang(null);
  }, [lang]);

  // A new render shows once no text of the page is being typed.
  useEffect(() => {
    mark();
  }, [node, mark]);

  // What the editor says.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const message = readToCanvas(event.data);
      if (!message) return;
      if (message.type === "state") {
        view.current = { selected: message.selected, device: message.device, preview: message.preview, editable: message.editable, langName: message.langName };
        mark();
        if (message.selected) sections().find((el) => el.dataset.seId === message.selected && !inView(el))?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        return;
      }
      const seq = message.seq;
      latest.current = seq;
      renderSiteCanvasAction({ page, doc: message.doc, lang, item })
        .then((result) => {
          if (seq !== latest.current) return;
          if (!result.ok) {
            send({ type: "rendered", seq, error: result.error });
            return;
          }
          if (fieldOf(document.activeElement)) pending.current = result.node;
          else setNode(result.node);
          send({ type: "rendered", seq, error: null });
        })
        .catch(() => send({ type: "rendered", seq, error: "The page couldn't be drawn. Try again in a moment." }));
    };
    window.addEventListener("message", onMessage);
    send({ type: "ready" });
    return () => window.removeEventListener("message", onMessage);
  }, [item, lang, mark, page, sections]);

  // Scrolling, resizing and the page's own changes move the outlines.
  useEffect(() => {
    const onScroll = () => redraw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const observer = new ResizeObserver(onScroll);
    if (main.current) observer.observe(main.current);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
    };
  }, [redraw]);

  // The pointer, clicks, typing and keys.
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const id = sectionOf(event.target)?.dataset.seId ?? null;
      const shared = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-se-part]") : null;
      if (id !== hoverId.current || shared !== hoverPart.current) {
        hoverId.current = id;
        hoverPart.current = shared;
        redraw();
      }
    };
    const onDown = (event: PointerEvent) => {
      if (view.current.preview) return;
      const section = sectionOf(event.target);
      // Selected before the press ends, so the click puts the caret in the text.
      if (section && section.dataset.seId !== view.current.selected) select(section.dataset.seId!);
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      // Links never leave the editor.
      if (target?.closest("a")) event.preventDefault();
      if (view.current.preview) return;
      const part = target?.closest<HTMLElement>("[data-se-part]")?.dataset.sePart;
      if (part === "header" || part === "footer") {
        event.preventDefault();
        send({ type: "part", part });
        return;
      }
      if (!sectionOf(target) && target?.closest("main")) select(null);
    };
    const onInput = (event: Event) => {
      const field = fieldOf(event.target);
      const section = sectionOf(field);
      if (!field || !section) return;
      send({ type: "text", id: section.dataset.seId!, path: field.dataset.seField!, value: typed(field) });
      redraw();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!fieldOf(event.target)) return;
      send({ type: "textDone" });
      if (pending.current !== null) {
        const next = pending.current;
        pending.current = null;
        setNode(next);
      }
    };
    const onPaste = (event: ClipboardEvent) => {
      if (!fieldOf(event.target)) return;
      event.preventDefault();
      const text = event.clipboardData?.getData("text/plain") ?? "";
      document.execCommand("insertText", false, text);
    };
    const onKey = (event: KeyboardEvent) => {
      const field = fieldOf(event.target);
      if (field) {
        if (event.key === "Escape" || (event.key === "Enter" && !field.hasAttribute("data-se-multi"))) {
          event.preventDefault();
          field.blur();
        }
        return;
      }
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if ((mod && (key === "z" || key === "y")) || key === "delete" || key === "backspace" || key === "escape") {
        event.preventDefault();
        send({ type: "key", key, shift: event.shiftKey, mod });
      }
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("input", onInput);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("paste", onPaste, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("input", onInput);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("paste", onPaste, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [redraw, select]);

  // Dragging a widget from the panel, or a section by its handle: where it would land, between sections.
  useEffect(() => {
    const indexAt = (y: number) => sections().filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 < y;
    }).length;
    const ours = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes(DRAG_TYPE);
    const imageTarget = (event: DragEvent) => {
      const section = sectionOf(event.target);
      return section?.dataset.seType === "image" && Array.from(event.dataTransfer?.types ?? []).includes("Files") ? section : null;
    };
    const clear = () => {
      if (dropIndex.current === null) return;
      dropIndex.current = null;
      redraw();
    };
    const onOver = (event: DragEvent) => {
      if (view.current.preview || !view.current.editable || part) return;
      if (imageTarget(event)) {
        event.preventDefault();
        event.dataTransfer!.dropEffect = "copy";
        return;
      }
      if (!ours(event)) return;
      event.preventDefault();
      const index = indexAt(event.clientY);
      if (index !== dropIndex.current) {
        dropIndex.current = index;
        redraw();
      }
    };
    const onDrop = (event: DragEvent) => {
      if (view.current.preview || !view.current.editable || part) return;
      const image = imageTarget(event);
      const file = event.dataTransfer?.files?.[0];
      if (image && file) {
        event.preventDefault();
        send({ type: "image", id: image.dataset.seId!, file });
        return;
      }
      if (!ours(event)) return;
      event.preventDefault();
      const payload = event.dataTransfer!.getData(DRAG_TYPE);
      const index = dropIndex.current ?? indexAt(event.clientY);
      clear();
      if (DRAG_PAYLOAD.test(payload)) send({ type: "drop", payload, index });
    };
    const onLeave = (event: DragEvent) => {
      if (!event.relatedTarget) clear();
    };
    document.addEventListener("dragover", onOver);
    document.addEventListener("drop", onDrop);
    document.addEventListener("dragleave", onLeave);
    document.addEventListener("dragend", clear);
    return () => {
      document.removeEventListener("dragover", onOver);
      document.removeEventListener("drop", onDrop);
      document.removeEventListener("dragleave", onLeave);
      document.removeEventListener("dragend", clear);
    };
  }, [part, redraw, sections]);

  const selected = boxes.selected;
  return (
    <>
      <main ref={main} className={className}>
        {node ?? children}
      </main>
      {boxes.empty ? (
        <p className="se-ov-empty" data-se-empty="">
          {part ? "Add its parts from the panel's widgets" : "Drag a widget here to start the page"}
        </p>
      ) : null}
      <div className="se-ov" aria-hidden={!selected}>
        {boxes.hover ? <span className="se-ov-box" style={{ top: boxes.hover.top, left: boxes.hover.left, width: boxes.hover.width, height: boxes.hover.height }} /> : null}
        {boxes.hover ? (
          <span className="se-ov-label" style={{ top: Math.max(boxes.hover.top, 0), left: boxes.hover.left }}>
            <Icon name={boxes.hover.icon} size={14} />
            {boxes.hover.label}
          </span>
        ) : null}
        {selected ? (
          <>
            <span className="se-ov-box se-ov-on" style={{ top: selected.top, left: selected.left, width: selected.width, height: selected.height }} />
            <span className="se-ov-label se-ov-label-on" style={{ top: Math.max(selected.top, 0), left: selected.left }}>
              <Icon name={selected.icon} size={14} />
              {selected.label}
            </span>
            {boxes.editable ? (
              <span className="se-ov-tools" role="toolbar" aria-label="Section" style={{ top: Math.max(selected.top, 0) + 8, left: selected.left + selected.width - 8 }}>
                <button
                  type="button"
                  className="se-ov-grab"
                  draggable
                  title="Drag to move"
                  aria-label="Drag to move"
                  onDragStart={(event) => {
                    event.dataTransfer.setData(DRAG_TYPE, `move:${selected.id}`);
                    event.dataTransfer.effectAllowed = "move";
                    const el = sections().find((s) => s.dataset.seId === selected.id);
                    if (el) event.dataTransfer.setDragImage(el, 40, 20);
                  }}
                >
                  <Icon name="drag_indicator" size={18} />
                </button>
                {TOOLS.map((tool) => (
                  <button key={tool.action} type="button" title={tool.label} aria-label={tool.label} onClick={() => send({ type: "action", id: selected.id, action: tool.action })}>
                    <Icon name={tool.icon} size={18} />
                  </button>
                ))}
              </span>
            ) : null}
          </>
        ) : null}
        {boxes.drop !== null ? <span className="se-ov-drop" style={{ top: boxes.drop }} /> : null}
      </div>
    </>
  );
}

function inView(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}
