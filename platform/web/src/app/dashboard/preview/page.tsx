import { plansIn } from "@/lib/marketing-lang";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icon";
import { QrCode } from "@/components/qr-code";
import { CopyButton } from "@/components/copy-button";
import { Notice, PageHeader, Section, btn } from "@/components/ui";
import { ItemList, ItemRow } from "@/components/page-kit";
import { appLabel } from "@/lib/app/label";
import { requireClient } from "@/lib/auth/session";
import { mayUseRegularEditor } from "@/lib/regular-editor";
import { currentPlanId } from "@/lib/billing/plan-change";
import { getStore } from "@/lib/data";
import { DEMO_SIGN_IN } from "@/lib/demo/constants";
import { effectivePlans } from "@/lib/entitlements";
import { appUrl, signingSecret } from "@/lib/env";
import { hostedSettings } from "@/lib/hosted/service";
import { yallappSignsIn } from "@/lib/hosted/sign-in-methods";
import { draftLayout, layoutPlaceholders, loadLayout, lookAndLanguages } from "@/lib/pages/layout";
import { appLanguageName } from "@/lib/i18n/language-names";
import { dashboardText } from "@/lib/dashboard-lang";
import { richText } from "@/i18n/rich";
import { publicBase } from "@/lib/agencies/brand";
import { currentBrand, ourPages } from "@/lib/agencies/current";
import { pagesText } from "@/components/pages-text";
import { draftPreviewSupported, missingSteps, previewContentSource, previewWaitingFor } from "@/lib/preview/config";
import { wordpressPluginConnected } from "@/lib/preview/service";
import { createPreviewToken, previewAppPath, previewKey } from "@/lib/preview/token";
import { iphoneRuleOf } from "@/lib/store-billing/access";
import { isStudioProject } from "@/lib/studio/section";
import { courierAppNameOf, hasCourierJobs, hasSecondApp, secondAppRoleOf } from "@/lib/delivery/courier-app";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { PreviewPanel } from "./panel";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("preview.title") };
}
export const dynamic = "force-dynamic";

/** Where each setup step is edited. */
const STEP_HREF: Record<string, string> = {
  "app-type": "/dashboard/app-type",
  website: "/dashboard/setup?step=website",
  branding: "/dashboard/setup?step=branding",
  listing: "/dashboard/setup?step=listing",
  publishing: "/dashboard/setup?step=publishing",
};

/** 132.71 How long a shared preview link works. */
const SHARE_DAYS = 7;

/**
 * 17 The live preview: the real app (its web build, public/preview-app) in a
 * phone frame, with the app's current setup and content. A preview link
 * lasts an hour; a new one is made each time this page loads.
 */
