"use client";

import { useActionState, type ReactNode } from "react";
import { saveHsAppAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { initialFormState } from "@/lib/forms";
import { SecondAppFields } from "../../delivery/forms";

/** 331.6 The professionals' own app: its name, its icon and its iPhone notifications' file. */
export function ProAppForm({ name, usual, iconUrl, plist, off }: { name: string; usual: string; iconUrl: string | null; plist: "ours" | "saved" | "none"; off: ReactNode | null }) {
  const t = useDashT();
  const [state, save, pending] = useActionState(saveHsAppAction, initialFormState);
  const value = state.values?.proAppName ?? name;
  return (
    <form action={save} className="rl-card p-5 sm:p-6 [&_[data-second-app]]:border-0 [&_[data-second-app]]:pt-0">
      <SecondAppFields
        title={t("homeServices.appTitle")}
        text={t("homeServices.appText", { name: value || usual })}
        off={off}
        before={null}
        name={{ field: "proAppName", label: t("homeServices.appName"), hint: t("homeServices.appNameHint", { name: usual }), value, placeholder: usual }}
        icon={{ field: "proIcon", label: t("homeServices.appIcon"), hint: t("homeServices.appIconHint"), saved: t("homeServices.appIconSaved"), remove: t("homeServices.appIconRemove"), url: iconUrl }}
        plist={plist === "ours" ? null : { field: "proFirebaseIos", label: t("homeServices.appPlist"), hint: t(plist === "saved" ? "homeServices.appPlistSaved" : "homeServices.appPlistHint") }}
        errors={state.errors}
      />
      <p className="mt-5 mb-0 flex items-center gap-3">
        <button type="submit" className="rl-btn" disabled={pending}>
          {t(pending ? "homeServices.saving" : "homeServices.save")}
        </button>
        <span role="status" className="text-[15px] text-(--sp-muted)">
          {state.ok && !pending ? t("homeServices.saved") : ""}
        </span>
      </p>
    </form>
  );
}
