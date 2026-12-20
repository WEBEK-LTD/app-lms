import { DEVICES, type Device, type SiteDocument } from "./types";

/**
 * 281 What the site editor (app/admin/site-editor) and its canvas
 * (app/site-editor-canvas, in a frame of the same origin) say to each
 * other with postMessage. Each side only listens to the other window, of
 * this origin, and reads only these shapes; anything else is ignored.
 */

export const CHANNEL = "yallapp-site-editor";

export const SECTION_ACTIONS = ["up", "down", "duplicate", "delete"] as const;
export type SectionAction = (typeof SECTION_ACTIONS)[number];

/** The editor's working copy and its view: the canvas draws them. */
export type ToCanvas =
  | { ns: typeof CHANNEL; type: "render"; doc: SiteDocument; seq: number }
  | { ns: typeof CHANNEL; type: "state"; selected: string | null; device: Device; preview: boolean; editable: boolean; langName: string };

/** What happened in the canvas. */
export type ToEditor =
  | { ns: typeof CHANNEL; type: "ready" }
  | { ns: typeof CHANNEL; type: "rendered"; seq: number; error: string | null }
  | { ns: typeof CHANNEL; type: "select"; id: string | null }
  | { ns: typeof CHANNEL; type: "text"; id: string; path: string; value: string }
  | { ns: typeof CHANNEL; type: "textDone" }
  | { ns: typeof CHANNEL; type: "action"; id: string; action: SectionAction }
  | { ns: typeof CHANNEL; type: "drop"; payload: string; index: number }
  | { ns: typeof CHANNEL; type: "image"; id: string; file: File }
  | { ns: typeof CHANNEL; type: "key"; key: string; shift: boolean; mod: boolean }
  | { ns: typeof CHANNEL; type: "part"; part: "header" | "footer" };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const str = (v: unknown, max = 200): v is string => typeof v === "string" && v.length <= max;
const ID = /^[a-z0-9]{4,24}$/;
/** A field's path: "title", or an item's "items.2.title". */
export const FIELD_PATH = /^(?:items\.\d{1,2}\.)?[A-Za-z]{1,40}$/;
/** What a drag carries: a new widget ("new:heading") or a section moved ("move:<id>"). */
export const DRAG_PAYLOAD = /^(?:new:[A-Za-z]{1,40}|move:[a-z0-9]{4,24})$/;
/** The drag data type the editor and its canvas share. */
export const DRAG_TYPE = "application/x-yallapp-site-editor";

export function readToCanvas(data: unknown): ToCanvas | null {
  if (!isObject(data) || data.ns !== CHANNEL) return null;
  if (data.type === "render" && isObject(data.doc) && Array.isArray(data.doc.sections) && Number.isInteger(data.seq)) return data as ToCanvas;
  if (
    data.type === "state" &&
    (data.selected === null || (str(data.selected, 24) && ID.test(data.selected))) &&
    (DEVICES as readonly unknown[]).includes(data.device) &&
    typeof data.preview === "boolean" &&
    typeof data.editable === "boolean" &&
    str(data.langName, 40)
  )
    return data as ToCanvas;
  return null;
}

export function readToEditor(data: unknown): ToEditor | null {
  if (!isObject(data) || data.ns !== CHANNEL) return null;
  switch (data.type) {
    case "ready":
    case "textDone":
      return data as ToEditor;
    case "rendered":
      return Number.isInteger(data.seq) && (data.error === null || str(data.error, 1000)) ? (data as ToEditor) : null;
    case "select":
      return data.id === null || (str(data.id, 24) && ID.test(data.id)) ? (data as ToEditor) : null;
    case "text":
      return str(data.id, 24) && ID.test(data.id) && str(data.path, 60) && FIELD_PATH.test(data.path) && str(data.value, 5000) ? (data as ToEditor) : null;
    case "action":
      return str(data.id, 24) && ID.test(data.id) && (SECTION_ACTIONS as readonly unknown[]).includes(data.action) ? (data as ToEditor) : null;
    case "drop":
      return str(data.payload, 80) && DRAG_PAYLOAD.test(data.payload) && Number.isInteger(data.index) && (data.index as number) >= 0 ? (data as ToEditor) : null;
    case "image":
      return str(data.id, 24) && ID.test(data.id) && typeof File !== "undefined" && data.file instanceof File ? (data as ToEditor) : null;
    case "key":
      return str(data.key, 20) && typeof data.shift === "boolean" && typeof data.mod === "boolean" ? (data as ToEditor) : null;
    case "part":
      return data.part === "header" || data.part === "footer" ? (data as ToEditor) : null;
    default:
      return null;
  }
}
