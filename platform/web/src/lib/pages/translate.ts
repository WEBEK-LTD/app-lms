import { ENTRY_LISTS, type FormField, type LanguageCode, type Languages, type LayoutBlock, type StudioForm, type Translations } from "./types";

/**
 * The language to answer in: the first language in `Accept-Language` (by
 * preference) that the app has turned on, else the default.
 */
export function pickLanguage(acceptLanguage: string | null | undefined, languages: Languages): LanguageCode {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(p)?.[1]).find(Boolean);
      return { code: tag.trim().toLowerCase().split(/[-_]/)[0] ?? "", q: q === undefined ? 1 : Number(q), index };
    })
    .filter((w) => w.code && Number.isFinite(w.q) && w.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { code } of wanted) {
    if (languages.available.includes(code)) return code;
  }
  return languages.default;
}

/**
 * The object's texts in `lang`: each translated field replaces the default
 * text; missing or empty ones keep it.
 */
export function translated<T extends object>(value: T & { translations?: Translations }, lang: LanguageCode, defaultLang: LanguageCode): T {
  const { translations, ...rest } = value;
  const texts = lang === defaultLang ? undefined : translations?.[lang];
  if (!texts) return rest as T;
  const out: Record<string, unknown> = { ...rest };
  for (const [field, text] of Object.entries(texts)) {
    if (typeof text === "string" && text.trim() && field in out) out[field] = text;
  }
  return out as T;
}

/**
 * 33 A block with its texts in `lang`, the entries of its lists too
 * (slides, quick links, quotes, questions, people, numbers), without any
 * `translations`.
 */
export function translatedBlock(block: LayoutBlock, lang: LanguageCode, defaultLang: LanguageCode): LayoutBlock {
  const out: LayoutBlock = translated(block, lang, defaultLang);
  for (const list of ENTRY_LISTS) {
    const entries = out[list] as { translations?: Translations }[] | undefined;
    if (entries) (out as unknown as Record<string, unknown>)[list] = entries.map((entry) => (list === "fields" ? translatedField(entry as FormField, lang, defaultLang) : translated(entry, lang, defaultLang)));
  }
  return out;
}

/**
 * 318.5 A form's question with its texts in `lang`, without any
 * translations. Its options stay as the owner wrote them, as an answer is
 * checked against them and reaches the shop in them; `option_labels` is what
 * each reads in `lang`, left out when none has words of its own there.
 */
export function translatedField(field: FormField, lang: LanguageCode, defaultLang: LanguageCode): FormField {
  const { option_translations, option_labels: _served, ...rest } = translated(field, lang, defaultLang);
  void _served;
  const words = lang === defaultLang ? undefined : option_translations?.[lang];
  if (!words || !rest.options) return rest;
  const labels = rest.options.map((option) => (Object.hasOwn(words, option) && words[option]!.trim()) || option);
  return labels.some((label, i) => label !== rest.options![i]) ? { ...rest, option_labels: labels } : rest;
}

/**
 * 318.5 A choice whose main language becomes `to`: its options as they read
 * there, and what they were as their words in `from`. Options two of which
 * would read the same there stay as they are, or an answer wouldn't say
 * which one was picked. `only`: the languages to keep words in.
 */
export function withMainOptions(field: FormField, from: LanguageCode, to: LanguageCode, only?: readonly LanguageCode[]): FormField {
  const { option_translations: all, ...rest } = field;
  if (!all || !field.options) return field;
  const old = field.options;
  const word = (lang: LanguageCode, option: string) => (lang === from ? option : all[lang] && Object.hasOwn(all[lang], option) ? all[lang][option] : undefined);
  const read = old.map((option) => word(to, option) ?? option);
  const options = new Set(read).size === read.length ? read : old;
  const kept: Translations = {};
  for (const lang of new Set([from, ...Object.keys(all)])) {
    if (lang === to || (only && !only.includes(lang))) continue;
    const words = old.flatMap((option, i) => {
      const said = word(lang, option);
      return said === undefined || said === options[i] ? [] : [[options[i]!, said] as const];
    });
    if (words.length) kept[lang] = Object.fromEntries(words);
  }
  return { ...rest, options, ...(Object.keys(kept).length ? { option_translations: kept } : {}) };
}

/** 318.5 A Studio form with its texts in `lang`: its button, the text after sending and its questions, without any translations. */
export function translatedForm(form: StudioForm, lang: LanguageCode, defaultLang: LanguageCode): StudioForm {
  const out = translated(form, lang, defaultLang);
  return { ...out, fields: out.fields.map((field) => translatedField(field, lang, defaultLang)) };
}
