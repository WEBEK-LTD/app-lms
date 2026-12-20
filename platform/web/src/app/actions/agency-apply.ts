"use server";

import { applicationMailValues, submitAgencyApplication, typedValues, type ApplyState } from "@/lib/agencies/apply";
import { requestIp } from "@/lib/auth/session";
import { getContact } from "@/lib/contact";
import { getStore } from "@/lib/data";
import { sendTemplate } from "@/lib/email/send";
import { appUrl } from "@/lib/env";

/**
 * 92.11 The resellers page's form (/resellers, /ar/resellers, /tr/resellers):
 * an agency applies to resell Yallapp. The application is kept for our team
 * (Admin › Agencies › Applications), which is emailed at Yallapp's contact
 * address (Settings), in English. The page words the answer in its language
 * (its hidden `lang`).
 */
export async function agencyApplyAction(previous: ApplyState, formData: FormData): Promise<ApplyState> {
  const round = (typeof previous?.round === "number" ? previous.round : 0) + 1;
  const form = Object.fromEntries([...formData.entries()].filter(([, value]) => typeof value === "string"));
  const lang = typeof form.lang === "string" ? form.lang : "en";
  const result = await submitAgencyApplication(
    {
      store: await getStore(),
      now: new Date(),
      ip: await requestIp(),
      notify: async (application) => {
        await sendTemplate("agency_application", (await getContact()).email, applicationMailValues(application, appUrl()), { lang: "en" });
      },
    },
    form,
    lang,
  );
  if (result.ok) return { ok: true, round };
  return { ok: false, ...(result.errors ? { errors: result.errors } : {}), ...(result.error ? { error: result.error } : {}), values: typedValues(form), round };
}
