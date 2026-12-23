"use client";

import { useDashT } from "@/components/dashboard-i18n";
import { btn } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { Icon } from "@/components/icon";
import { keepChoice } from "@/lib/keep-choice";
import { SCREEN_LIMITS, SETTINGS_ALERTS, type ScreenLooks, type ScreenTexts, type SearchLook, type SettingsAlert, type SettingsLook } from "@/lib/studio/screens";

/** 258 C Settings with all its alerts in the app's order, as the app starts with them. */
export function newSettingsLook(): SettingsLook {
  return { look: "cards", alerts: SETTINGS_ALERTS.map((key) => ({ key, hidden: false, title: {}, line: {} })) };
}

/** Every alert the app knows: the saved ones in their order, then the rest. */
function allAlerts(saved: SettingsAlert[]): SettingsAlert[] {
  return [...saved, ...SETTINGS_ALERTS.filter((k) => !saved.some((a) => a.key === k)).map((key) => ({ key, hidden: false, title: {}, line: {} }))];
}

/**
 * 258 C Three screens' own looks for every app: Settings as picture cards
 * (the language, the appearance) with the alerts named and lined by the owner
 * (academies), the notifications under New and Earlier, and (academies) the
 * search on a page of its own with words to try.
 */
export function MoreScreensSection({
  languages,
  courses,
  settings,
  onSettings,
  looks,
  onLooks,
  search,
  onSearch,
}: {
  languages: { code: string; name: string }[];
  courses: boolean;
  settings: SettingsLook | null;
  onSettings: (s: SettingsLook | null) => void;
  looks: ScreenLooks;
  onLooks: (l: ScreenLooks) => void;
  search: SearchLook | null;
  onSearch: (s: SearchLook | null) => void;
}) {
  const t = useDashT();
  const alerts = settings ? allAlerts(settings.alerts) : [];
  const setAlert = (key: SettingsAlert["key"], change: Partial<SettingsAlert>) => settings && onSettings({ ...settings, alerts: alerts.map((a) => (a.key === key ? { ...a, ...change } : a)) });
  const moveAlert = (i: number, by: number) => {
    if (!settings) return;
    const next = [...alerts];
    const j = i + by;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onSettings({ ...settings, alerts: next });
  };
  const words = search?.suggestions ?? [];
  const setWord = (i: number, w: ScreenTexts) => search && onSearch({ suggestions: words.map((x, k) => (k === i ? w : x)) });
  const input = "h-10 rounded-[10px] border border-line-strong px-3";
  return (
    <section aria-labelledby="h-more-screens" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 id="h-more-screens" className="m-0 text-lg font-bold">
          {t("studio.moreScreensTitle")}
        </h2>
        <p className="m-0 text-sm text-muted">{t("studio.moreScreensText")}</p>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" data-screen-look="settings-cards" checked={!!settings} ref={keepChoice} onChange={(e) => onSettings(e.target.checked ? newSettingsLook() : null)} />
        <span>
          <span className="font-semibold">{t("studio.settingsCards")}</span>
          <span className="block text-muted">{t("studio.settingsCardsHint")}</span>
        </span>
      </label>
      {settings && courses ? (
        <ol className="m-0 flex list-none flex-col gap-2 p-0" aria-label={t("studio.settingsAlerts")}>
          {alerts.map((a, i) => (
            <li key={a.key} className={`flex flex-col gap-2 rounded-xl border border-line p-3 ${a.hidden ? "bg-ivory opacity-70" : "bg-white"}`}>
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{t(`studio.alert_${a.key}` as DashKey)}</span>
                <button type="button" className={`${btn.ghost} h-9 px-2`} aria-label={t("studio.moveUp")} onClick={() => moveAlert(i, -1)} disabled={i === 0}>
                  <Icon name="arrow_upward" size={18} />
                </button>
                <button type="button" className={`${btn.ghost} h-9 px-2`} aria-label={t("studio.moveDown")} onClick={() => moveAlert(i, 1)} disabled={i === alerts.length - 1}>
                  <Icon name="arrow_downward" size={18} />
                </button>
                <button type="button" className={`${btn.ghost} h-9 px-2 text-sm`} aria-pressed={a.hidden} onClick={() => setAlert(a.key, { hidden: !a.hidden })}>
                  {t(a.hidden ? "studio.showItem" : "studio.hideItem")}
                </button>
              </div>
              {languages.map((l) => (
                <div key={l.code} className="grid gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-sm">
                    <span className="font-semibold">{t("studio.itemNameIn", { language: l.name })}</span>
                    <input data-alert-title={`${a.key}-${l.code}`} className={input} maxLength={SCREEN_LIMITS.label} value={a.title[l.code] ?? ""} onChange={(e) => setAlert(a.key, { title: { ...a.title, [l.code]: e.target.value } })} />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    <span className="font-semibold">{t("studio.alertLineIn", { language: l.name })}</span>
                    <input data-alert-line={`${a.key}-${l.code}`} className={input} maxLength={SCREEN_LIMITS.line} value={a.line[l.code] ?? ""} onChange={(e) => setAlert(a.key, { line: { ...a.line, [l.code]: e.target.value } })} />
                  </label>
                </div>
              ))}
            </li>
          ))}
        </ol>
      ) : null}
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          data-screen-look="notifications"
          checked={looks.notifications === "grouped"}
          ref={keepChoice}
          onChange={(e) => {
            const next: Record<string, string> = { ...looks };
            if (e.target.checked) next.notifications = "grouped";
            else delete next.notifications;
            onLooks(next as ScreenLooks);
          }}
        />
        <span>
          <span className="font-semibold">{t("studio.look_notifications")}</span>
          <span className="block text-muted">{t("studio.look_notificationsHint")}</span>
        </span>
      </label>
      {courses ? (
        <>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" data-screen-look="search-page" checked={!!search} ref={keepChoice} onChange={(e) => onSearch(e.target.checked ? { suggestions: [] } : null)} />
            <span>
              <span className="font-semibold">{t("studio.searchPage")}</span>
              <span className="block text-muted">{t("studio.searchPageHint")}</span>
            </span>
          </label>
          {search ? (
            <div className="flex flex-col gap-2">
              {words.map((w, i) => (
                <div key={i} className="flex flex-wrap items-end gap-2 rounded-xl border border-line p-3">
                  {languages.map((l) => (
                    <label key={l.code} className="flex min-w-[140px] flex-1 flex-col gap-1 text-sm">
                      <span className="font-semibold">{t("studio.searchWordIn", { language: l.name })}</span>
                      <input data-search-word={`${i}-${l.code}`} className={input} maxLength={SCREEN_LIMITS.label} value={w[l.code] ?? ""} onChange={(e) => setWord(i, { ...w, [l.code]: e.target.value })} />
                    </label>
                  ))}
                  <button type="button" className={`${btn.ghost} h-10 px-2`} aria-label={t("studio.searchWordRemove")} onClick={() => onSearch({ suggestions: words.filter((_, k) => k !== i) })}>
                    <Icon name="delete" size={18} />
                  </button>
                </div>
              ))}
              {words.length < SCREEN_LIMITS.suggestions ? (
                <button type="button" className={`${btn.ghost} h-10 self-start text-sm`} onClick={() => onSearch({ suggestions: [...words, {}] })}>
                  <Icon name="add" size={18} /> {t("studio.searchWordAdd")}
                </button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
