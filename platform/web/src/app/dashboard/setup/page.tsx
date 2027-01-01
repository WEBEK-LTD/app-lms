import { plansIn } from "@/lib/marketing-lang";
import type { Metadata } from "next";
import type { Lang } from "@/i18n/config";
import { listingLanguages } from "@/lib/app/listing-languages";
import { activeApp, shotLanguagesFor, shotsReady } from "@/lib/app/auto-screenshots-jobs";
import { DEVICE_SIZES, SCREENS, SHOT_DEVICES, shotKey } from "@/lib/app/auto-screenshots";
import { appLanguageName } from "@/lib/i18n/language-names";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icon";
import { Notice, PageHeader, Section, btn, formatDate } from "@/components/ui";
import { AppDeletion } from "@/components/app-deletion";
import { richText } from "@/i18n/rich";
import { TwoApps } from "@/components/two-apps";
import { hasCourierJobs } from "@/lib/delivery/courier-app";
import { twoAppsOf } from "@/lib/delivery/two-apps";
import { StaffAppChoice } from "@/components/staff-app";
import { hasStaffApp, staffAppKindOf, staffAppNameOf, staffAppOnPlan, staffAppPlaceOf, staffBundleIdOf, staffPackageOf } from "@/lib/school/staff-app";
import { dashboardText } from "@/lib/dashboard-lang";
import { customAppOf } from "@/lib/custom-apps";
import { SETUP_STEPS, STEP_LABEL, hasStoreKeys, isSetupStep, nextStep, stepStatus, type SetupStep } from "@/lib/app/setup";
import { currentPlanId } from "@/lib/billing/plan-change";
import { effectivePlans } from "@/lib/entitlements";
import { appLabel, licensePageName } from "@/lib/app/label";
import { wordsOf } from "@/lib/app/kinds";
import { contextCan, requireClient } from "@/lib/auth/session";
import { OwnerOnly } from "@/components/owner-only";
import { getStore } from "@/lib/data";
import { appLanguagesOf } from "@/lib/selling/store";
import { appUrl, encryptionKey } from "@/lib/env";
import { platformValues } from "@/lib/hosted/connectors/platforms";
import { platformDefinitions } from "@/lib/hosted/connectors/registry";
import { chosenSignInMethods, emailOnlyUsersAtRisk } from "@/lib/hosted/sign-in-methods";
import { hostedApiUrl } from "@/lib/hosted/urls";
import { normalizeSiteUrl } from "@/lib/license/site-url";
import { siteMatch } from "@/lib/app/site-match";
import { hasFeature, lowestPlanWith, planName } from "@/lib/plans";
import { FREE_FONT_COUNT } from "@/lib/fonts/catalog";
import { BrandingStep, ListingStep, PublishingStep, WebsiteStep, type AutoShotsView, type BrandingDesigns, type YallappPushView } from "./steps";
import { yallappFirebaseOffered } from "@/lib/firebase/env";
import { usesYallappFirebase } from "@/lib/firebase/mode";
import { firebaseSetupState } from "@/lib/firebase/register";
import { appPublishingEmail } from "@/lib/publishing/service";
import { CheckLinksPanel } from "../publishing/links/forms";
import type { DataStore } from "@/lib/data/store";
import type { App } from "@/lib/data/types";
import { designLayout, loadLayout } from "@/lib/pages/layout";
import { getPlans, platformSetting } from "@/lib/settings/platform";
import { getSwitches, noWebsiteFor, websiteOf, websiteOn } from "@/lib/switches";
import { designFitsApp, designsForApp, findDesign } from "@/lib/pages/designs/catalog";
import { isStudioProject, studioPathFor } from "@/lib/studio/section";
import { chosenProjectDesign, projectDesignId, projectTemplateLayout, projectTemplatePicture, projectTemplatesFor } from "@/lib/studio/project-templates";
import { appWords } from "@/lib/studio/app-words";
import { wordsLangOf } from "@/lib/app/start-language";
import { mayUseRegularEditor } from "@/lib/regular-editor";
import type { DashKey } from "@/i18n/dashboard";
import { apnsKeyApplies, savedApnsKey } from "@/lib/integrations/apns-key";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("setup.title") };
}

