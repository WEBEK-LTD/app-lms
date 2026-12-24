import { backToAgencyAction } from "@/app/actions/agency-back";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { richText } from "@/i18n/rich";
import type { ClientContext } from "@/lib/auth/session";
import type { DashboardText } from "@/lib/dashboard-lang";

const bold = { b: (chunk: string) => <b>{chunk}</b> };

/**
 * 92.3 The banner an agency's person sees in a client's account they opened
 * from the agency's panel, in the dashboard and, 92.14, in Studio and the app
 * picker: whose account it is, for which agency, that it is recorded with
 * their name, and the way back to the agency.
 */
export function WorkingAsAgency({ context, text, className = "" }: { context: Pick<ClientContext, "agency" | "user">; text: DashboardText; className?: string }) {
  if (!context.agency) return null;
  const { t } = text;
  return (
    <div role="status" data-working-as-agency="" className={`flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0E0D24] px-4 py-3 text-sm text-white ${className}`} style={{ color: "#FFFFFF" }}>
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon name="business_center" size={22} />
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold">{richText(t("agency.banner", { name: context.user.name, agency: context.agency.name }), bold)}</span>
          <span className="text-[13px] opacity-80">{t("agency.bannerNote")}</span>
        </span>
      </span>
      <form action={backToAgencyAction}>
        <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
          {t("agency.back")}
        </SubmitButton>
      </form>
    </div>
  );
}
