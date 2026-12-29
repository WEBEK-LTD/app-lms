import { isZip, openZip } from "../studio/import/zip";

/** 309 Reads the first sheet of an Excel file (.xlsx) or a CSV file as rows of text. Null when it is neither. */
export async function readSheet(bytes: Uint8Array, maxRows: number): Promise<string[][] | null> {
  if (isZip(bytes)) return readXlsx(bytes, maxRows);
  // An old .xls, a PDF, a picture: not text.
  if (bytes.includes(0) && !(bytes[0] === 0xff && bytes[1] === 0xfe)) return null;
  return parseDelimited(decodeText(bytes), maxRows);
}

function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Excel on an Arabic Windows saves CSV in its own code page.
    return new TextDecoder("windows-1256").decode(bytes);
  }
}

/** Commas, semicolons or tabs, whichever the first line has most of; quotes as Excel writes them. */
export function parseDelimited(text: string, maxRows = Infinity): string[][] {
  const first = text.slice(0, text.search(/\r|\n|$/));
  const mark = [",", ";", "\t"].reduce((best, c) => (first.split(c).length > first.split(best).length ? c : best), ",");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
    row = [];
    cell = "";
  };
  for (let i = 0; i < text.length && rows.length < maxRows; i += 1) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (c === '"' && cell.trim() === "") {
      cell = "";
      quoted = true;
    } else if (c === mark) {
      row.push(cell.trim());
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i += 1;
      endRow();
    } else cell += c;
  }
  if (rows.length < maxRows) endRow();
  return rows;
}

const unescapeXml = (text: string) =>
  text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => {
    if (name) return ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" } as Record<string, string>)[name] ?? all;
    const code = parseInt(hex ?? dec, hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : "";
  });
/** The text of a cell or a shared string: its runs, without the readings beside them. */
const runs = (xml: string) => [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)].map((m) => unescapeXml(m[1] ?? "")).join("");
const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

function columnOf(ref: string): number {
  let n = 0;
  for (const c of /^[A-Z]+/.exec(ref)?.[0] ?? "") n = n * 26 + c.charCodeAt(0) - 64;
  return n - 1;
}

async function readXlsx(bytes: Uint8Array, maxRows: number): Promise<string[][] | null> {
  try {
    const zip = openZip(bytes);
    const book = await zip?.text("xl/workbook.xml");
    if (!zip || !book) return null;
    // The first sheet as the person sees them, not the first file.
    const id = attribute(/<sheet\b[^>]*>/.exec(book)?.[0] ?? "", "r:id");
    const links = (await zip.text("xl/_rels/workbook.xml.rels")) ?? "";
    const link = [...links.matchAll(/<Relationship\b[^>]*>/g)].map((m) => m[0]).find((tag) => attribute(tag, "Id") === id);
    const target = (link && attribute(link, "Target")) || "worksheets/sheet1.xml";
    const sheet = await zip.text(target.startsWith("/") ? target.slice(1) : `xl/${target}`);
    if (!sheet) return null;
    const shared = [...((await zip.text("xl/sharedStrings.xml")) ?? "").matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map((m) => runs(m[1] ?? ""));
    const rows: string[][] = [];
    for (const match of sheet.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const row: string[] = [];
      for (const cell of (match[1] ?? "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attributes = ` ${cell[1]}`;
        const inner = cell[2] ?? "";
        const kind = attribute(attributes, "t");
        const value = unescapeXml(/<v\b[^>]*>([\s\S]*?)<\/v>/.exec(inner)?.[1] ?? "");
        const text = kind === "inlineStr" ? runs(inner) : kind === "s" ? (shared[Number(value)] ?? "") : kind === "e" ? "" : kind === undefined || kind === "n" ? plainNumber(value) : value;
        const at = columnOf(attribute(attributes, "r") ?? "");
        const column = at >= 0 ? at : row.length;
        if (column < 200) {
          while (row.length < column) row.push("");
          row[column] = text.trim();
        }
      }
      if (row.some(Boolean)) rows.push(row);
      if (rows.length >= maxRows) break;
    }
    return rows;
  } catch {
    return null;
  }
}

/** Excel keeps numbers as "1.25E7" or "120.30000000000001". */
function plainNumber(value: string): string {
  const n = Number(value);
  if (value === "" || !Number.isFinite(n)) return value;
  return Number.isInteger(n) && Math.abs(n) < 1e21 ? n.toFixed(0) : String(Math.round(n * 1e6) / 1e6);
}
