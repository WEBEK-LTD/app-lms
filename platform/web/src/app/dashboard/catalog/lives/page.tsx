import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteLiveAction, endLiveAction, pinLiveAction } from "@/app/actions/lives";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { ItemList, ItemRow, Stat, StatRow, Thumb } from "@/components/page-kit";
import { Sheet, SheetButton } from "@/components/page-kit-client";
import { Badge, EmptyState, Notice, PageHeader, Section, formatDateTime } from "@/components/ui";
import { appZone, zoneLabel } from "@/lib/analytics/zone";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { liveFormValues, liveStatus, liveEndsAt } from "@/lib/catalog/lives";
import { formatCents } from "@/lib/catalog/money";
import { catalogSettings } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import type { CatalogProduct, StoreLive } from "@/lib/data/types";
import { dashboardText } from "@/lib/dashboard-lang";
import { appUrl } from "@/lib/env";
import { mediaLink } from "@/lib/media/files";
import { CatalogTabs } from "../tabs";
import { LiveForm } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("lives.tab") };
}

/** The ended lives the page lists, the latest first. */
const PAST = 20;

/**
 * 289.17 Store › Live: the live on now with its controls (the product shown
 * now, End), the upcoming lives with how many customers asked to be
 * reminded, the past ones, and the form in a Sheet.
 */
