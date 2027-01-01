import type { PlatformSetting, PlatformSettingKey } from "../../../data/types";
import type { FormState } from "../../../forms";
import { dayTime } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import type { Runs, Section, To } from "../../../owner/content/types";
import { platformSetting } from "../../../settings/platform";
import type { StaffContext } from "../../api/http";
import type { AdminContent, Says } from "../types";
import { NOW_SAYS, SETTINGS_SAYS } from "./settings-says";

/** 326 What the settings' pages on the phone share (settings-*.ts, platform-*.ts). */

export type StaffRuns = Runs<StaffContext>;

/** A saved setting as it is in the database now, as its page reads it. */
export const savedSetting = <K extends PlatformSettingKey>(c: AdminContent, key: K): Promise<PlatformSetting<K> | null> => platformSetting(c.store, key, { fresh: true });

interface Best {
  text: string;
  size: number;
  length: number;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Turns what an action says into the person's language one sentence after the
 * other: several of the settings' answers are put together from a few. What it
 * doesn't know (a mail server's or Google's own words) stays as it is.
 */
function teller(list: readonly Says[]) {
  const shapes = list.map((s) => ({
    says: s,
    size: s[0].replace(/\{\}/g, "").length,
    // The last `{}` takes the rest; any other ends where its sentence goes on.
    like: new RegExp(`^${s[0].split("{}").map(escape).join("(.+?)").replace(/\(\.\+\?\)$/, "(.+)")}(?=\\s|$)`, "s"),
  }));
  const whole = new Map(list.map((s) => [s[0], s]));
  const say = (lang: string, english: string, fallback: (text: string) => string): string => {
    if (lang !== "ar" && lang !== "tr") return english;
    const at = lang === "ar" ? 1 : 2;
    const out: string[] = [];
    for (let rest = english.trim(); rest; ) {
      let best: Best | null = null;
      for (const { says, size, like } of shapes) {
        const m: RegExpExecArray | null = best && size <= best.size ? null : like.exec(rest);
        if (!m) continue;
        let n = 0;
        // What is inside it is said too (a step's name, why the rates couldn't be read). `{2}`: the third of them, where a language puts them in another order.
        const part = (i: number) => (whole.get(m[i] ?? "")?.[at] ?? (/\S\s.*[.!?]$/s.test(m[i] ?? "") ? say(lang, m[i]!, fallback) : (m[i] ?? "")));
        best = { text: says[at].replace(/\{(\d?)\}/g, (_, i: string) => part(i ? Number(i) + 1 : ++n)), size, length: m[0].length };
      }
      if (!best) {
        const sentence = /^.*?[.!?]["”)]?(?=\s|$)/s.exec(rest)?.[0] ?? rest;
        best = { text: fallback(sentence), size: 0, length: sentence.length };
      }
      out.push(best.text);
      rest = rest.slice(best.length).trim();
    }
    return out.join(" ");
  };
  return say;
}

const tell = teller(SETTINGS_SAYS);
const tellNow = teller([...NOW_SAYS, ...SETTINGS_SAYS]);

/** What the settings say of themselves ("Set here.", "Not set: …"), in the person's language. */
export const now = (c: AdminContent, english: string): string => tellNow(c.lang, english, (text) => text);

/** An action of the website's form, with what it answers in the person's language. */
export const told =
  (action: StaffRuns): StaffRuns =>
  async (data, who) => {
    const state = await action(data, who);
    if (!state) return state;
    const say = (text: string) => tell(who.lang, text, who.k);
    return { ...state, ...(state.message ? { message: say(state.message) } : {}), ...(state.errors ? { errors: Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [name, say(text)])) } : {}) };
  };

/** An action that says how it went in the address it goes to; null: as any other one is read. */
export const landed =
  (action: (data: FormData) => Promise<FormState | void>, says: (to: string, data: FormData) => FormState | null): StaffRuns =>
  async (data) => {
    try {
      return await action(data);
    } catch (error) {
      const to = redirectedTo(error);
      const state = to === null ? null : says(to, data);
      if (!state) throw error;
      return state;
    }
  };

/** An action without an answer, and what the phone says after it. */
export const quietly =
  (action: (data: FormData) => Promise<void>, message: string): StaffRuns =>
  async (data) => {
    await action(data);
    return { ok: true, message };
  };

/** Who saved a setting and when, or what applies without it. */
export const savedBy = (c: AdminContent, setting: PlatformSetting | null | undefined, without: string): string =>
  setting
    ? c.w(`Set here by ${setting.updatedBy}, ${dayTime(c, setting.updatedAt)}.`, `حفظه هنا ${setting.updatedBy}، ${dayTime(c, setting.updatedAt)}.`, `Burada ayarlayan: ${setting.updatedBy}, ${dayTime(c, setting.updatedAt)}.`)
    : c.w(`Now: ${without}`, `الآن: ${without}`, `Şu anda: ${without}`);

export const note = (text: string, tone?: Section["tone"], more: Omit<Section, "title" | "text"> = {}): Section => ({ title: null, text, ...(tone ? { tone } : {}), ...more });

/** What saving a setting does, as the settings' layout says above each page. */
export const aboutSettings = (c: AdminContent): string =>
  c.w(
    "Settings saved here replace the Netlify variables and apply within 30 seconds. Secrets are stored encrypted and never shown again.",
    "الإعدادات المحفوظة هنا تحل محل متغيرات Netlify وتُطبَّق خلال 30 ثانية. تُحفظ الأسرار مشفّرة ولا تظهر مرة أخرى.",
    "Burada kaydedilen ayarlar Netlify değişkenlerinin yerini alır ve 30 saniye içinde geçerli olur. Gizli anahtarlar şifreli saklanır ve bir daha gösterilmez.",
  );

/** A secret's hint: what it is, and whether one is saved. */
export const secretHint = (c: AdminContent, saved: boolean, about?: string): string | undefined =>
  [about, saved ? c.w("Saved. Paste a new one to replace it, or leave it empty to keep it.", "محفوظ. الصق قيمة جديدة لاستبداله، أو اتركه فارغًا للاحتفاظ به.", "Kayıtlı. Değiştirmek için yenisini yapıştırın, korumak için boş bırakın.") : null].filter(Boolean).join(" ") || undefined;

/** Another page of the settings, by its ID. */
export const page = (collection: string, item?: string): To => ({ collection, ...(item ? { item } : {}) });