export default async function PreviewPage({ searchParams }: PageProps<"/dashboard/preview">) {
  const { app, apps: accountApps, client, license } = await requireClient("dashboard");
  if (!app) redirect("/dashboard/app-type");
  const { t, k, lang } = await dashboardText();
  const store = await getStore();
  // 323 An account that makes Studio projects only: no other editor or plan is named.
  const studioOnly = !(await mayUseRegularEditor(store, client, accountApps));
  const now = new Date();
  const plans = plansIn(lang, await effectivePlans(store));
  const planId = license ? currentPlanId(license, now) : null;
  const plan = planId ? plans[planId] : null;
  const iphoneRule = iphoneRuleOf(app, plan);
  const draftSupported = draftPreviewSupported(app);
  const params = await searchParams;
  // 132.60 A Studio project that hasn't published yet opens on its draft, what was designed in the editor; Published stays a tap away.
  const studio = isStudioProject(app);
  const unpublished = draftSupported && studio && params.pages === undefined && !(await store.getAppLayout(app.id))?.published;
  const draft = draftSupported && (params.pages === "draft" || unpublished);
  const token = createPreviewToken({ appId: app.id, draft }, previewKey(signingSecret()), now);
  const path = previewAppPath(token);
  // 112.3 A delivery, food, ride or taxi project: its couriers' (drivers') app too, with its own link.
  const delivery = hasCourierJobs(app) ? deliverySettingsOf(await store.getDeliverySettings(app.id)) : null;
  const role = secondAppRoleOf(app);
  const apps =
    delivery && hasSecondApp(app, delivery)
      ? [
          { key: "customers", label: t(role === "driver" ? "builds.ridersApp" : "builds.customersApp"), src: path, name: appLabel(app) === "Untitled app" ? k("Untitled app") : appLabel(app) },
          {
            key: role,
            label: t(role === "driver" ? "builds.driversApp" : "builds.couriersApp"),
            src: previewAppPath(createPreviewToken({ appId: app.id, draft, role }, previewKey(signingSecret()), now)),
            name: courierAppNameOf(app, delivery),
          },
        ]
      : undefined;
  // 297.4 Opened on a phone or sent to someone: at a white-labelled agency's address for its clients.
  const base = publicBase(await currentBrand(), appUrl());
  const phoneUrl = `${base}${path}`;
  // 132.71 A longer-lived link of the same kind (signed, read-only, ending on its own), to send to teammates.
  const shareUrl = `${base}${previewAppPath(createPreviewToken({ appId: app.id, draft }, previewKey(signingSecret()), now, SHARE_DAYS * 86_400))}`;
  const missing = missingSteps(app, planId, plans);
  // 174.5 A Studio project's texts still the template's [placeholders] (in the draft, what Publish sends): the app leaves them out until written.
  const studioDraft = studio ? (await loadLayout(store, app, now)).draft : null;
  const toWrite = studioDraft
    ? layoutPlaceholders(studioDraft, app).map((spot) => {
        const title = studioDraft.pages.find((p) => p.slug === spot.slug)?.title?.trim() || spot.slug;
        return { ...spot, page: spot.id ? title : t("studio.placeholderHeader", { page: title }), href: `/studio/editor?page=${encodeURIComponent(spot.slug)}${spot.id ? `&select=${encodeURIComponent(spot.id)}` : ""}` };
      })
    : [];
  const pluginConnected = await wordpressPluginConnected(store, app);
  const source = previewContentSource(app, pluginConnected);
  const waiting = previewWaitingFor(app, pluginConnected);
  const name = appLabel(app) === "Untitled app" ? k("Untitled app") : appLabel(app);

  // The languages the app offers, as it will get them (draft or published, within the plan).
  // 132.42 Before the first publish, the draft's languages, as the app gets them.
  const { languages } = await lookAndLanguages(store, app, draft ? await draftLayout(store, app, now) : undefined, plan);
  const languageOptions = languages.available.map((code) => ({ code, label: appLanguageName(code, lang) }));
  // 43 The Languages page opens the preview in the language being translated.
  const startLanguage = typeof params.lang === "string" && languages.available.includes(params.lang) ? params.lang : languages.default;

  const site = (address: string) => ({ site: () => <bdi dir="ltr">{address}</bdi> });
  const sourceText: Record<typeof source, ReactNode> = {
    wordpress: richText(t("preview.sourceWordpress"), site(app.siteUrl ?? "")),
    custom_api: richText(t("preview.sourceApi"), site(app.apiBaseUrl ?? "")),
    hosted: t("preview.sourceHosted"),
    // 19 Our team is still setting up the WordPress site; the plugin isn't on the client's site yet.
    none:
      waiting === "setup"
        ? t("preview.sourceSetup")
        : waiting === "plugin"
          ? richText(t("preview.sourcePlugin"), site(app.siteUrl ?? ""))
          : t("preview.sourceNone"),
  };

  const settings = hostedSettings(app);
  const linkTo = (href: string) => ({ link: (chunk: string) => <Link href={href}>{chunk}</Link> });
  const signInLink = linkTo("/dashboard/app-sign-in");
  const ltr = (text: string) =>
    function LtrText() {
      return <bdi dir="ltr">{text}</bdi>;
    };
  const signIn = app.demo
    ? richText(t("preview.demoSignIn"), { phone: ltr(DEMO_SIGN_IN.display), code: ltr(DEMO_SIGN_IN.code) })
    : app.backend === "hosted" || yallappSignsIn(app)
      ? settings.reviewPhone && settings.reviewCode
        ? richText(t("preview.reviewSignIn"), { ...signInLink, phone: ltr(settings.reviewPhone) })
        : richText(t("preview.addReview"), signInLink)
      : app.backend === "setup_requested"
        ? richText(t("preview.setupSignIn"), signInLink)
        : app.backend === "wordpress"
          ? app.siteUrl
            ? richText(t("preview.wpSignInLink"), {
                link: (chunk: string) => (
                  <a href={`${app.siteUrl!.replace(/\/+$/, "")}/wp-admin/admin.php?page=yallapp`} target="_blank" rel="noreferrer">
                    {chunk}
                  </a>
                ),
              })
            : t("preview.wpSignIn")
          : pagesText(t("preview.apiSignIn"), { link: (await ourPages(lang))("/docs/my-own-api#let-the-app-preview-reach-your-api") });

  return (
    <div className="flex flex-col gap-6">
      {/* The page kit: the header and its one action, which pages, the phone, and what to know beside it. */}
      <PageHeader
        title={t("preview.title")}
        eyebrow={name}
        description={t("preview.intro")}
        actions={
          <a href={path} target="_blank" rel="noopener noreferrer" className={`${btn.main} h-11`}>
            <Icon name="open_in_new" size={20} />
            {t("preview.newTab")}
          </a>
        }
      />

      {draftSupported ? (
        <nav aria-label={t("preview.pagesToShow")} className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-muted">{t("preview.pages")}</span>
          <span className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
            {[
              { href: studio ? "/dashboard/preview?pages=published" : "/dashboard/preview", on: !draft, label: t("preview.published") },
              { href: "/dashboard/preview?pages=draft", on: draft, label: t(studioOnly ? "preview.draftStudio" : "preview.draft") },
            ].map((choice) => (
              <Link
                key={choice.href}
                href={choice.href}
                aria-current={choice.on ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-[9px] px-3.5 text-sm font-semibold no-underline ${choice.on ? "bg-midnight text-ivory hover:text-ivory" : "text-ink-3 hover:bg-ivory hover:text-midnight"}`}
              >
                {choice.label}
              </Link>
            ))}
          </span>
        </nav>
      ) : (
        <Notice icon="info">
          {richText(source === "wordpress" || app.backend === "setup_requested" ? t(studioOnly ? "preview.publishedOnlySiteStudio" : "preview.publishedOnlySite") : t(studioOnly ? "preview.publishedOnlyApiStudio" : "preview.publishedOnlyApi"), linkTo("/dashboard/pages"))}
        </Notice>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[auto_minmax(0,1fr)]">
        <PreviewPanel src={path} appName={name} languages={languageOptions} defaultLanguage={startLanguage} apps={apps} />

        <div className="flex min-w-0 flex-col gap-4">
          {missing.length || toWrite.length ? (
            <Section id="missing" titleId="h-missing" title={t("preview.missing")} description={t("preview.missingText")} flush>
              <ItemList>
                {missing.map((m) => (
                  <ItemRow
                    key={m.step}
                    href={STEP_HREF[m.step] ?? "/dashboard/setup"}
                    media={
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-sand text-faint">
                        <Icon name="radio_button_unchecked" size={20} />
                      </span>
                    }
                    title={k(m.label)}
                  />
                ))}
                {/* 174.5 Each text still a template [placeholder], with a jump to it in the editor. */}
                {toWrite.map((spot) => (
                  <ItemRow
                    key={`${spot.slug}:${spot.id ?? "header"}`}
                    href={spot.href}
                    data-placeholder-spot={spot.id ?? "header"}
                    media={
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-sand text-faint">
                        <Icon name="edit_note" size={20} />
                      </span>
                    }
                    title={<bdi>{spot.words.join(" · ")}</bdi>}
                    extra={t("studio.placeholderOn", { page: spot.page })}
                  />
                ))}
              </ItemList>
            </Section>
          ) : (
            <Notice tone="success" icon="check_circle">
              {richText(t("preview.complete"), linkTo("/dashboard/builds"))}
            </Notice>
          )}

          <Section id="phone" titleId="h-phone" title={t("preview.phone")} description={t("preview.phoneText")}>
            <div className="flex flex-wrap items-center gap-4">
              <QrCode value={phoneUrl} label={t("preview.qr", { app: name })} size={152} />
              <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-2 text-sm leading-relaxed text-ink-4">
                <span>
                  {t("preview.fillsScreen")}{" "}
                  {iphoneRule ? t("preview.iphoneRules", { rule: k(iphoneRule) }) : t("preview.iphoneSame")}
                </span>
              </div>
            </div>
          </Section>

          {/* 132.71 Share the preview: the same signed link for a week, for the team to open on any phone or computer. */}
          <Section id="share" titleId="h-share" title={t("studioKit.shareTitle")} description={t("studioKit.shareText", { days: SHARE_DAYS })}>
            <div className="flex flex-wrap items-center gap-2" data-preview-share="">
              <input
                readOnly
                value={shareUrl}
                aria-label={t("studioKit.shareLink")}
                dir="ltr"
                className="input input-sm min-w-0 flex-[1_1_220px] font-mono text-xs"
              />
              <CopyButton value={shareUrl} label={t("studioKit.shareCopy")} copiedLabel={t("common.copied")} />
            </div>
          </Section>

          <Section id="about" titleId="h-about" title={t("preview.about")}>
            <dl className="m-0 flex flex-col gap-3 text-sm leading-relaxed">
              <div>
                <dt className="font-semibold">{t("preview.content")}</dt>
                <dd className="m-0 text-ink-4">{sourceText[source]}</dd>
              </div>
              <div>
                <dt className="font-semibold">{t("preview.signingIn")}</dt>
                <dd className="m-0 text-ink-4">
                  {signIn} {app.backend === "wordpress" && !app.demo ? null : t("preview.neverCodes")}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">{t("preview.installedOnly")}</dt>
                <dd className="m-0 text-ink-4">{t("preview.installedOnlyText")}</dd>
              </div>
              <div>
                <dt className="font-semibold">{t("preview.changes")}</dt>
                <dd className="m-0 text-ink-4">{richText(t("preview.changesText"), { b: (chunk: string) => <strong>{chunk}</strong> })}</dd>
              </div>
            </dl>
          </Section>
        </div>
      </div>
    </div>
  );
}
