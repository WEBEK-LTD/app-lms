import { deleteOfferAction, setOfferActiveAction } from "@/app/actions/catalog";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Badge, EmptyState, Section, formatDate } from "@/components/ui";
import { ItemList, ItemRow, Thumb } from "@/components/page-kit";
import { Sheet, SheetButton } from "@/components/page-kit-client";
import { offerFormValues, offerLabel, offerOn } from "@/lib/catalog/offers";
import type { StoreOffer } from "@/lib/data/types";
import { dashboardText } from "@/lib/dashboard-lang";
import type { ProductChoice } from "../selling/pickers";
import { OfferForm } from "./offer-form";

/**
 * 289.14 The shop's "Buy X, get Y" offers: each with its badge as the app
 * shows it, what it applies to and when; added and changed in a Sheet,
 * turned off and on, deleted.
 */
export async function OffersPanel({ offers, products, categories, now }: { offers: StoreOffer[]; products: ProductChoice[]; categories: { id: number; name: string }[]; now: Date }) {
  const { t, lang } = await dashboardText();
  const has = offers.length > 0;
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const status = (o: StoreOffer) => {
    if (!o.active) return <Badge tone="neutral">{t("offers.off")}</Badge>;
    if (o.endsAt && o.endsAt.getTime() <= now.getTime()) return <Badge tone="neutral">{t("offers.ended")}</Badge>;
    if (o.startsAt && o.startsAt.getTime() > now.getTime()) return <Badge tone="info">{t("offers.scheduled", { date: formatDate(o.startsAt, lang) })}</Badge>;
    return offerOn(o, now) ? <Badge tone="success">{t("offers.live")}</Badge> : null;
  };
  const appliesTo = (o: StoreOffer) =>
    o.scope === "all" ? t("offers.onAll") : o.scope === "category" ? (o.categoryId !== null && categoryName.has(o.categoryId) ? t("offers.onCategory", { name: categoryName.get(o.categoryId)! }) : t("offers.onCategoryGone")) : t("offers.onProducts", { count: o.productIds.length });
  return (
    <>
      <Section
        titleId="h-offers"
        title={t("offers.tab")}
        description={t("offers.intro")}
        actions={
          has ? (
            <SheetButton target="new-offer" variant="secondary" className="h-10">
              {t("offers.add")}
            </SheetButton>
          ) : null
        }
        flush
      >
        {has ? (
          <ItemList>
            {offers.map((o, i) => (
              <ItemRow
                key={o.id}
                data-offer={o.id}
                media={<Thumb icon="redeem" shape="square" tint={i + 1} />}
                title={<bdi>{offerLabel(o, lang)}</bdi>}
                badges={status(o)}
                meta={[appliesTo(o), o.endsAt ? t("offers.until", { date: formatDate(o.endsAt, lang) }) : null].filter(Boolean).join(" · ")}
                actions={
                  <>
                    <SheetButton target={`offer-${o.id}`} variant="secondary" className="h-9 px-3.5 text-sm">
                      {t("offers.edit")}
                    </SheetButton>
                    <form action={setOfferActiveAction}>
                      <input type="hidden" name="id" value={o.id} />
                      {o.active ? null : <input type="hidden" name="active" value="on" />}
                      <SubmitButton variant="secondary" className="h-9 px-3.5 text-sm">
                        {o.active ? t("offers.turnOff") : t("offers.turnOn")}
                      </SubmitButton>
                    </form>
                    <form action={deleteOfferAction}>
                      <input type="hidden" name="id" value={o.id} />
                      <SubmitButton variant="danger" className="h-9 px-3.5 text-sm">
                        {t("common.delete")}
                      </SubmitButton>
                    </form>
                  </>
                }
              />
            ))}
          </ItemList>
        ) : (
          <div className="p-5 sm:p-6">
            <EmptyState icon="redeem" title={t("offers.none")}>
              {t("offers.noneText")}
            </EmptyState>
          </div>
        )}
        {/* How the cart applies them, in three lines. */}
        <div className="border-t border-line px-5 py-4 sm:px-6">
          <p className="m-0 text-sm font-semibold">{t("offers.rulesTitle")}</p>
          <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[13px] text-muted">
            {[t("offers.ruleCheapest"), t("offers.ruleBest"), t("offers.ruleCoupon")].map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <Icon name="check" size={16} className="mt-0.5 shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Sheet id="new-offer" inline={!has} title={t("offers.add")} description={t("offers.addHint")}>
        <OfferForm products={products} categories={categories} />
      </Sheet>
      {offers.map((o) => (
        <Sheet key={o.id} id={`offer-${o.id}`} title={offerLabel(o, lang)}>
          <OfferForm offer={{ id: o.id, values: offerFormValues(o) }} products={products} categories={categories} />
        </Sheet>
      ))}
    </>
  );
}
