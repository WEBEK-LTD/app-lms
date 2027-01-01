import { isLifetimeEnd } from "@/lib/billing/periods";
import Link from "@/app/admin/link";
import {
  manageClientAction,
  regenerateKeyAction,
  reinstateClientAction,
  releaseClientSiteAction,
  setHostedApiAction,
  suspendClientAction,
} from "@/app/actions/admin";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Badge, formatDate, formatDateTime } from "@/components/ui";
import { shownLicenseKey } from "@/lib/admin/clients";
import { contentSource } from "@/lib/admin/labels";
import { appLabel } from "@/lib/app/label";
import { SETUP_STEPS, stepStatus } from "@/lib/app/setup";
import { getStore } from "@/lib/data";
import type { ClientRow } from "@/lib/data/store";
import { encryptionKey } from "@/lib/env";
import { ACCOUNT_STATE_LABEL, appState, clientAccountState, type AccountState } from "@/lib/license/status";
import { planName, planNamesOf, plansShown } from "@/lib/plans";
import { ActivateForm, ClientDetailsForm } from "../forms";
import { contractTick } from "@/lib/contracts/auto";
import { countryOptions } from "@/lib/account/country";
import { getPlans, platformSetting } from "@/lib/settings/platform";
import { PaymentState } from "../payments/state";
import { formatAmount } from "@/lib/billing/prices";

/**
 * The side panel of Admin › Clients (`?client=<id>`): activate, renew or
 * manage one client without leaving the list.
 */

