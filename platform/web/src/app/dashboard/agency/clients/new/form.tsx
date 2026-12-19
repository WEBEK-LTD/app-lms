"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addAgencyClientAction } from "@/app/actions/agency";
import { useDashT } from "@/components/dashboard-i18n";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { kit } from "@/components/studio-page/classes";
import { initialFormState } from "@/lib/forms";

/** 92.3 The agency adds a client: their name, email, WhatsApp and website. */
export function AddAgencyClientForm() {
  const t = useDashT();
  const [state, action] = useActionState(addAgencyClientAction, initialFormState);
  const v = (name: string) => state.values?.[name] ?? "";
  return (
    <form action={action} className="flex max-w-xl flex-col gap-5" data-agency-add="">
      <FormMessage message={state.message} />
      <Field label={t("agency.name")} name="name" required autoComplete="name" defaultValue={v("name")} error={state.errors?.name} />
      <Field label={t("agency.email")} name="email" type="email" required autoComplete="email" dir="ltr" defaultValue={v("email")} hint={t("agency.emailHint")} error={state.errors?.email} />
      <Field label={t("agency.whatsapp")} name="whatsapp" type="tel" required autoComplete="tel" dir="ltr" defaultValue={v("whatsapp")} hint={t("agency.whatsappHint")} error={state.errors?.whatsapp} />
      <Field label={t("agency.site")} name="siteUrl" type="url" dir="ltr" defaultValue={v("siteUrl")} hint={t("agency.siteHint")} error={state.errors?.siteUrl} />
      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton>{t("agency.addButton")}</SubmitButton>
        <Link href="/dashboard/agency" className={kit.ghost}>
          {t("agency.cancel")}
        </Link>
      </div>
    </form>
  );
}
