import { setDashboardLanguageAction } from "@/app/actions/dashboard-language";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { Icon } from "./icon";

/**
 * 56 The dashboard's language choice, in the account area of the sidebar
 * (in the Menu sheet on phones): "English · العربية · Türkçe", each name in
 * its own language. A form, so it works before the page's scripts load.
 * 132.150 In Studio's console (`look="console"`), a segmented control on the
 * dark frame. 299.8 For someone signed out (/designer/join), who has no
 * account to save the choice on: `href`, the page's address in each language.
 */
export function DashboardLanguage({ lang, label, look = "list", href }: { lang: Lang; label: string; look?: "list" | "console"; href?: (to: Lang) => string }) {
  if (look === "console") {
    return (
      <form action={setDashboardLanguageAction} className="flex min-w-0 flex-1" data-dashboard-languages>
        <ul aria-label={label} className="sc-langs">
          {LANGS.map((to) => (
            <li key={to}>
              <button type="submit" name="lang" value={to} lang={to} aria-pressed={to === lang}>
                {LANG_INFO[to].nativeName}
              </button>
            </li>
          ))}
        </ul>
      </form>
    );
  }
  const looks = (to: Lang) => `cursor-pointer rounded-md border-0 bg-transparent px-1.5 py-1 text-sm hover:bg-ivory hover:text-midnight ${to === lang ? "font-bold text-midnight" : "text-ink-3"}`;
  const list = (
    <>
      <Icon name="language" size={20} className="text-muted" />
      <ul aria-label={label} className="m-0 flex list-none flex-wrap items-center gap-x-1 gap-y-1 p-0">
        {LANGS.map((to, i) => (
          <li key={to} className="flex items-center gap-1">
            {i > 0 ? (
              <span aria-hidden="true" className="text-faint">
                ·
              </span>
            ) : null}
            {href ? (
              <a href={href(to)} hrefLang={to} lang={to} aria-current={to === lang ? "true" : undefined} className={`${looks(to)} no-underline`}>
                {LANG_INFO[to].nativeName}
              </a>
            ) : (
              <button type="submit" name="lang" value={to} lang={to} aria-pressed={to === lang} className={looks(to)}>
                {LANG_INFO[to].nativeName}
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
  if (href) return <div className="flex items-center gap-2">{list}</div>;
  return (
    <form action={setDashboardLanguageAction} className="flex items-center gap-2" data-dashboard-languages>
      {list}
    </form>
  );
}