export default async function LivesPage() {
  const { app } = await requireClient("catalog");
  if (!app || app.connector?.kind !== "catalog") notFound();
  const { t, lang } = await dashboardText();
  const store = await getStore();
  const now = new Date();
  const [lives, products, zone] = await Promise.all([store.listStoreLives(app.id), store.listCatalogProducts(app.id), appZone(store, app)]);
  const reminders = await store.countStoreLiveReminders(
    app.id,
    lives.filter((l) => liveStatus(l, now) !== "ended").map((l) => l.id),
  );
  const of = (status: ReturnType<typeof liveStatus>) => lives.filter((l) => liveStatus(l, now) === status);
  const on = of("live").sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());
  const upcoming = of("scheduled").sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const past = of("ended")
    .sort((a, b) => liveEndsAt(b).getTime() - liveEndsAt(a).getTime())
    .slice(0, PAST);
  const currency = catalogSettings(app).currency;
  const imageOf = (p: CatalogProduct) => (p.imageAssetIds[0] ? assetUrl(p.imageAssetIds[0]) : null);
  const priceOf = (p: CatalogProduct) => formatCents(p.salePriceCents ?? p.priceCents, currency, lang);
  // The products to choose from, with their pictures and prices (never a gift add-on).
  const choices = products.filter((p) => !p.addon).map((p) => ({ id: p.id, name: p.name, image: imageOf(p), price: priceOf(p) }));
  const productById = new Map(products.map((p) => [p.id, p]));
  const coverOf = (l: StoreLive) => (l.coverMediaId ? mediaLink(appUrl(), l.coverMediaId) : null);
  const platform = (l: StoreLive) => (l.platform === "youtube" ? "YouTube" : "Facebook");
  const when = (date: Date) => formatDateTime(date, lang, zone);
  const asked = (l: StoreLive) => reminders[l.id] ?? 0;
  const totalAsked = upcoming.reduce((n, l) => n + asked(l), 0);
  const editable = [...on, ...upcoming];
  const has = lives.length > 0;
  const remove = (l: StoreLive) => (
    <form action={deleteLiveAction}>
      <input type="hidden" name="id" value={l.id} />
      <SubmitButton variant="danger" className="h-9 px-3.5 text-sm">
        {t("common.delete")}
      </SubmitButton>
    </form>
  );
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("lives.tab")}
        description={t("lives.intro")}
        actions={
          has ? (
            <SheetButton target="new-live" className="h-10">
              {t("lives.add")}
            </SheetButton>
          ) : null
        }
      />
      <CatalogTabs app={app} />
      <StatRow label={t("lives.tab")}>
        <Stat icon="sensors" tone={on.length ? "success" : "neutral"} label={t("lives.statLive")} value={on.length} />
        <Stat icon="schedule" label={t("lives.statUpcoming")} value={upcoming.length} />
        <Stat icon="notifications" tone="accent" label={t("lives.statReminders")} value={totalAsked} />
      </StatRow>
      <Notice tone="info" icon="info">
        {t("lives.studioHint")}
      </Notice>

      {on.map((l) => {
        const shown = l.productIds.map((id) => ({ id, product: productById.get(id) ?? null }));
        return (
          <Section key={l.id} titleId={`h-live-${l.id}`} title={<bdi>{l.title}</bdi>} description={t("lives.controlHint")} flush>
            <div data-live-control={l.id} className="flex flex-col">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line-soft px-5 py-3.5 sm:px-6">
                {/* "On now": a small red dot, still. */}
                <span className="inline-flex items-center gap-2 rounded-xl bg-danger-bg px-2.5 py-1 text-xs font-bold text-danger">
                  <span aria-hidden="true" className="size-2 rounded-full bg-danger" />
                  {t("lives.control")}
                </span>
                <span className="text-[13px] text-muted">{[t("lives.started", { date: when(l.startsAt) }), platform(l)].join(" · ")}</span>
                <a href={l.videoUrl} target="_blank" rel="noopener noreferrer" className="ms-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-midnight">
                  <Icon name="open_in_new" size={16} />
                  {t("lives.watch")}
                </a>
              </div>
              {shown.length === 0 ? (
                <p className="m-0 px-5 py-4 text-sm text-muted sm:px-6">{t("lives.noProducts")}</p>
              ) : (
                <ItemList>
                  {shown.map(({ id, product }, i) => {
                    const pinned = l.pinnedProductId === id;
                    const name = product?.name ?? t("lives.productGone");
                    return (
                      <ItemRow
                        key={id}
                        data-live-product={id}
                        media={<Thumb src={product ? imageOf(product) : null} icon="inventory_2" shape="square" tint={i} />}
                        title={<bdi>{name}</bdi>}
                        badges={pinned ? <Badge tone="success">{t("lives.nowShowing")}</Badge> : null}
                        meta={product ? priceOf(product) : null}
                        actions={
                          <form action={pinLiveAction}>
                            <input type="hidden" name="id" value={l.id} />
                            <input type="hidden" name="productId" value={pinned ? "" : id} />
                            {pinned ? (
                              <SubmitButton variant="secondary" className="h-9 px-3.5 text-sm">
                                {t("lives.stopShowing")}
                              </SubmitButton>
                            ) : (
                              <SubmitButton variant="pill" className="h-9" disabled={!product}>
                                <Icon name="push_pin" size={16} />
                                <span className="sr-only">{t("lives.showNowLabel", { name })}</span>
                                <span aria-hidden="true">{t("lives.showNow")}</span>
                              </SubmitButton>
                            )}
                          </form>
                        }
                      />
                    );
                  })}
                </ItemList>
              )}
              <div className="flex flex-wrap items-center gap-3 border-t border-line-soft px-5 py-4 sm:px-6">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[13px] text-muted">{t("lives.endHint")}</span>
                </span>
                <SheetButton target={`live-${l.id}`} variant="secondary" icon="edit" className="h-9 px-3.5 text-sm">
                  {t("lives.edit")}
                </SheetButton>
                <form action={endLiveAction}>
                  <input type="hidden" name="id" value={l.id} />
                  <SubmitButton variant="danger" className="h-9 px-3.5 text-sm">
                    {t("lives.end")}
                  </SubmitButton>
                </form>
              </div>
            </div>
          </Section>
        );
      })}

      <Section titleId="h-lives-upcoming" title={t("lives.upcoming")} flush>
        {upcoming.length ? (
          <ItemList>
            {upcoming.map((l, i) => (
              <ItemRow
                key={l.id}
                data-live={l.id}
                media={<Thumb src={coverOf(l)} icon="live_tv" shape="wide" tint={i + 1} />}
                title={<bdi>{l.title}</bdi>}
                badges={<Badge tone="info">{t("lives.statusScheduled")}</Badge>}
                meta={[t("lives.starts", { date: when(l.startsAt) }), platform(l), t("lives.products", { count: l.productIds.length })].join(" · ")}
                extra={
                  <span className="inline-flex items-center gap-1.5" data-live-reminders={asked(l)}>
                    <Icon name="notifications" size={15} />
                    {t("lives.reminders", { count: asked(l) })}
                  </span>
                }
                actions={
                  <>
                    <SheetButton target={`live-${l.id}`} variant="secondary" icon="edit" className="h-9 px-3.5 text-sm">
                      {t("lives.edit")}
                    </SheetButton>
                    <form action={endLiveAction}>
                      <input type="hidden" name="id" value={l.id} />
                      <SubmitButton variant="secondary" className="h-9 px-3.5 text-sm">
                        {t("lives.cancel")}
                      </SubmitButton>
                    </form>
                    {remove(l)}
                  </>
                }
              />
            ))}
          </ItemList>
        ) : (
          <div className="p-5 sm:p-6">
            <EmptyState icon="live_tv" title={t("lives.none")}>
              {t("lives.noneText")}
            </EmptyState>
          </div>
        )}
      </Section>

      {past.length ? (
        <Section titleId="h-lives-past" title={t("lives.past")} flush>
          <ItemList>
            {past.map((l, i) => (
              <ItemRow
                key={l.id}
                data-live={l.id}
                media={<Thumb src={coverOf(l)} icon="live_tv" shape="wide" tint={i} />}
                title={<bdi>{l.title}</bdi>}
                badges={<Badge tone="neutral">{t("lives.statusEnded")}</Badge>}
                meta={[t("lives.started", { date: when(l.startsAt) }), platform(l), t("lives.products", { count: l.productIds.length })].join(" · ")}
                actions={remove(l)}
              />
            ))}
          </ItemList>
        </Section>
      ) : null}

      <Sheet id="new-live" inline={!has} title={t("lives.add")} description={t("lives.addHint")}>
        <LiveForm products={choices} zone={zoneLabel(zone, now)} />
      </Sheet>
      {editable.map((l) => (
        <Sheet key={l.id} id={`live-${l.id}`} title={l.title}>
          <LiveForm live={{ id: l.id, values: liveFormValues(l, zone, appUrl()), started: liveStatus(l, now) === "live" }} products={choices} zone={zoneLabel(zone, now)} />
        </Sheet>
      ))}
    </div>
  );
}
