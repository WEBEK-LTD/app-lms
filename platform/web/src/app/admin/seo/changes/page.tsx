import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { undoSeoChangeAction } from "@/app/actions/admin-seo";
import { Icon } from "@/components/icon";
import { Badge, btn, formatDateTime } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { FIELD_LABEL } from "@/lib/seo-bot/fields";
import { seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoChange } from "@/lib/seo-bot/types";
import { cell, PageLink, PauseButton, Said, Table } from "../shared";

export const metadata: Metadata = { title: "SEO changes" };
export const dynamic = "force-dynamic";

const PER_PAGE = 50;

const REASON_LABEL: Record<SeoChange["reason"], string> = {
  title_long: "Title too long",
  title_short: "Title too short",
  title_missing: "Title missing",
  title_duplicate: "Same title as another page",
  desc_long: "Description too long",
  desc_short: "Description too short",
  desc_missing: "Description missing",
  desc_duplicate: "Same description as another page",
  keyword_gsc: "Searched words (Search Console)",
  keyword_gap: "Competitors' words (the gap)",
  manual: "Set by the team",
  keyword_focus: "The page's focus keyword",
};

/** 269 Admin › SEO › Changes: every change the bot (277: and the team) made, newest first, with what it replaced and an undo; and the switch that pauses the bot. */
export default async function SeoChangesPage({ searchParams }: PageProps<"/admin/seo/changes">) {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const params = await searchParams;
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));
  const store = await getStore();
  const [setting, { items, total }] = await Promise.all([seoBotSetting(store), store.listSeoChanges({ offset: (page - 1) * PER_PAGE, limit: PER_PAGE })]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4">
        <div className="flex min-w-[240px] flex-1 flex-col gap-0.5">
          <span className="font-bold">{setting.paused ? "The bot is paused" : "The bot is working"}</span>
          <span className="text-sm text-muted">
            {setting.paused ? "It keeps checking the pages and reading keywords, and changes nothing until it's resumed." : "It changes texts by itself on each run, up to the number set in Settings."}
          </span>
        </div>
        <PauseButton paused={setting.paused} from="/admin/seo/changes" edit={edit} />
      </div>

      <Table label="Changes" head={["When", "Page", "What changed", "Why", ""]} minWidth={980} empty={items.length ? undefined : "No changes yet."}>
        {items.map((change) => (
          <tr key={change.id} className={`border-t border-line-soft ${change.undoneAt ? "opacity-60" : ""}`}>
            <td className={`${cell} whitespace-nowrap`}>
              {formatDateTime(change.createdAt)}
              <span className="block text-xs text-muted">{change.createdBy}</span>
            </td>
            <td className={`${cell} w-[200px]`}>
              <PageLink path={change.path} lang={change.lang} />
            </td>
            <td className={cell}>
              <span className="mb-1 block text-xs font-bold text-muted uppercase">{FIELD_LABEL[change.field]}</span>
              <span className="block text-[13px] text-muted line-through">
                <Said text={change.beforeText} lang={change.lang} />
              </span>
              <span className="mt-1 block">
                <Said text={change.afterText} lang={change.lang} />
              </span>
            </td>
            <td className={`${cell} w-[200px]`}>
              <span className="block">{REASON_LABEL[change.reason]}</span>
              {change.keyword ? (
                <span className="mt-1 block">
                  <Badge tone="info">{change.keyword}</Badge>
                </span>
              ) : null}
            </td>
            <td className={`${cell} w-[150px]`}>
              {change.undoneAt ? (
                <span className="text-xs text-muted">
                  Undone {formatDateTime(change.undoneAt)}
                  <span className="block break-all">{change.undoneBy}</span>
                </span>
              ) : edit ? (
                <form action={undoSeoChangeAction}>
                  <input type="hidden" name="id" value={change.id} />
                  <input type="hidden" name="from" value="/admin/seo/changes" />
                  <button type="submit" className={`${btn.pill} h-9`}>
                    <Icon name="undo" size={18} />
                    Undo<span className="sr-only"> the change to {change.path}</span>
                  </button>
                </form>
              ) : null}
            </td>
          </tr>
        ))}
      </Table>

      <nav aria-label="Change pages" className="flex flex-wrap items-center gap-3 text-sm">
        {page > 1 ? <Link href={`/admin/seo/changes?page=${page - 1}`}>Newer</Link> : null}
        <span className="text-muted">
          Page {Math.min(page, pages)} of {pages} · {total} {total === 1 ? "change" : "changes"}
        </span>
        {page < pages ? <Link href={`/admin/seo/changes?page=${page + 1}`}>Older</Link> : null}
      </nav>
    </>
  );
}
