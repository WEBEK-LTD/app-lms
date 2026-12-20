import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setGroupDealActiveAction } from "@/app/actions/groups";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Badge, EmptyState, Notice, PageHeader, ProgressBar, Section, formatDate, formatDateTime } from "@/components/ui";
import { ItemList, ItemRow, Thumb } from "@/components/page-kit";
import { Sheet, SheetButton } from "@/components/page-kit-client";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { groupDealFormValues } from "@/lib/catalog/group-deal-forms";
import { dealLineName, dealOn, dealTarget, groupOpen } from "@/lib/catalog/group-deals";
import { formatCents } from "@/lib/catalog/money";
import { catalogSettings, orderNumber } from "@/lib/catalog/settings";
import { variantsOf } from "@/lib/catalog/variants";
import { getStore } from "@/lib/data";
import type { CatalogOrder, CatalogProduct, HostedUser, StoreGroup, StoreGroupDeal, StoreGroupMember } from "@/lib/data/types";
import { dashboardText } from "@/lib/dashboard-lang";
import { groupDealsOffBy } from "@/lib/selling/store";
import { CatalogTabs } from "../tabs";
import { GroupDealForm, type GroupDealChoice } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("groups.tab") };
}

/** The latest groups shown, with their members and orders. */
const LATEST = 30;

/**
 * 289.16 Store › Group deals (never a restaurant's menu): the deals, each
 * with its open group, added and changed in a Sheet and turned off and on;
 * and the latest groups (open, complete, failed) with their members and
 * their orders.
 */
