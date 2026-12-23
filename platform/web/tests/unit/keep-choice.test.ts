import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { keepChoice } from "@/lib/keep-choice";

/** 291.14 A choice kept in state stays as picked when React resets its form after an answer. */

const SRC = join(process.cwd(), "src");

/** The choices kept in state (`checked`, a select's `value`) of the forms sent by their action, and whether each has `ref={keepChoice}`. */
function choices(file: string): { where: string; kept: boolean }[] {
  const text = readFileSync(file, "utf8");
  if (!/useActionState|<form[^>]*\baction=\{/.test(text)) return [];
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
      if (inState && (attribute(node, "name") || inActionForm(node))) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        found.push({ where: `${relative(SRC, file)}:${line}`, kept: attribute(node, "ref")?.initializer?.getText(source) === "{keepChoice}" });
      }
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

  it("is on every choice kept in state of a form sent by its action", () => {
    const all = pages(SRC).flatMap(choices);
    expect(all.length).toBeGreaterThan(90);
    expect(all.filter((c) => !c.kept).map((c) => c.where)).toEqual([]);
  });
});
