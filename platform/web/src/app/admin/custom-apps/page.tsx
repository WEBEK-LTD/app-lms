import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn } from "@/components/ui";
import { getDashT } from "@/i18n/dashboard";
import { can } from "@/lib/admin/permissions";
import { appLabel } from "@/lib/app/label";
import { requireAdmin } from "@/lib/auth/session";
import { KNOWN_CUSTOM_APPS, siteHost } from "@/lib/custom-apps";
import { getStore } from "@/lib/data";
import type { CustomApp, CustomAppAssignment } from "@/lib/data/types";
import { AssignForm, CustomAppForm, RemoveAssignmentButton, ResetLookButton, type CustomAppsText, type CustomAppValues } from "./forms";
import { editorFields, editorOf, localized } from "@/lib/custom-apps/editor";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "Custom apps" };
export const dynamic = "force-dynamic";

const t = getDashT("en");

const TEXT: CustomAppsText = {
  name: t("customApps.name"),
  siteName: t("customApps.siteName"),
  siteUrl: t("customApps.siteUrl"),
  slug: t("customApps.slug"),
  slugHint: t("customApps.slugHint"),
  status: t("customApps.status"),
  statusHint: t("customApps.statusHint"),
  statusActive: t("customApps.statusActive"),
  statusDraft: t("customApps.statusDraft"),
  statusRetired: t("customApps.statusRetired"),
  notes: t("customApps.notes"),
  screenshots: t("customApps.screenshots"),
  screenshotsHint: t("customApps.screenshotsHint"),
  save: t("customApps.save"),
  assignTo: t("customApps.assignTo"),
  assignAll: t("customApps.assignAll"),
  assign: t("customApps.assign"),
  remove: t("customApps.remove"),
};

const STATUS_TONE = { active: "success", draft: "warn", retired: "neutral" } as const;
const statusLabel = (status: CustomApp["status"]) => t(status === "active" ? "customApps.statusActive" : status === "draft" ? "customApps.statusDraft" : "customApps.statusRetired");

const valuesOf = (c: CustomApp): CustomAppValues => ({ name: c.name, siteName: c.siteName, siteUrl: c.siteUrl, slug: c.slug, status: c.status, notes: c.notes, screenshots: c.screenshots.join("\n") });

/**
 * 255 Admin › Custom apps: apps of their own made for a client (each built from
 * custom-apps/<slug>/), the real website each was made for, and the accounts
 * and apps that are built from it. Nobody else ever sees them.
 */
