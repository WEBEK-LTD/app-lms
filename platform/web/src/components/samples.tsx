import Link from "next/link";
import { removeAllSamplesAction, removeSamplesAction } from "@/app/actions/samples";
import { SubmitButton } from "@/components/form";
import { Badge, Notice, btn } from "@/components/ui";
import { KitCallout, KitDemoLine } from "@/components/studio-page";
import { getStore } from "@/lib/data";
import { getClientContext } from "@/lib/auth/session";
import { startedFromDemo, startedFromName } from "@/lib/demo/start";
import type { App } from "@/lib/data/types";
import { dashboardText } from "@/lib/dashboard-lang";
import { richText } from "@/i18n/rich";
import { countList, LIST_PAGE, samplesLeft, sampleListsOf, type SampleList } from "@/lib/samples/lists";

/** The list page's query: `samples` asks about a list, `samplesRemoved` says what went (`<list>.<count>`). */
export interface SampleQuery {
  samples?: string;
  samplesRemoved?: string;
}

/**
 * 110.2 Above a dashboard list with sample entries: how many it has and
 * "Remove all samples"; after the owner's first own entry
 * (`?samples=<list>`), the question whether to remove them now; after
 * removing (`?samplesRemoved=<list>.<n>`), what went.
 */
export async function SampleEntries({ app, list, query }: { app: App; list: SampleList; query: SampleQuery }) {
  if (!sampleListsOf(app).includes(list)) return null;
  const { t } = await dashboardText();
  // `<list>.<count>`: two lists can share a page (a salon's services and its team).
  const [removedList, removedCount] = (query.samplesRemoved ?? "").split(".");
  const removed = removedList === list && removedCount ? Number(removedCount) : null;
  const { samples } = await countList(await getStore(), app, list);
  const done =
    removed !== null && Number.isSafeInteger(removed) ? (
      <Notice tone="success" icon="check_circle" role="status">
        {t("samples.removed", { count: removed })}
      </Notice>
    ) : null;
  if (samples === 0) return done;
  const form = (label: string, variant: "primary" | "secondary") => (
    <form action={removeSamplesAction}>
      <input type="hidden" name="list" value={list} />
      <SubmitButton variant={variant} className="h-10 px-4 text-sm">
        {label}
      </SubmitButton>
    </form>
  );
  if (query.samples === list) {
    return (
      <div data-samples={list}>
        <Notice tone="warn" icon="help" role="status">
          <p className="m-0 font-bold">{t("samples.askTitle")}</p>
          <p className="m-0">{t("samples.askText")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {form(t("samples.askYes"), "primary")}
            <Link href={LIST_PAGE[list]} className={`${btn.secondary} h-10 px-4 text-sm`}>
              {t("samples.askNo")}
            </Link>
          </div>
        </Notice>
      </div>
    );
  }
  return (
    <div data-samples={list} className="flex max-w-full flex-col gap-3">
      {done}
      {/* 132.151 A slim peach line beside the page's tabs: how many, removing them, what they are behind "More about this", and a close. */}
      <KitDemoLine
        id={list}
        title={t("samples.banner", { count: samples })}
        text={t("samples.bannerText")}
        learnLabel={t("studioPage.helpSection")}
        closeLabel={t("common.close")}
        action={
          <form action={removeSamplesAction} className="contents">
            <input type="hidden" name="list" value={list} />
            <button type="submit" className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-bold text-inherit underline underline-offset-[3px]">
              {t("samples.removeAll")}
            </button>
          </form>
        }
      />
    </div>
  );
}

/**
 * The "Sample" badge of an entry in a dashboard list. 127 In an app started
 * from a demo on /start, its entries are the demo's: "From <demo> · change"
 * (the row opens the entry to change it).
 */
export async function SampleBadge({ sample }: { sample: boolean | undefined }) {
  if (!sample) return null;
  const { t } = await dashboardText();
  const app = (await getClientContext())?.app ?? null;
  const demo = app ? startedFromDemo(app) : null;
  const from = app ? startedFromName(app, t) : null;
  if (demo && from) {
    return (
      <span data-from-demo={demo}>
        <Badge tone="info">{t("start.first.from", { demo: from })}</Badge>
      </span>
    );
  }
  return <Badge tone="info">{t("samples.badge")}</Badge>;
}

/** 110.2 On Builds and Publishing: the app can't go to the stores while sample entries are left. */
export async function SamplesStoreNotice({ app }: { app: App }) {
  const left = await samplesLeft(await getStore(), app);
  if (!left.length) return null;
  const { t } = await dashboardText();
  const count = left.reduce((sum, l) => sum + l.count, 0);
  return (
    // 132.140 One quiet strip of the premium kit, as on Builds' and Publishing's other notes.
    <div data-samples-guard="">
      <KitCallout tone="warn" icon="warning" role="status">
        {richText(t("samples.stores", { count }), { link: (chunk) => <Link href={LIST_PAGE[left[0]!.list]}>{chunk}</Link> })}
      </KitCallout>
    </div>
  );
}

/**
 * Templates = demos: on the app's overview while it has sample entries (an
 * app started from a demo has the demo's in many lists): how many, where to
 * see them and "Remove all sample data" in one click; after removing
 * (`?samplesRemoved=all.<n>`), what went.
 */
export async function AllSamples({ app, back, removed }: { app: App; back: "/dashboard" | "/studio/project"; removed?: string | string[] }) {
  const { t } = await dashboardText();
  const left = await samplesLeft(await getStore(), app);
  const [list, count] = (typeof removed === "string" ? removed : "").split(".");
  const gone = list === "all" && count ? Number(count) : null;
  const done =
    gone !== null && Number.isSafeInteger(gone) ? (
      <Notice tone="success" icon="check_circle" role="status">
        {t("samples.removed", { count: gone })}
      </Notice>
    ) : null;
  if (!left.length) return done;
  const total = left.reduce((sum, l) => sum + l.count, 0);
  // A Studio project's pages are the dashboard's, in the project's own frame.
  const page = back === "/studio/project" ? LIST_PAGE[left[0]!.list].replace(/^\/dashboard/, "/studio/project") : LIST_PAGE[left[0]!.list];
  return (
    <div data-samples="all" className="flex flex-col gap-3">
      {done}
      <Notice tone="info" icon="info">
        <p className="m-0 font-bold">{t("samples.allTitle", { count: total })}</p>
        <p className="m-0">{t("samples.allText")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <form action={removeAllSamplesAction}>
            <input type="hidden" name="back" value={back} />
            <SubmitButton variant="secondary" className="h-10 px-4 text-sm">
              {t("samples.removeEverything")}
            </SubmitButton>
          </form>
          <Link href={page} className={`${btn.secondary} h-10 px-4 text-sm`}>
            {t("samples.seeThem")}
          </Link>
        </div>
      </Notice>
    </div>
  );
}
