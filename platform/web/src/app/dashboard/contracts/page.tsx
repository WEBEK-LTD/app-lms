import type { Metadata } from "next";
import { emailContractLinkAction } from "@/app/actions/contracts";
import { ContractText } from "@/components/contract-text";
import { Icon } from "@/components/icon";
import { KitCallout, KitEmpty, KitHeader, KitPage, KitSection, KitStatus, kit } from "@/components/studio-page";
import { requireClient } from "@/lib/auth/session";
import { contractsOfAccount } from "@/lib/contracts/account";
import { contractTime } from "@/lib/contracts/pdf";
import { maskEmail } from "@/lib/contracts/service";
import type { ContractStatus } from "@/lib/contracts/types";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";

export async function generateMetadata(): Promise<Metadata> {
  await requireClient("billing");
  return { title: (await dashboardText()).t("contracts.title") };
}

const TONE: Record<ContractStatus, "success" | "warn" | "danger" | "info" | "neutral"> = { draft: "neutral", sent: "warn", opened: "warn", signed: "success", new_version: "warn", cancelled: "neutral" };

/**
 * 252 Dashboard › Contracts: the account's contracts with Yallapp, to read
 * and download only. A contract waiting for a signature is signed from the
 * emailed link (the account owner can have it emailed again); every signed
 * version stays here as its PDF. Nothing here changes a contract.
 */
export default async function ContractsPage({ searchParams }: PageProps<"/dashboard/contracts">) {
  const context = await requireClient("billing");
  const { t, lang } = await dashboardText();
  const query = await searchParams;
  const store = await getStore();
  const contracts = await contractsOfAccount(store, context.client.id, context.user);
  const details = await Promise.all(
    contracts.map(async (c) => {
      const [versions, signatures] = await Promise.all([store.listContractVersions(c.id), store.listContractSignatures(c.id)]);
      return { contract: c, versions, signatures };
    }),
  );
  return (
    <KitPage>
      <KitHeader icon="signature" title={t("contracts.title")} description={t("contracts.description")} help={t("contracts.readOnly")} helpLabel={t("studioPage.help")} />
      {query.link === "sent" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("contracts.linkSent")}
        </KitCallout>
      ) : null}
      {query.link === "limit" ? (
        <KitCallout tone="warn" icon="schedule" role="alert">
          {t("contracts.linkLimit")}
        </KitCallout>
      ) : null}
      {query.link === "none" ? (
        <KitCallout icon="info" role="status">
          {t("contracts.linkNone")}
        </KitCallout>
      ) : null}
      {details.length === 0 ? (
        <KitSection title={t("contracts.title")} titleId="h-contracts" flush>
          <KitEmpty icon="signature" title={t("contracts.empty")}>
            {t("contracts.emptyText")}
          </KitEmpty>
        </KitSection>
      ) : (
        details.map(({ contract, versions, signatures }) => {
          const latest = versions.filter((v) => v.sentAt !== null).at(-1)!;
          const waiting = !contract.cancelledAt && (latest.status === "sent" || latest.status === "opened");
          const signed = [...versions].reverse().filter((v) => v.status === "signed");
          return (
            <KitSection
              key={contract.id}
              data-dashboard-contract={contract.number}
              title={latest.title}
              titleId={`h-c-${contract.id}`}
              description={`${t("contracts.number", { number: contract.number })} · ${t("contracts.versionOf", { version: latest.version })}`}
              actions={<KitStatus tone={TONE[contract.status]}>{t(`contracts.status.${contract.status}`)}</KitStatus>}
            >
              {waiting ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="m-0 text-[14.5px]">{t("contracts.waiting", { version: latest.version, email: maskEmail(contract.recipientEmail) })}</p>
                  <form action={emailContractLinkAction}>
                    <input type="hidden" name="id" value={contract.id} />
                    <button type="submit" className={kit.row}>
                      <Icon name="mail" size={17} />
                      {t("contracts.emailLink")}
                    </button>
                  </form>
                </div>
              ) : null}
              {signed.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label={t("contracts.earlier")}>
                  {signed.map((v) => {
                    const s = signatures.find((x) => x.versionId === v.id);
                    return (
                      <li key={v.id} className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[14px]">{t("contracts.downloadVersion", { version: v.version, date: s ? contractTime(s.signedAt) : "" })}</span>
                        <a href={`/api/dashboard/contracts/${contract.id}/pdf?version=${v.version}`} className={kit.row}>
                          <Icon name="download" size={17} />
                          {t("contracts.download")}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              <details className="rounded-[12px] border border-(--sp-line) px-4 py-3">
                <summary className="cursor-pointer text-sm font-bold">{t("contracts.readVersion", { version: latest.version })}</summary>
                <div className="pt-3">
                  <ContractText body={latest.body} lang={contract.lang} />
                </div>
              </details>
            </KitSection>
          );
        })
      )}
      <p className="m-0 text-[13px] text-(--sp-muted)" lang={lang}>
        {t("contracts.readOnly")}
      </p>
    </KitPage>
  );
}
