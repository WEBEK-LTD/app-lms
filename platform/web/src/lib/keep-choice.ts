/**
 * 291.14 `ref` for a choice kept in state: a radio or tick with `checked`, or
 * a select with `value`, in a form sent by its action.
 *
 * React resets such a form after each answer of its action, a refused one
 * too. A text field's default follows its state, but a choice's doesn't: the
 * browser drew it as it was first drawn while the page went on with the one
 * picked, and the next press sent the first one (a notification planned for
 * later went out at once). With this, a reset leaves the choice as it is.
 */
export function keepChoice(field: HTMLInputElement | HTMLSelectElement | null): (() => void) | undefined {
  const form = field?.form;
  if (!field || !form) return undefined;
  // The event comes before the browser puts the fields back to their defaults.
  const keep = () => {
    if ("options" in field) for (const option of field.options) option.defaultSelected = option.selected;
    else field.defaultChecked = field.checked;
  };
  form.addEventListener("reset", keep);
  return () => form.removeEventListener("reset", keep);
}