export default async function GroupDealsPage() {
  const { app } = await requireClient("catalog");
  if (!app || app.connector?.kind !== "catalog" || app.vertical === "restaurant") notFound();
  const { t, lang } = await dashboardText();
  const store = await getStore();
  const now = new Date();
  const currency = catalogSettings(app).currency;
  const [deals, products, groups] = await Promise.all([store.listStoreGroupDeals(app.id), store.listCatalogProducts(app.id), store.listStoreGroups(app.id, { limit: LATEST })]);
  const productOf = new Map(products.map((p) => [p.id, p]));
  const members = await store.listStoreGroupMembers(
    app.id,
    groups.map((g) => g.id),
  );
  const [people, orders] = await Promise.all([
    Promise.all([...new Set(members.map((m) => m.userId))].map((id) => store.getHostedUser(app.id, id))),
    Promise.all(members.filter((m) => m.orderId !== null).map((m) => store.getCatalogOrder(app.id, m.orderId!))),
  ]);
  const customers = new Map(people.filter((u): u is HostedUser => u !== null).map((u) => [u.id, u]));
  const orderOf = new Map(orders.filter((o): o is CatalogOrder => o !== null).map((o) => [o.id, o]));
  const membersOf = new Map<number, StoreGroupMember[]>();
  for (const m of members) membersOf.set(m.groupId, [...(membersOf.get(m.groupId) ?? []), m]);
  const openOf = new Map(groups.filter((g) => groupOpen(g, now)).map((g) => [g.dealId, g]));

  // What a deal can be on: a product (or each of its variants) sold this way, switched off ones too; one deal per product.
  const taken = new Set(deals.map((d) => d.productId));
  const choicesFor = (deal: StoreGroupDeal | null): GroupDealChoice[] =>
    products.flatMap((p) => {
      if (taken.has(p.id) && p.id !== deal?.productId) return [];
      const variants = variantsOf(p);
      const ids = variants ? variants.items.map((v) => v.id) : [null];
      return ids.flatMap((id) => {
        const target = dealTarget({ ...p, active: true }, id);
        return target ? [{ value: id === null ? String(p.id) : `${p.id}:${id}`, label: dealLineName(target), priceCents: target.priceCents }] : [];
      });
    });
  const name = (product: CatalogProduct | undefined, variantId: number | null) => {
    if (!product) return t("groups.productGone");
    const variant = variantsOf(product)?.items.find((v) => v.id === variantId) ?? null;
    return dealLineName({ product, variant });
  };
  const status = (d: StoreGroupDeal) => {
    if (!d.active) return <Badge tone="neutral">{t("groups.off")}</Badge>;
    if (d.endsAt && d.endsAt.getTime() <= now.getTime()) return <Badge tone="neutral">{t("groups.ended")}</Badge>;
    if (d.startsAt && d.startsAt.getTime() > now.getTime()) return <Badge tone="info">{t("groups.scheduled", { date: formatDate(d.startsAt, lang) })}</Badge>;
    return dealOn(d, now) ? <Badge tone="success">{t("groups.live")}</Badge> : null;
  };
  const terms = (d: StoreGroupDeal) => {
    const product = productOf.get(d.productId);
    const target = product ? dealTarget({ ...product, active: true }, d.variantId) : null;
    const regular = target?.priceCents ?? product?.priceCents ?? null;
    const length = d.hours % 24 === 0 ? t("groups.days", { count: d.hours / 24 }) : t("groups.hours", { count: d.hours });
    return [
      regular !== null ? t("groups.terms", { price: formatCents(d.priceCents, currency, lang), regular: formatCents(regular, currency, lang), size: d.size }) : formatCents(d.priceCents, currency, lang),
      length,
      d.endsAt ? t("groups.until", { date: formatDate(d.endsAt, lang) }) : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const groupStatus = (g: StoreGroup) => {
    if (groupOpen(g, now)) return <Badge tone="info">{t("groups.statusOpen")}</Badge>;
    if (g.status === "complete") return <Badge tone="success">{t("groups.statusComplete")}</Badge>;
    // Ended before its time: the owner turned its deal off.
    if (g.status === "failed" && g.closedAt && g.closedAt.getTime() < g.endsAt.getTime()) return <Badge tone="neutral">{t("groups.statusEnded")}</Badge>;
    return <Badge tone="warn">{t("groups.statusFailed")}</Badge>;
  };
  const memberState = (m: StoreGroupMember) => {
    if (m.outcome === "out_of_stock") return { tone: "warn" as const, text: t("groups.soldOut") };
    if (m.outcome === "unavailable") return { tone: "warn" as const, text: t("groups.unavailable") };
    const order = m.orderId !== null ? orderOf.get(m.orderId) : undefined;
    if (!order) return { tone: "neutral" as const, text: t("groups.waiting") };
    const number = orderNumber(order);
    if (order.status === "pending") return { tone: "info" as const, text: t("groups.orderPending", { number }) };
    if (order.status === "processing" || order.status === "completed") return { tone: "success" as const, text: t("groups.orderPaid", { number }) };
    if (order.status === "cancelled") return { tone: "neutral" as const, text: t("groups.orderCancelled", { number }) };
    if (order.status === "refunded") return { tone: "neutral" as const, text: t("groups.orderRefunded", { number }) };
    return { tone: "neutral" as const, text: t("groups.orderOther", { number }) };
  };
  const has = deals.length > 0;
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t("groups.tab")} description={t("groups.intro")} />
      <CatalogTabs app={app} />
      {/* Why the app doesn't offer them (a restaurant has no Group deals tab). */}
      {groupDealsOffBy(app) === "gift" ? (
        <Notice tone="warn" icon="visibility_off">
          <span data-group-deals-off="gift">{t("groups.giftCheckout")}</span>
        </Notice>
      ) : null}
      <Section
        titleId="h-group-deals"
        title={t("groups.tab")}
        actions={
          has ? (
            <SheetButton target="new-group-deal" variant="secondary" className="h-10">
              {t("groups.add")}
            </SheetButton>
          ) : null
        }
        flush
      >
        {has ? (
          <ItemList>
            {deals.map((d) => {
              const product = productOf.get(d.productId);
              const open = openOf.get(d.id);
              return (
                <ItemRow
                  key={d.id}
                  data-group-deal={d.id}
                  media={<Thumb src={product?.imageAssetIds[0] ? assetUrl(product.imageAssetIds[0]) : null} icon="groups" shape="square" tint={d.id} />}
                  title={<bdi>{name(product, d.variantId)}</bdi>}
                  badges={status(d)}
                  meta={terms(d)}
                  extra={
                    open ? (
                      <span className="flex min-w-[220px] flex-1 flex-col gap-1.5" data-open-group={open.id}>
                        <span>
                          {t("groups.openGroup", { members: open.memberCount, size: open.size })} · {t("groups.openEnds", { date: formatDateTime(open.endsAt, lang) })}
                        </span>
                        <ProgressBar value={open.memberCount} max={open.size} label={t("groups.openGroup", { members: open.memberCount, size: open.size })} />
                      </span>
                    ) : null
                  }
                  actions={
                    <>
                      <SheetButton target={`group-deal-${d.id}`} variant="secondary" className="h-9 px-3.5 text-sm">
                        {t("groups.edit")}
                      </SheetButton>
                      <form action={setGroupDealActiveAction}>
                        <input type="hidden" name="id" value={d.id} />
                        {d.active ? null : <input type="hidden" name="active" value="on" />}
                        <SubmitButton variant="secondary" className="h-9 px-3.5 text-sm">
                          {d.active ? t("groups.turnOff") : t("groups.turnOn")}
                        </SubmitButton>
                      </form>
                    </>
                  }
                />
              );
            })}
          </ItemList>
        ) : (
          <div className="p-5 sm:p-6">
            <EmptyState icon="groups" title={t("groups.none")}>
              {t("groups.noneText")}
            </EmptyState>
          </div>
        )}
        {/* How a group goes, in four lines. */}
        <div className="border-t border-line px-5 py-4 sm:px-6">
          <p className="m-0 text-sm font-semibold">{t("groups.rulesTitle")}</p>
          <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[13px] text-muted">
            {[t("groups.ruleJoin"), t("groups.rulePay"), t("groups.ruleFail"), t("groups.rulePrice"), t("groups.turnOffHint")].map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <Icon name="check" size={16} className="mt-0.5 shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Sheet id="new-group-deal" inline={!has} title={t("groups.add")} description={t("groups.addHint")}>
        <GroupDealForm choices={choicesFor(null)} currency={currency} />
      </Sheet>
      {deals.map((d) => (
        <Sheet key={d.id} id={`group-deal-${d.id}`} title={name(productOf.get(d.productId), d.variantId)}>
          <GroupDealForm deal={{ id: d.id, values: groupDealFormValues(d, currency) }} choices={choicesFor(d)} currency={currency} />
        </Sheet>
      ))}

      <Section titleId="h-groups" title={t("groups.groups")} description={t("groups.groupsIntro")} flush>
        {groups.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="groups" title={t("groups.groupsNone")}>
              {t("groups.groupsNoneText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {groups.map((g, i) => (
              <ItemRow
                key={g.id}
                data-group={g.id}
                media={<Thumb icon="groups" shape="square" tint={i} />}
                title={<bdi>{name(productOf.get(g.productId), g.variantId)}</bdi>}
                badges={groupStatus(g)}
                meta={[
                  t("groups.groupMeta", { members: g.memberCount, size: g.size, price: formatCents(g.priceCents, currency, lang) }),
                  t("groups.startedOn", { date: formatDateTime(g.startedAt, lang) }),
                  groupOpen(g, now) ? t("groups.openEnds", { date: formatDateTime(g.endsAt, lang) }) : t("groups.closedOn", { date: formatDateTime(g.closedAt ?? g.endsAt, lang) }),
                ].join(" · ")}
                extra={
                  membersOf.get(g.id)?.length
                    ? membersOf.get(g.id)!.map((m) => {
                        const state = memberState(m);
                        return (
                          <span key={m.id} className="inline-flex flex-wrap items-center gap-1.5" data-member={m.id}>
                            <bdi className="font-semibold text-ink-2">{t("groups.member", { name: customers.get(m.userId)?.name ?? t("groups.customerGone"), quantity: m.quantity })}</bdi>
                            <Badge tone={state.tone}>{state.text}</Badge>
                          </span>
                        );
                      })
                    : null
                }
              />
            ))}
          </ItemList>
        )}
      </Section>
    </div>
  );
}
