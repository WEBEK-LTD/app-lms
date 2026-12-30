import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { DefaultSelect } from "@/components/default-select";
import { keepChoice } from "@/lib/keep-choice";

/** 291.14 A choice stays as picked, and a list shows what was saved, when React resets the form after an answer. */

const SRC = join(process.cwd(), "src");

/** Parts drawn inside another file's form: every choice kept in state in them. */
const PARTS = ["app/dashboard/screens/", "app/dashboard/selling/pickers.tsx", "app/studio/editor/custom-app-studio.tsx", "components/font-picker.tsx", "components/period-choice.tsx"];

/** With a named choice and no form sent by its action: editors that save by a request of their own, and two pickers with a listener of their own. */
const NOT_IN_A_FORM = [
  "app/admin/settings/cards/editor.tsx",
  "app/admin/site-editor/pages.tsx",
  "app/dashboard/pages/controls.tsx",
  "app/dashboard/pages/editor.tsx",
  "app/dashboard/pages/figma-look.tsx",
  "app/dashboard/stories/stories-editor.tsx",
  "app/studio/editor/import-dialog.tsx",
  "components/currency-picker.tsx",
  "components/time-zone-picker.tsx",
];

/** The choices kept in state (`checked`, a select's `value`) that a form's reset can reach, and whether each has `ref={keepChoice}`. */
function choices(file: string): { where: string; kept: boolean }[] {
  const text = readFileSync(file, "utf8");
  const path = relative(SRC, file);
  if (NOT_IN_A_FORM.includes(path)) return [];
  const part = PARTS.some((p) => path.startsWith(p)) && !/<form[^>]*\baction=\{/.test(text);
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const attribute = (node: ts.JsxOpeningLikeElement, name: string) => node.attributes.properties.filter(ts.isJsxAttribute).find((a) => a.name.getText(source) === name);
  const inActionForm = (node: ts.Node): boolean => {
    for (let up = node.parent; up; up = up.parent) {
      if (ts.isJsxElement(up) && up.openingElement.tagName.getText(source) === "form" && attribute(up.openingElement, "action")) return true;
    }
    return false;
  };
  const found: { where: string; kept: boolean }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      const inState = tag === "input" ? attribute(node, "checked") : tag === "select" ? attribute(node, "value") : undefined;
      if (inState && (part || attribute(node, "name") || inActionForm(node))) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        found.push({ where: `${path}:${line}`, kept: attribute(node, "ref")?.initializer?.getText(source) === "{keepChoice}" });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** The plain `<select>`s drawn with a `defaultValue` that can change, and nothing to draw them again when it does. */
function lists(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText(source) === "select") {
      const attribute = (name: string) => node.attributes.properties.filter(ts.isJsxAttribute).find((a) => a.name.getText(source) === name);
      const value = attribute("defaultValue")?.initializer;
      if (value && !ts.isStringLiteral(value) && !attribute("key")) found.push(`${relative(SRC, file)}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function pages(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pages(join(dir, e.name)) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : []));
}

describe("291.14 keepChoice", () => {
  it("leaves a radio or tick, and a select, as they are when their form is reset", () => {
    const form = new EventTarget();
    const later = { form, checked: true, defaultChecked: false };
    const now = { form, checked: false, defaultChecked: true };
    const options = [
      { selected: false, defaultSelected: true },
      { selected: true, defaultSelected: false },
    ];
    const stop = [later, now, { form, options }].map((field) => keepChoice(field as unknown as HTMLInputElement));
    form.dispatchEvent(new Event("reset"));
    expect([later.defaultChecked, now.defaultChecked]).toEqual([true, false]);
    expect(options.map((o) => o.defaultSelected)).toEqual([false, true]);

    // Taken off with its field.
    for (const off of stop) off?.();
    later.checked = false;
    form.dispatchEvent(new Event("reset"));
    expect(later.defaultChecked).toBe(true);
  });

  it("does nothing for a field that is gone or outside a form", () => {
    expect(keepChoice(null)).toBeUndefined();
    expect(keepChoice({ form: null } as HTMLInputElement)).toBeUndefined();
  });

  it("is on every choice kept in state that a form's reset can reach", () => {
    const all = pages(SRC).flatMap(choices);
    expect(all.length).toBeGreaterThan(110);
    expect(all.filter((c) => !c.kept).map((c) => c.where)).toEqual([]);
    // It reads every page of the site: slow on a busy machine.
  }, 60_000);
});

describe("291.14 a list drawn with a default", () => {
  it("is drawn again when its default changes: a plain one goes back to the first after an answer", () => {
    const first = DefaultSelect({ name: "country", defaultValue: "EG" }) as ReactElement<{ defaultValue: string; name: string }>;
    const saved = DefaultSelect({ name: "country", defaultValue: "JO" }) as ReactElement<{ defaultValue: string; name: string }>;
    expect(first.type).toBe("select");
    expect([first.key, saved.key]).toEqual(["EG", "JO"]);
    expect(saved.props).toEqual({ name: "country", defaultValue: "JO" });
    expect((DefaultSelect({ name: "month" }) as ReactElement).key).toBe("");
  });

  it("is a DefaultSelect, or has its own key, everywhere its default can change", () => {
    expect(pages(SRC).filter((f) => !f.endsWith("default-select.tsx")).flatMap(lists)).toEqual([]);
  }, 60_000);
});