function stateTone(state: AccountState) {
  return state === "active" ? "success" : state === "pending" ? "warn" : "danger";
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The account's state, from every app's license. */
function rowState(row: ClientRow, now: Date): AccountState {
  return clientAccountState(row.client, row.apps.flatMap((e) => (e.license ? [e.license] : [])), now);
}

export async function ClientPanel({ row, now, may }: { row: ClientRow; now: Date; may: { license: boolean; suspend: boolean; edit: boolean } }) {
  const { client, user } = row;
  // With one app (or none yet) the panel handles its plan; several apps are each handled on the client's page.
  const several = row.apps.filter((e) => e.app).length > 1;
  const only = several ? null : (row.apps[0] ?? null);
  const app = only?.app ?? null;
  const license = only?.license ?? null;
  const activation = only?.activation ?? null;
  const state = several ? rowState(row, now) : appState(client, license, now);
  const store = await getStore();
  const plans = await getPlans(store);
  const payments = await store.listPlanPayments({ clientId: client.id, limit: 5 });
  const steps = stepStatus(app, license?.plan ?? null);
  const stepsDone = SETUP_STEPS.filter((s) => steps[s]).length;
  const base = license && license.expiresAt > now ? license.expiresAt : now;
  const nextYear = new Date(base);
  nextYear.setUTCFullYear(nextYear.getUTCFullYear() + 1);
  const key = license ? (shownLicenseKey(license, encryptionKey()) ?? "Can't be shown: make a new license key to replace it.") : null;
  const accountWide = rowState(row, now);
  const title = accountWide === "pending" ? "Activate" : accountWide === "expired" ? "Renew" : "Manage";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="h-panel" className="m-0 text-[17px] font-bold">
          {title} {user.name}
        </h2>
        <Badge tone={stateTone(state)}>{ACCOUNT_STATE_LABEL[state]}</Badge>
      </div>
      <Link href={`/admin/clients/${client.id}`} className="text-sm font-semibold">
        Open {user.name}&apos;s page
      </Link>
      {may.edit ? (
        <form action={manageClientAction} className="flex flex-col gap-1.5">
          <input type="hidden" name="clientId" value={client.id} />
          <SubmitButton className="h-11">
            <Icon name="key" size={20} />
            Manage their app
          </SubmitButton>
          <span className="text-xs leading-normal text-muted">
            Opens {user.name}&apos;s dashboard: app type, website, branding, store listing, publishing, products, payments, app sign-in and
            notifications.
          </span>
        </form>
      ) : null}
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-muted">Email</dt>
        <dd className="m-0 break-all">
          <a href={`mailto:${user.email}`}>{user.email}</a>
        </dd>
        <dt className="text-muted">WhatsApp</dt>
        <dd className="m-0">
          <a href={`https://wa.me/${client.whatsapp.replace(/\D/g, "")}`}>{client.whatsapp}</a>
        </dd>
        <dt className="text-muted">Website</dt>
        <dd className="m-0 break-all">{client.siteUrl}</dd>
        <dt className="text-muted">Signed up</dt>
        <dd className="m-0">{formatDate(client.createdAt)}</dd>
        {several ? (
          <>
            <dt className="text-muted">Apps</dt>
            <dd className="m-0">
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {row.apps
                  .filter((e) => e.app)
                  .map((e) => {
                    const appStateNow = appState(client, e.license, now);
                    return (
                      <li key={e.app!.id} className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold">{appLabel(e.app)}</span>
                        <Badge tone={stateTone(appStateNow)}>{ACCOUNT_STATE_LABEL[appStateNow]}</Badge>
                        <span className="text-muted">{e.license ? `${planName(e.license.plan, plans)} ${isLifetimeEnd(e.license.expiresAt) ? "for life" : `until ${formatDate(e.license.expiresAt)}`}` : "No plan yet"}</span>
                      </li>
                    );
                  })}
              </ul>
            </dd>
          </>
        ) : app ? (
          <>
            <dt className="text-muted">App</dt>
            <dd className="m-0">{appLabel(app)}</dd>
          </>
        ) : null}
        {license ? (
          <>
            <dt className="text-muted">Plan</dt>
            <dd className="m-0">
              {planName(license.plan, plans)} {isLifetimeEnd(license.expiresAt) ? "for life" : `until ${formatDate(license.expiresAt)}`}
            </dd>
            <dt className="text-muted">License</dt>
            <dd className="m-0 font-mono text-[13px] break-all">{key}</dd>
            <dt className="text-muted">Site</dt>
            <dd className="m-0 break-all">
              {activation ? `${activation.siteUrl} · plugin ${activation.pluginVersion} · checked ${formatDateTime(activation.lastCheckedAt)}` : "Not activated"}
            </dd>
          </>
        ) : null}
        {app ? (
          <>
            <dt className="text-muted">Content from</dt>
            <dd className="m-0">
              {contentSource(app)}
            </dd>
          </>
        ) : null}
        {several ? null : (
          <>
            <dt className="text-muted">App setup</dt>
            <dd className="m-0">
              {stepsDone} of {SETUP_STEPS.length} steps
            </dd>
          </>
        )}
      </dl>

      {several ? (
        <p className="m-0 border-t border-line-soft pt-3.5 text-sm leading-relaxed text-muted">
          Each app has its own plan and license. Activate, renew or change them on{" "}
          <Link href={`/admin/clients/${client.id}`} className="font-semibold">
            {user.name}&apos;s page
          </Link>
          .
        </p>
      ) : state !== "suspended" && may.license ? (
        <div className="flex flex-col gap-3.5 border-t border-line-soft pt-3.5">
          <ActivateForm
            clientId={client.id}
            appId={app?.id ?? null}
            plan={license?.plan ?? (app?.section === "studio" ? "studio_1" : "pro")}
            activeUntil={isoDate(nextYear)}
            pending={!license}
            planNames={planNamesOf(plans)}
            family={app?.section === "studio" ? "studio" : "regular"}
            shown={plansShown(app?.section === "studio" ? "studio" : "regular", (await platformSetting(store, "plans"))?.value, license?.plan)}
            contract={await contractTick(store, client)}
          />
        </div>
      ) : null}

      {may.edit ? (
        <details className="border-t border-line-soft pt-3.5">
          <summary className="cursor-pointer text-sm font-semibold">Edit details</summary>
          <div className="pt-3">
            <ClientDetailsForm clientId={client.id} name={user.name} whatsapp={client.whatsapp} siteUrl={client.siteUrl} country={client.country ?? null} countries={countryOptions("en")} />
          </div>
        </details>
      ) : null}

      {payments.length ? (
        <div className="flex flex-col gap-1.5 border-t border-line-soft pt-3.5">
          <span className="text-sm font-semibold">Card payments</span>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[13px]">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <PaymentState payment={p} now={now} />
                <span>
                  {formatAmount(p.amountCents, p.currency)} · {planName(p.plan, plans)} · {formatDateTime(p.paidAt ?? p.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {client.paymentNote ? (
        <div className="flex flex-col gap-1 border-t border-line-soft pt-3.5">
          <span className="text-sm font-semibold">Payment notes</span>
          <p className="m-0 text-[13px] leading-relaxed whitespace-pre-wrap text-ink-4">{client.paymentNote}</p>
        </div>
      ) : null}

      {accountWide !== "pending" && (may.license || may.suspend || may.edit) ? (
        <div className="flex flex-col gap-2 border-t border-line-soft pt-3.5">
          <span className="text-sm font-semibold">More actions</span>
          <div className="flex flex-wrap gap-2">
            {!may.suspend ? null : client.status === "suspended" ? (
              <form action={reinstateClientAction}>
                <input type="hidden" name="clientId" value={client.id} />
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">Reinstate</SubmitButton>
              </form>
            ) : (
              <form action={suspendClientAction}>
                <input type="hidden" name="clientId" value={client.id} />
                <SubmitButton variant="danger" className="h-9 px-3 text-sm">Suspend</SubmitButton>
              </form>
            )}
            {app && may.edit ? (
              <form action={setHostedApiAction}>
                <input type="hidden" name="clientId" value={client.id} />
                <input type="hidden" name="appId" value={app.id} />
                <input type="hidden" name="hosted" value={app.backend === "hosted" ? "0" : "1"} />
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                  {app.backend === "hosted" ? "Stop the hosted API" : "Use the hosted API"}
                </SubmitButton>
              </form>
            ) : null}
            {activation && may.license ? (
              <form action={releaseClientSiteAction}>
                <input type="hidden" name="clientId" value={client.id} />
                {app ? <input type="hidden" name="appId" value={app.id} /> : null}
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">Release website</SubmitButton>
              </form>
            ) : null}
            {license && may.license ? (
              <form action={regenerateKeyAction}>
                <input type="hidden" name="clientId" value={client.id} />
                {app ? <input type="hidden" name="appId" value={app.id} /> : null}
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">New license key</SubmitButton>
              </form>
            ) : null}
          </div>
          {/* 291.12 */}
          {may.suspend ? (
            <span className="text-xs text-muted">
              {client.status === "suspended"
                ? "Automatic renewals that stopped when it was suspended don't start again when you reinstate it: the client pays for the next period."
                : "Suspending pauses every app of the account and stops its automatic renewals by card or PayPal. Reinstating doesn't start them again."}
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