const COMING_UP = {
  website: "setup.upWebsite",
  branding: "setup.upBranding",
  listing: "setup.upListing",
  publishing: "setup.upPublishing",
} as const satisfies Record<Exclude<SetupStep, "app-type">, string>;

/** 139 The automatic store screenshots as the listing step shows them: each language, each device, each place of the set. */
async function autoShotsView(store: DataStore, app: App, lang: Lang): Promise<AutoShotsView> {
  const auto = app.autoScreenshots;
  const removed = new Set(auto?.removed ?? []);
  const languages = await shotLanguagesFor(store, app);
  const made = new Map((auto?.shots ?? []).map((shot) => [shotKey(shot), shot]));
  return {
    on: Boolean(auto?.on),
    state: auto?.state ?? "idle",
    madeAt: auto?.madeAt ? formatDate(new Date(auto.madeAt), lang) : null,
    message: auto?.message ?? null,
    waiting: Boolean(auto?.dueAt),
    ready: await shotsReady(store, app),
    active: await activeApp(store, app, new Date()),
    groups: languages.map((code) => ({
      language: code,
      name: appLanguageName(code, lang),
      devices: SHOT_DEVICES.map((device) => ({
        device,
        width: DEVICE_SIZES[device].width,
        height: DEVICE_SIZES[device].height,
        shots: SCREENS[app.appType].flatMap(({ screen }): AutoShotsView["groups"][number]["devices"][number]["shots"] => {
          const key = shotKey({ device, language: code, screen });
          const shot = made.get(key);
          if (removed.has(key)) return [{ key, screen, url: null, source: "removed" }];
          return shot ? [{ key, screen, url: `/api/v1/assets/${shot.assetId}`, source: shot.source }] : [];
        }),
      })),
    })),
  };
}

