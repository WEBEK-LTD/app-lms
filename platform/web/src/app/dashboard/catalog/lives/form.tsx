"use client";

import { useActionState, useState } from "react";
import { addLiveAction, updateLiveAction } from "@/app/actions/lives";
import { useDashT } from "@/components/dashboard-i18n";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { MediaPicker } from "@/components/media-picker";
import { FormActions } from "@/components/page-kit";
import { btn } from "@/components/ui";
import { LIVE_LIMITS, parseLiveLink } from "@/lib/catalog/live-links";
import { initialFormState } from "@/lib/forms";
import { ProductPicker, type ProductChoice } from "../../selling/pickers";

/**
 * 289.17 Adding or changing a live: its title, the link to the video on
 * YouTube or Facebook (which one shows as the owner pastes it), when it
 * starts in the app's time zone, the products it shows (up to 30) and an
 * optional cover from the Media library. Once it is on, its start stays.
 * Under the link: the video must be public and allow embedding, and a full
 * facebook.com link plays best.
 */
export function LiveForm({
  live,
  products,
  zone,
}: {
  live?: { id: number; values: Record<string, string>; started: boolean };
  /** The shop's products to choose from (not its gift add-ons). */
  products: ProductChoice[];
  /** The app's time zone, as the owner reads it. */
  zone: string;
}) {
  const t = useDashT();
  const [state, action] = useActionState(live ? updateLiveAction : addLiveAction, initialFormState);
  const v: Record<string, string | undefined> = { ...(live?.values ?? {}), ...(state.values ?? {}) };
  const e = state.errors ?? {};
  const f = (name: string) => `f-live-${live ? `${live.id}-` : ""}${name}`;
  const [link, setLink] = useState(v.link ?? "");
  const [cover, setCover] = useState(v.cover ?? "");
  const video = link.trim() ? parseLiveLink(link) : null;
  const chosen = new Set((v.productIds ?? "").split(",").filter(Boolean));
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={!live && state.ok ? state.message : "live"} data-live-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {live ? <input type="hidden" name="id" value={live.id} /> : null}
      <Field label={t("lives.title")} id={f("title")} name="title" maxLength={LIVE_LIMITS.titleChars} defaultValue={v.title} hint={t("lives.titleHint")} error={e.title} small />
      <div className="flex flex-col gap-1.5">
        <Field label={t("lives.link")} id={f("link")} name="link" type="url" dir="ltr" inputMode="url" maxLength={LIVE_LIMITS.linkChars} value={link} onChange={(event) => setLink(event.target.value)} hint={t("lives.linkHint")} error={e.link} small />
        {/* Which player the app shows, as soon as the link reads as one. */}
        <span aria-live="polite" className={`inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-semibold ${video ? "bg-midnight text-white" : "bg-line-soft text-muted"}`} data-live-platform={video?.platform ?? ""}>
          <Icon name={video ? "smart_display" : "link"} size={15} />
          {video ? t("lives.linkFound", { platform: video.platform === "youtube" ? "YouTube" : "Facebook" }) : t("lives.linkNotYet")}
        </span>
        <span className="text-[13px] text-muted" data-live-link-note="">
          {t("lives.linkPublic")}
        </span>
        <span className="text-[13px] text-muted">{t("lives.linkFacebook")}</span>
      </div>
      {live?.started ? (
        <p className="m-0 text-[13px] text-muted">{t("lives.startFixed")}</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2" hidden={live?.started}>
        <Field label={t("lives.date")} id={f("date")} name="date" type="date" defaultValue={v.date} error={e.when} small />
        <Field label={t("lives.time")} id={f("time")} name="time" type="time" defaultValue={v.time} hint={t("lives.whenHint", { zone })} small />
      </div>
      <div className="flex flex-col gap-1.5">
        {products.length ? (
          <ProductPicker products={products} chosen={chosen} legend={t("lives.productsLegend")} />
        ) : (
          <Field label={t("lives.productIds")} id={f("ids")} name="productIds" dir="ltr" defaultValue={v.productIds} hint={t("lives.productIdsHint")} small />
        )}
        <FieldError id={`${f("ids")}-error`} error={e.productIds} />
      </div>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1.5 p-0 text-sm font-semibold">{t("lives.cover")}</legend>
        <input type="hidden" name="cover" value={cover} />
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- A picture of the app's Media library.
          <img src={cover} alt={t("lives.coverAlt")} className="aspect-video w-full max-w-[320px] rounded-xl border border-line object-cover" />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <MediaPicker kind="image" share label={t("lives.chooseCover")} onPick={setCover} />
          {cover ? (
            <button type="button" className={`${btn.secondary} h-9 px-3 text-sm`} onClick={() => setCover("")}>
              {t("lives.removeCover")}
            </button>
          ) : null}
        </div>
        <span className="text-[13px] text-muted">{t("lives.coverHint")}</span>
        <FieldError id={`${f("cover")}-error`} error={e.cover} />
      </fieldset>
      <FormActions>
        <SubmitButton className="h-10">{live ? t("lives.save") : t("lives.add")}</SubmitButton>
      </FormActions>
    </form>
  );
}