export default async function CustomAppsPage({ searchParams }: PageProps<"/admin/custom-apps">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "custom_apps.manage");
  const query = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const editId = one(query.edit);
  const assignId = one(query.assign);
  const search = one(query.q).trim();
  const adding = one(query.new) === "1";

  const store = await getStore();
  const now = new Date();
  const customApps = await store.listCustomApps();
  const assignments = new Map<string, CustomAppAssignment[]>(await Promise.all(customApps.map(async (c) => [c.id, await store.listCustomAppAssignments({ customAppId: c.id })] as const)));
  // 257 What clients changed in Studio on their apps built from each custom app (read-only), with the app's name.
  const looks = new Map(
    await Promise.all(
      customApps.map(async (c) => [c.id, await Promise.all((await store.listCustomAppLooks(c.id)).map(async (look) => ({ look, app: await store.getAppById(look.appId) })))] as const),
    ),
  );
  // Who each assignment is: the client's email and the app's name.
  const clientIds = [...new Set([...assignments.values()].flat().map((a) => a.clientId))];
  const clients = new Map(
    await Promise.all(
      clientIds.map(async (id) => {
        const client = await store.getClientById(id);
        const user = client ? await store.getUserById(client.userId) : null;
        const apps = client ? await store.listAppsByClient(client.id) : [];
        return [id, { email: user?.email ?? id, apps: new Map(apps.map((a) => [a.id, appLabel(a)])) }] as const;
      }),
    ),
  );
  const who = (a: CustomAppAssignment) => {
    const client = clients.get(a.clientId);
    const email = client?.email ?? a.clientId;
    return a.appId ? t("customApps.oneApp", { app: client?.apps.get(a.appId) ?? a.appId, client: email }) : t("customApps.allApps", { client: email });
  };
  // "Who can use it": the clients matching the search, for the custom app being assigned.
  const found = assignId && search ? (await store.listClients({ filter: "all", query: search, now })).slice(0, 10) : [];
  const taken = assignId && found.length ? await Promise.all(found.map((row) => store.listCustomAppAssignments({ clientId: row.client.id }))) : [];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex max-w-[760px] flex-col gap-1.5">
          <AdminTitle>{t("customApps.title")}</AdminTitle>
          <span className="text-[15px] text-muted">{t("customApps.intro")}</span>
        </div>
        {editable && !adding ? (
          <Link href="/admin/custom-apps?new=1" className={`${btn.primary} h-11`}>
            <Icon name="add" size={20} />
            {t("customApps.add")}
          </Link>
        ) : null}
      </div>

      <ReadOnly when={!editable} what="change custom apps">
        {adding && editable ? (
          <section aria-labelledby="h-new" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="h-new" className="m-0 text-[19px] font-bold">
                {t("customApps.add")}
              </h2>
              <Link href="/admin/custom-apps">{t("customApps.cancel")}</Link>
            </div>
            <CustomAppForm
              values={{ name: "", siteName: "", siteUrl: "", slug: KNOWN_CUSTOM_APPS[0], status: "draft", notes: "", screenshots: "" }}
              slugs={KNOWN_CUSTOM_APPS}
              text={TEXT}
              assigned={0}
              retireConfirm={t("customApps.retireConfirm")}
            />
          </section>
        ) : null}

        {customApps.map((c) => {
          const list = assignments.get(c.id) ?? [];
          const editing = editId === c.id && editable;
          const assigning = assignId === c.id && editable;
          return (
            <section key={c.id} aria-labelledby={`h-${c.id}`} data-custom-app={c.slug} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 id={`h-${c.id}`} className="m-0 text-[19px] font-bold">
                    {c.name} · {c.siteName} ·{" "}
                    <a href={c.siteUrl} target="_blank" rel="noopener noreferrer">
                      {siteHost(c.siteUrl)}
                    </a>
                  </h2>
                  <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    <code className="rounded bg-ivory px-1.5 py-0.5 text-[13px]">custom-apps/{c.slug}/</code>
                    <Badge tone={STATUS_TONE[c.status]}>{statusLabel(c.status)}</Badge>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/admin/custom-apps/${c.id}/kit`} className={`${btn.secondary} h-10 px-4 text-sm`}>
                    <Icon name="storefront" size={18} />
                    {t("customApps.storeKit")}
                  </Link>
                  {editable ? (
                    <Link href={editing ? "/admin/custom-apps" : `/admin/custom-apps?edit=${c.id}`} className={`${btn.secondary} h-10 px-4 text-sm`}>
                      {editing ? t("customApps.cancel") : t("customApps.edit")}
                    </Link>
                  ) : null}
                </div>
              </div>
              {c.notes ? <p className="m-0 text-[15px] whitespace-pre-line">{c.notes}</p> : null}
              {c.screenshots.length ? (
                <ul className="m-0 flex list-none gap-3 overflow-x-auto p-0" aria-label={t("customApps.screenshots")}>
                  {c.screenshots.map((src) => (
                    <li key={src} className="flex-none">
                      {/* eslint-disable-next-line @next/next/no-img-element -- addresses the team typed, any host */}
                      <img src={src} alt="" loading="lazy" className="h-[220px] w-auto rounded-xl border border-line bg-ivory" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 text-sm text-muted">{t("customApps.noScreenshots")}</p>
              )}

              {editing ? (
                <CustomAppForm id={c.id} values={valuesOf(c)} slugs={KNOWN_CUSTOM_APPS} text={TEXT} assigned={list.length} retireConfirm={t("customApps.retireConfirm")} />
              ) : null}

              <div className="flex flex-col gap-2 border-t border-line pt-4" data-custom-app-looks={c.slug}>
                <h3 className="m-0 text-base font-bold">{t("customLook.adminChanges")}</h3>
                {(looks.get(c.id) ?? []).length === 0 ? (
                  <p className="m-0 text-sm text-muted">{t("customLook.adminNoChanges")}</p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {(looks.get(c.id) ?? []).map(({ look, app }) => {
                      const fields = editorFields(editorOf(c.slug));
                      return (
                        <li key={look.appId} data-look={look.appId} className="flex flex-col gap-2 rounded-xl border border-line px-3 py-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[15px] font-semibold">{app ? appLabel(app) : look.appId}</span>
                            {editable ? (
                              <ResetLookButton appId={look.appId} label={t("customLook.adminReset")} confirm={t("customLook.adminResetAsk", { app: app ? appLabel(app) : look.appId, name: c.name })} />
                            ) : null}
                          </div>
                          <span className="text-[13px] text-muted">{t("customLook.adminChangedBy", { date: look.updatedAt.toISOString().slice(0, 16).replace("T", " "), email: look.updatedBy })}</span>
                          <dl className="m-0 grid grid-cols-[minmax(120px,max-content)_1fr] gap-x-4 gap-y-1 text-[13px]">
                            {Object.entries(look.values).map(([id, value]) => (
                              <div key={id} className="contents">
                                <dt className="font-semibold">{localized(fields.find((f) => f.id === id)?.label ?? { en: id }, "en")}</dt>
                                <dd className="m-0 break-all font-mono">{JSON.stringify(value)}</dd>
                              </div>
                            ))}
                          </dl>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-line pt-4">
                <h3 className="m-0 text-base font-bold">{t("customApps.whoTitle")}</h3>
                {list.length === 0 ? (
                  <p className="m-0 text-sm text-muted">{t("customApps.whoNone")}</p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {list.map((a) => (
                      <li key={a.id} data-assignment="" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
                        <span className="text-[15px]">{who(a)}</span>
                        {editable ? <RemoveAssignmentButton assignmentId={a.id} label={TEXT.remove} confirm={t("customApps.removeConfirm", { name: c.name, who: who(a) })} /> : null}
                      </li>
                    ))}
                  </ul>
                )}
                {editable ? (
                  <form method="get" action="/admin/custom-apps" className="flex flex-wrap items-end gap-2" role="search">
                    <input type="hidden" name="assign" value={c.id} />
                    <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
                      <label htmlFor={`q-${c.id}`} className="text-sm font-semibold">
                        {t("customApps.findClient")}
                      </label>
                      <input id={`q-${c.id}`} name="q" defaultValue={assigning ? search : ""} placeholder={t("customApps.findClientHint")} className="input" />
                    </div>
                    <button type="submit" className={`${btn.secondary} h-11`}>
                      <Icon name="search" size={18} />
                      {t("customApps.find")}
                    </button>
                  </form>
                ) : null}
                {assigning && search ? (
                  found.length === 0 ? (
                    <p className="m-0 text-sm text-muted">{t("customApps.noClients")}</p>
                  ) : (
                    <ul className="m-0 flex list-none flex-col gap-3 p-0">
                      {found.map((row, i) => {
                        const used = new Set((taken[i] ?? []).map((a) => a.appId));
                        const apps = row.apps.flatMap((r) => (r.app ? [{ id: r.app.id, name: appLabel(r.app), taken: used.has(r.app.id) }] : []));
                        return (
                          <li key={row.client.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
                            <span className="text-[15px] font-semibold">
                              {row.user.name} · {row.user.email}
                            </span>
                            <AssignForm customAppId={c.id} clientId={row.client.id} apps={apps} text={TEXT} />
                          </li>
                        );
                      })}
                    </ul>
                  )
                ) : null}
              </div>
            </section>
          );
        })}
      </ReadOnly>
    </>
  );
}
