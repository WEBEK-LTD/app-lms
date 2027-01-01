import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { formatDate } from "@/components/ui";
import { kit, KitStatus } from "@/components/studio-page";
import type { PluginRelease } from "@/lib/data/types";
import type { DashboardText } from "@/lib/dashboard-lang";
import { isWebsite } from "@/lib/yalla/templates";
import { megabytes, type ShelfProduct } from "@/lib/yalla/shelf";

/** The card's one big button: the download, or buying. */
export const cardButton = {
  main: "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[13px] bg-(--sp-ink) px-5 text-base font-bold text-(--sp-surface) no-underline transition-opacity hover:text-(--sp-surface) hover:opacity-90",
  buy: "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[13px] border-[1.5px] border-(--sp-ink) px-5 text-base font-bold text-(--sp-ink) no-underline transition-colors hover:bg-(--sp-soft) hover:text-(--sp-ink)",
};

/**
 * 321 One of our WordPress products on Dashboard › Plugins & themes: its
 * name and state, what it does, its newest version, its code or its price
 * (`panel`), the one thing to do (`action`), how to install it and what's
 * new. A theme with a picture lies beside it on wide screens.
 */
export function ProductCard({
  shelf,
  state,
  release,
  panel,
  action,
  more,
  text,
  ...data
}: {
  shelf: ShelfProduct;
  state: { tone: "success" | "neutral" | "warn" | "info"; words: string } | null;
  release: PluginRelease | null;
  panel: ReactNode;
  action: ReactNode;
  more?: ReactNode;
  text: DashboardText;
} & { [key: `data-${string}`]: string | undefined }) {
  const { t, lang } = text;
  const theme = shelf.kind === "theme";
  const steps = isWebsite(shelf.product) ? [t("yalla.stepUnzip"), t("yalla.stepPutOnline"), t(shelf.enterCode)] : [t("yalla.stepDownload"), t(theme ? "yalla.stepUploadTheme" : "yalla.stepUploadPlugin"), t(shelf.enterCode)];
  const summary = "flex min-h-11 cursor-pointer list-none items-center gap-1 text-[13.5px] font-semibold text-(--sp-muted) hover:text-(--sp-ink) [&::-webkit-details-marker]:hidden";
  const chevron = <Icon name="expand_more" size={18} className="shrink-0 transition-transform duration-200 group-open:rotate-180" />;
  return (
    <article {...data} data-product={shelf.product} className={`${kit.card} flex min-w-0 flex-col overflow-hidden ${shelf.picture ? "md:flex-row" : ""}`}>
      {shelf.picture ? (
        <div className="relative h-48 shrink-0 overflow-hidden bg-(--sp-tile) md:h-auto md:w-[40%]">
          {/* eslint-disable-next-line @next/next/no-img-element -- A small static picture. */}
          <img src={shelf.picture} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[left_center]" />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5 pb-2">
        <div className="flex items-center gap-3.5">
          {shelf.picture ? null : (
            <span aria-hidden="true" className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[15px] bg-(--sp-tile) text-(--sp-ink)">
              <Icon name={shelf.icon} size={26} />
            </span>
          )}
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <h3 className="m-0 text-[17px] leading-snug font-extrabold break-words text-(--sp-ink)">{t(shelf.name)}</h3>
            {state ? <KitStatus tone={state.tone}>{state.words}</KitStatus> : null}
          </div>
        </div>
        <p className="m-0 text-sm leading-relaxed text-(--sp-ink-2)">{t(shelf.text)}</p>
        <p className="m-0 flex flex-wrap gap-x-3.5 gap-y-0.5 text-[12.5px] text-(--sp-muted)">
          {release ? (
            <>
              <span>{t("yalla.version", { version: `⁦${release.version}⁩` })}</span>
              <span>{formatDate(release.createdAt, lang)}</span>
              <span>{t("yalla.megabytes", { size: `⁦${megabytes(release.size)}⁩` })}</span>
            </>
          ) : (
            t("yalla.noRelease")
          )}
        </p>
        {panel ? <div className="flex min-h-[68px] flex-col justify-center gap-1 rounded-xl bg-(--sp-soft) px-3.5 py-2.5">{panel}</div> : null}
        <div className="mt-auto flex flex-col gap-2">
          {action}
          {more}
        </div>
        <div className="flex flex-col border-t border-(--sp-line)">
          <details className="group">
            <summary className={summary}>
              {chevron}
              {t("yalla.howToInstall")}
            </summary>
            <ol className="m-0 flex list-none flex-col gap-2 p-0 pb-3">
              {steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-(--sp-ink)">
                  <span aria-hidden="true" className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] bg-(--sp-tile) text-xs font-bold">
                    {text.num(i + 1)}
                  </span>
                  <span className="min-w-0">{step}</span>
                </li>
              ))}
            </ol>
          </details>
          {release?.changelog.trim() ? (
            <details className="group border-t border-(--sp-line)">
              <summary className={summary}>
                {chevron}
                {t("yalla.changelog")}
              </summary>
              <p dir="ltr" className="m-0 pb-3 text-[13px] leading-relaxed whitespace-pre-wrap text-(--sp-ink)">
                {release.changelog.slice(0, 2000)}
              </p>
            </details>
          ) : null}
        </div>
      </div>
    </article>
  );
}
