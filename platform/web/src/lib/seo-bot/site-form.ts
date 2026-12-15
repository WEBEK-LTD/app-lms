/**
 * 280 A settings form's fields as a section's value: `s.a.b` is
 * `{ a: { b } }`; a name ending in [] is a list of every value sent (empty
 * ones left out); otherwise the last value, so a hidden "0" before a
 * checkbox is its value when it isn't ticked.
 */
export function formSection(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const names = new Set([...formData.keys()].filter((k) => k.startsWith("s.")));
  for (const name of names) {
    const list = name.endsWith("[]");
    const parts = name.slice(2, list ? -2 : undefined).split(".");
    if (parts.some((p) => !p || p === "__proto__" || p === "constructor" || p === "prototype")) continue;
    const values = formData.getAll(name).map((v) => (typeof v === "string" ? v : ""));
    let at = out;
    let ok = true;
    for (const part of parts.slice(0, -1)) {
      const next = at[part] ?? (at[part] = {});
      if (typeof next !== "object" || next === null || Array.isArray(next)) {
        ok = false;
        break;
      }
      at = next as Record<string, unknown>;
    }
    if (ok) at[parts[parts.length - 1]!] = list ? values.filter(Boolean) : values[values.length - 1];
  }
  return out;
}
