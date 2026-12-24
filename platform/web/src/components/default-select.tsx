import type { ComponentProps } from "react";

/**
 * 291.14 A list drawn with a `defaultValue` that can change: a plain
 * `<select>` keeps the one it was first drawn with.
 *
 * React resets a form after each answer of its action, and a `<select>` then
 * went back to its first option picked, whatever its `defaultValue` said by
 * then: after saving Jordan the list showed Egypt again, and the next save
 * put Egypt back. Keyed by its default, it's drawn again when that changes,
 * as a text field follows its own.
 */
export function DefaultSelect({ defaultValue, ...props }: ComponentProps<"select">) {
  return <select key={String(defaultValue ?? "")} defaultValue={defaultValue} {...props} />;
}