export default async function SetupPage({ searchParams }: PageProps<"/dashboard/setup">) {
  const context = await requireClient("settings");
  const { client, app, apps, license, state, staff } = context;
  if (!app) redirect("/dashboard/app-type");
  const { t, k, lang } = await dashboardText();
  const name = appLabel(app) === "Untitled app" ? k("Untitled app") : appLabel(app);
  const store = await getStore();
  // 323 An account that makes Studio projects only: no other editor or plan is named.
  const studioOnly = !(await mayUseRegularEditor(store, client, apps));
  const plans = plansIn(lang, await getPlans(store));
  // 13.1 The app's plan as it is now, with the team's edits and switches.
  const effective = plansIn(lang, await effectivePlans(store));
  const plan = license ? currentPlanId(license, new Date()) : null;
  const status = stepStatus(app, plan, effective);
  const requested = (await searchParams).step;
  const step: SetupStep = isSetupStep(requested) && requested !== "app-type" ? requested : (nextStep(app, plan, effective) ?? "website");
  // 136 "Yallapp sets up notifications" or the client's own Firebase, on the Publishing step when it's offered.
  const yallappPush: YallappPushView | null =
    step === "publishing" && (await yallappFirebaseOffered(store, app))
      ? { chosen: usesYallappFirebase(app) ? "yallapp" : "own", state: usesYallappFirebase(app) ? await firebaseSetupState(store, app) : "waiting" }
      : null;
  const complete = Object.values(status).every(Boolean);
  const current = plan ? effective[plan] : null;
  // 11.5 Switches: switched-off websites and platforms aren't offered; the app's own stays, with a notice.
  const switches = await getSwitches(store);
  const currentWebsite = websiteOf(app);
  // 19 An app waiting for the WordPress site our team sets up can always move to it.
  const offered = (website: string) =>
    (app.websiteDoneAt !== null && website === currentWebsite) ||
    (website === "wordpress" && app.backend === "setup_requested") ||
    websiteOn(switches, website, plan);
  const websiteSwitchedOff = app.websiteDoneAt !== null && !websiteOn(switches, currentWebsite, plan);
  const activation = license ? await store.getActivation(license.id) : null;
  const icon = app.iconAssetId ? await store.getAsset(app.iconAssetId) : null;
  const logo = app.logoAssetId ? await store.getAsset(app.logoAssetId) : null;
  const builds = await store.listBuildsByApp(app.id, 1);
  // 88.2 The listing's languages: the app's own.
  const listingLangs = await listingLanguages(store, app);
  const pluginState = !activation
    ? "none"
    : app.siteUrl && normalizeSiteUrl(app.siteUrl) === activation.siteUrl
      ? "connected"
      : "other";

  const editableSteps = SETUP_STEPS.filter((s) => s !== "app-type") as Exclude<SetupStep, "app-type">[];
  const index = editableSteps.indexOf(step as Exclude<SetupStep, "app-type">);
  // 111 In a Studio project's frame, its links open Studio's pages (null: a page Studio doesn't have).
  const studio = isStudioProject(app);
  const inFrame = (href: string): string | null => (studio ? studioPathFor(href) : href);
  const here = (href: string): string => inFrame(href) ?? href;
  const upcoming = editableSteps.slice(index + 1);
  // 112.3 A delivery, food, ride or taxi project's two apps.
  const twoApps = hasCourierJobs(app) ? await twoAppsOf(store, app, current) : null;
  // 116 A school's or academy's main app and staff app, and where its staff work.
  const staffKind = staffAppKindOf(app);
  const staffChoice = staffKind
    ? {
        academy: staffKind === "academy",
        place: staffAppPlaceOf(app),
        before: !app.staffApp,
        main: { name: (app.appName ?? "").trim() || "—", android: app.androidPackage ?? "—", ios: app.iosBundleId ?? "—", latest: builds[0] ?? null },
        staff: {
          name: staffAppNameOf(app),
          android: app.androidPackage ? staffPackageOf(app.androidPackage) : "—",
          ios: app.iosBundleId ? staffBundleIdOf(app.iosBundleId) : "—",
          latest: hasStaffApp(app) ? ((await store.listBuildsByApp(app.id, 1, "staff"))[0] ?? null) : null,
        },
        onPlan: staffAppOnPlan(app, current) || app.demo === true,
      }
    : null;
  const query = await searchParams;
  const text = await dashboardText();
  // 255 On the Publishing step (the app's bundle ID and name): an app the team builds from a custom app says so.
  const customApp = step === "publishing" ? await customAppOf(store, app) : null;

  return (
    <>
      <PageHeader
        title={t("setup.title")}
        actions={
          <Link href={here("/dashboard/preview")} className={`${btn.secondary} h-10 px-4 text-sm`}>
            <Icon name="visibility" size={18} />
            {t("setup.preview")}
          </Link>
        }
        description={
          <>
            {/* 132.69 One wording for an app without a plan: "No plan yet". */}
            {t("setup.planLine", { app: name, plan: plan ? k(planName(plan, plans)) : t("overview.noPlan") })} ·{" "}
            {complete ? (builds.length ? t("setup.completeBuilds") : t("setup.complete")) : t("setup.firstBuild")}
          </>
        }
      />

      {state === "expired" ? (
        <Notice tone="warn" icon="warning">
          {t("setup.ended")}
        </Notice>
      ) : state === "pending" && client.status === "active" ? (
        <Notice tone="warn" icon="hourglass_top">
          {richText(t("setup.waiting", { app: name, page: k(licensePageName(app)) }), { license: (chunk) => <Link href={here("/dashboard/license")}>{chunk}</Link> })}
        </Notice>
      ) : null}

      {customApp ? (
        <Notice tone="info" icon="design_services" role="status">
          <strong>{t("customApps.usesOwn", { name: customApp.name })}</strong> {t("customApps.usesOwnLine")} <Link href="/studio/editor">{t("customLook.openEditor")}</Link>
        </Notice>
      ) : null}

      {/* One row of steps: scrolls sideways on phones, five columns from md up. */}
      <ol
        aria-label={t("setup.steps")}
        className="relative -mx-4 my-0 flex list-none gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-5 md:gap-2.5 md:overflow-visible md:px-0 md:pb-0"
      >
        {SETUP_STEPS.map((s, i) => {
          const current = s === step;
          const done = status[s];
          // 111 A Studio project's kind is chosen when it's made: its App type step is done, with nothing to open.
          const href = inFrame(s === "app-type" ? "/dashboard/app-type" : `/dashboard/setup?step=${s}`);
          const className = `flex h-full items-center gap-2.5 rounded-xl bg-white text-midnight no-underline hover:text-midnight ${
            current ? "border-2 border-midnight px-[13px] py-[11px]" : `border border-line px-3.5 py-3${href ? " hover:border-midnight" : ""}`
          }`;
          const content = (
            <>
              <span
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-[13px] font-bold ${
                  done && !current ? "bg-success text-white" : current ? "bg-midnight text-white" : "bg-step text-muted"
                }`}
              >
                {done && !current ? <Icon name="check" size={14} /> : i === 0 ? <Icon name="check" size={14} /> : i}
              </span>
              <span className={`text-sm ${current ? "font-bold" : done ? "font-semibold" : "text-muted"}`}>
                {k(STEP_LABEL[s])}
                {done ? <span className="sr-only">{t("setup.done")}</span> : null}
              </span>
            </>
          );
          return (
            <li key={s} className="flex-none md:min-w-0">
              {href ? (
                <Link href={href} aria-current={current ? "step" : undefined} className={className}>
                  {content}
                </Link>
              ) : (
                <span className={className}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>

      {twoApps && step !== "website" ? <TwoApps text={text} data={twoApps} href={here} /> : null}
      {staffChoice && contextCan(context, "settings") ? (
        <StaffAppChoice text={text} data={staffChoice} href={here} step={step} saved={query.staff === "saved"} />
      ) : null}

      {step === "website" && websiteSwitchedOff ? (
        <Notice tone="warn" icon="info" role="status">
          {t("setup.switchedOff")}
        </Notice>
      ) : null}
      {/* 60 Where the content comes from is the owner's choice; a manager sees that. */}
      {step === "website" && !contextCan(context, "apps") ? <OwnerOnly id="h-website-owner" title={k(STEP_LABEL.website)} /> : null}
      {step === "website" && contextCan(context, "apps") ? (
        <WebsiteStep
          studioOnly={studioOnly}
          hostedWithoutSource={app.backend === "hosted" && !app.connector}
          hidden={(["wordpress", "custom_api", "setup_requested", "shopify", "catalog"] as const).filter(
            (b) => !offered(b === "catalog" ? noWebsiteFor(app.appType) : b),
          )}
          siteUrl={app.siteUrl ?? (apps[0]?.id === app.id ? client.siteUrl : "")}
          plugin={pluginState}
          activatedSite={activation?.siteUrl ?? null}
          pluginVersion={activation?.pluginVersion ?? null}
          site={activation && pluginState === "connected" ? siteMatch(app, activation) : null}
          backend={
            // 323 A project started from a website on Shopify or another platform: that one is chosen already, until the step is saved.
            !app.websiteDoneAt && (query.source === "shopify" || query.source === "platform") ? query.source : app.backend === "hosted" ? (app.connector?.kind === "shopify" ? "shopify" : app.connector?.kind === "platform" ? "platform" : "catalog") : app.backend
          }
          platforms={await Promise.all(
            platformDefinitions()
              .filter((p) => p.appType === app.appType && offered(p.id))
              .map(async (p) => ({
                id: p.id,
                name: p.name,
                summary: p.summary,
                fields: p.fields,
                // 25 Platforms connected through Yallapp's partner app: whether the team set it, and the connected store.
                ...(p.oauth
                  ? {
                      oauth: {
                        available: (await platformSetting(store, p.oauth.settingKey)) !== null,
                        connectedStore:
                          app.connector?.kind === "platform" && app.connector.platform === p.id
                            ? p.oauth.storeName(platformValues(app, encryptionKey()) ?? {})
                            : null,
                      },
                    }
                  : {}),
              })),
          )}
          staff={staff !== null}
          platformSaved={
            app.connector?.kind === "platform"
              ? {
                  platform: app.connector.platform,
                  settings: app.connector.settings,
                  // Which secrets are saved (never their values).
                  secrets: Object.entries(platformValues(app, encryptionKey()) ?? {})
                    .filter(([name, value]) => value !== "" && !(name in (app.connector as { settings: Record<string, string> }).settings))
                    .map(([name]) => name),
                }
              : null
          }
          appType={app.appType}
          vertical={app.vertical ?? null}
          shopDomain={app.connector?.kind === "shopify" ? app.connector.shopDomain : ""}
          shopifyConnected={app.connector?.kind === "shopify"}
          shopifyAdmin={app.connector?.kind === "shopify" && Boolean(app.connector.adminTokenEncrypted)}
          hostedApiUrl={app.backend === "hosted" ? hostedApiUrl(appUrl(), app.id) : null}
          apiBaseUrl={app.apiBaseUrl ?? ""}
          setupNote={app.setupNote ?? ""}
          setupRequestedAt={app.setupRequestedAt ? formatDate(app.setupRequestedAt, lang) : null}
          signInMethods={chosenSignInMethods(app) ?? ["phone"]}
          emailOnlyUsers={await emailOnlyUsersAtRisk(store, app)}
        />
      ) : null}
      {step === "branding" ? (
        <BrandingStep
          studioOnly={studioOnly}
          values={{
            appName: app.appName ?? "",
            shortName: app.shortName ?? "",
            primaryColor: app.primaryColor,
            splashColor: app.splashColor,
            template: app.template,
            font: app.font,
          }}
          icon={icon ? { id: icon.id, url: `/api/v1/assets/${icon.id}` } : null}
          logo={logo ? { id: logo.id, url: `/api/v1/assets/${logo.id}` } : null}
          fontCount={FREE_FONT_COUNT}
          appLang={(await appLanguagesOf(store, app)).default}
          {...await brandingDesigns(store, app, text)}
        />
      ) : null}
      {step === "listing" ? (
        <ListingStep
          descriptionHint={k(wordsOf(app).storeDescription)}
          values={{
            androidPackage: app.androidPackage ?? "",
            iosBundleId: app.iosBundleId ?? "",
            storeTitle: app.storeTitle ?? app.appName ?? "",
            shortDescription: app.shortDescription ?? "",
            fullDescription: app.fullDescription ?? "",
            supportEmail: app.supportEmail ?? "",
            privacyUrl: app.privacyUrl ?? "",
          }}
          screenshots={{
            phone: app.phoneScreenshotIds.map((id) => ({ id, url: `/api/v1/assets/${id}` })),
            iphone: app.iphoneScreenshotIds.map((id) => ({ id, url: `/api/v1/assets/${id}` })),
            tablet: (app.tabletScreenshotIds ?? []).map((id) => ({ id, url: `/api/v1/assets/${id}` })),
            ipad: (app.ipadScreenshotIds ?? []).map((id) => ({ id, url: `/api/v1/assets/${id}` })),
          }}
          languages={[listingLangs.main, ...listingLangs.others].map((code) => ({ code, name: appLanguageName(code, lang) }))}
          auto={await autoShotsView(store, app, lang)}
          listing={{
            language: listingLangs.main,
            translations: Object.fromEntries(
              (app.listingTranslations ?? []).map((item) => [
                item.language,
                { storeTitle: item.storeTitle, shortDescription: item.shortDescription, fullDescription: item.fullDescription, captions: item.captions.join("\n") },
              ]),
            ),
            framed: Boolean(app.screenshotFrame),
            captions: (app.screenshotFrame?.captions ?? []).join("\n"),
          }}
        />
      ) : null}
      {step === "publishing" ? (
        <PublishingStep
          ios={hasFeature(current, "ios")}
          upgrade={{
            // 111 A Studio project's plans are Studio's.
            ios: lowestPlanWith(effective, (p) => hasFeature(p, "ios"), plan, studio ? "studio" : "regular"),
          }}
          teamPublishes={app.publishingMode === "managed"}
          // 283.13 The email to invite, shown where "Publish it for me" is chosen.
          teamEmail={(await appPublishingEmail(store, app)).email}
          saved={{
            play: hasStoreKeys(app).play ? { clientEmail: app.googlePlayClientEmail } : null,
            appStore: hasStoreKeys(app).appStore ? { issuerId: app.ascIssuerId, keyId: app.ascKeyId } : null,
            // 136 The client's own files only: in Yallapp's Firebase the files are Yallapp's.
            firebase: {
              android: !usesYallappFirebase(app) && Boolean(app.firebaseAndroidAssetId),
              ios: !usesYallappFirebase(app) && Boolean(app.firebaseIosAssetId),
              yallapp: yallappPush,
            },
          }}
          // 136.20 The APNs key, for iPhone notifications straight to Apple.
          apns={apnsKeyApplies(app) ? { saved: savedApnsKey(app), buildTeamId: app.appleTeamId ?? null } : null}
        />
      ) : null}

      {/* 46 Links that open the app: the link files' status, with "Check links". */}
      {step === "publishing" || complete ? (
        <Section
          titleId="h-links"
          title={
            <span className="flex items-center gap-2">
              <Icon name="link" size={22} />
              {t("setup.links")}
            </span>
          }
          description={app.backend === "wordpress" ? t("setup.linksTextSite") : t("setup.linksText")}
          actions={
            <Link href={here("/dashboard/publishing/links")} className={`${btn.secondary} h-9 px-3.5 text-sm`}>
              {t("setup.fingerprint")}
            </Link>
          }
        >
          <CheckLinksPanel last={app.linksCheck ?? null} />
        </Section>
      ) : null}

      {/* 73 The danger zone: the owner deletes the app. */}
      <AppDeletion context={context} app={app} name={name} />

      {upcoming.length ? (
        <section aria-labelledby="h-next" className="flex flex-col gap-3 pt-2">
          {/* As the page kit's group names: a small label and a rule. */}
          <h2 id="h-next" className="m-0 flex items-center gap-3 text-xs font-bold tracking-[0.4px] text-muted uppercase">
            {t("setup.comingUp")}
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
          </h2>
          <ol className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]">
            {upcoming.map((s) => (
              <li key={s} className="flex items-start gap-3 rounded-2xl border border-dashed border-line-strong bg-sand px-4 py-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-bold text-muted">{editableSteps.indexOf(s) + 1}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-[15px] font-bold">{t("setup.stepNumber", { n: editableSteps.indexOf(s) + 1, step: k(STEP_LABEL[s]) })}</span>
                  <span className="text-sm leading-relaxed text-ink-4">{t(COMING_UP[s])}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  );
}

/** 33 The Branding step's designs for the app's kind, each as the draft it makes, and the draft as it is for "Keep my pages". */
async function brandingDesigns(store: DataStore, app: App, { t, lang }: Awaited<ReturnType<typeof dashboardText>>): Promise<Pick<BrandingDesigns, "designs" | "current" | "design" | "established">> {
  const now = new Date();
  const record = await loadLayout(store, app, now);
  // 84.4 The built-in designs and the team's.
  const chosen = await findDesign(store, app.design);
  // 124.6 A Studio project's templates for the whole project first (the premium academy), shown in their real picture.
  // 132.40 In the project's main language, as choosing one writes it (app/actions/dashboard.ts).
  const main = wordsLangOf(record.draft.languages, lang);
  const words = { w: appWords(main, app.appName ?? ""), lang: main };
  const projects = await Promise.all(
    projectTemplatesFor(app).map(async (template) => {
      const name = t(`studio.tpl_${template.id}` as DashKey);
      const src = projectTemplatePicture(template);
      return {
        id: projectDesignId(template.id),
        name,
        // 258 Its main colour, put in the colour field when it is chosen.
        primary: template.project?.primary ?? null,
        description: t(`studio.tplText_${template.id}` as DashKey),
        ...(src ? { picture: { src, alt: t("studio.tplPicture", { name }) } } : {}),
        layout: await projectTemplateLayout(store, app, template, now, words),
      };
    }),
  );
  return {
    designs: [...projects, ...(await designsForApp(store, app)).map((d) => ({ id: d.id, name: d.name, description: d.description, layout: designLayout(app, d, record.draft, now) }))],
    current: record.draft,
    design: chosenProjectDesign(app) ?? (chosen && (await designFitsApp(store, chosen, app)) ? chosen.id : null),
    // 99.2 An app with pages of its own can take a design's look only.
    // 258 Or a regular app's draft with Studio pages of its own (a demo's), not yet published. A Studio project starts with Studio pages.
    established: record.published !== null || app.design != null || (!isStudioProject(app) && record.draft.pages.some((page) => page.studio)),
  };
}
