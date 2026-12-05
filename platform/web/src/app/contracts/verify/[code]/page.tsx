import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Icon } from "@/components/icon";
import { contractTime } from "@/lib/contracts/pdf";
import { verifySigned } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { dashboardTextFor } from "@/lib/dashboard-lang";
import type { Lang } from "@/i18n/config";

export const metadata: Metadata = { title: "Contract check", robots: { index: false, follow: false }, referrer: "no-referrer" };

/**
 * 252 yallapp.com.tr/contracts/verify/<number>.<version>.<hash start>: what
 * the signed PDF's QR code opens. It confirms that the version was signed
 * on Yallapp, when, and its whole SHA-256, to compare with the one printed
 * on the PDF. No names, emails or IP addresses: anyone holding the PDF can
 * open it. In the contract's language.
 */
export default async function VerifyContractPage({ params }: PageProps<"/contracts/verify/[code]">) {
  const { code } = await params;
  const found = await verifySigned(await getStore(), decodeURIComponent(code).slice(0, 80));
  const { t, lang, dir } = dashboardTextFor(found?.contract.lang ?? "en");
  return (
    <Shell lang={lang} dir={dir}>
      <h1 className="m-0 text-[26px] font-extrabold">{t("contracts.verifyTitle")}</h1>
      {found ? (
        <div data-contract-verified="" className="flex flex-col gap-4">
          <p role="status" className="m-0 flex items-start gap-2 rounded-xl bg-success-bg px-4 py-3 text-[15px] font-semibold text-success">
            <Icon name="verified" size={20} className="mt-0.5 shrink-0" />
            {t("contracts.verifyOk")}
          </p>
          <dl className="m-0 flex flex-col gap-3 text-[15px]">
            <div className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted">{t("contracts.numberLabel")}</dt>
              <dd className="m-0 font-bold" dir="ltr">
                {found.contract.number}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted">{t("contracts.versionOf", { version: found.version.version })}</dt>
              <dd className="m-0">{t("contracts.verifySigned", { date: contractTime(found.signature.signedAt) })}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted">{t("contracts.verifyHash")}</dt>
              <dd className="m-0 font-mono text-[13px] font-bold break-all" dir="ltr">
                {found.version.contentHash}
              </dd>
            </div>
          </dl>
          <p className="m-0 text-sm text-muted">{t("contracts.verifyNote")}</p>
        </div>
      ) : (
        <p role="alert" className="m-0 rounded-xl bg-warn-bg px-4 py-3 text-[15px] font-semibold text-warn">
          {t("contracts.verifyBad")}
        </p>
      )}
    </Shell>
  );
}

function Shell({ lang, dir, children }: { lang: Lang; dir: string; children: ReactNode }) {
  return (
    <AuthShell footer={false} lang={lang}>
      <main lang={lang} dir={dir} className="flex flex-1 items-center justify-center px-4 pt-6 pb-14 sm:px-6">
        <section className="flex w-full max-w-[560px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-9">{children}</section>
      </main>
    </AuthShell>
  );
}
