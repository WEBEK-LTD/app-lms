"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui";

/** 269 Admin › SEO's pages, as tabs under the title. */
export const SEO_PAGES = [
  { href: "/admin/seo", label: "Overview" },
  { href: "/admin/seo/pages", label: "Pages" },
  { href: "/admin/seo/audit", label: "Audit" },
  { href: "/admin/seo/links", label: "Links" },
  { href: "/admin/seo/speed", label: "Speed" },
  { href: "/admin/seo/rankings", label: "Rankings" },
  { href: "/admin/seo/keywords", label: "Keywords" },
  { href: "/admin/seo/redirects", label: "Redirects" },
  { href: "/admin/seo/changes", label: "Changes" },
  { href: "/admin/seo/competitors", label: "Competitors" },
  { href: "/admin/seo/settings", label: "Settings" },
] as const;

export function SeoTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="SEO pages" className="flex flex-wrap gap-1.5">
      {SEO_PAGES.map((item) => {
        // 277 A tab's own pages too (a page's editor is under Pages).
        const current = pathname === item.href || (item.href !== "/admin/seo" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={`flex h-9 items-center rounded-full border px-3.5 text-sm no-underline ${
              current ? "border-midnight bg-midnight font-bold text-white hover:text-white" : "border-line bg-white text-ink-3 hover:border-midnight hover:text-midnight"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** 277 What the Pages, Speed, Redirects and Settings actions did. */
const PAGE_NOTES: Record<string, { tone: "success" | "warn" | "danger" | "info"; text: string }> = {
  page_saved: { tone: "success", text: "Saved. The page shows it within a few minutes, and it's on the Changes page with an undo." },
  page_unchanged: { tone: "info", text: "Nothing changed." },
  page_missing: { tone: "warn", text: "That page isn't one of the website's pages the SEO bot looks after." },
  page_too_long: { tone: "warn", text: "A title can be up to 255 characters and a description up to 500 (search engines show far less: see the preview)." },
  page_registration: { tone: "warn", text: "Company registration or tax details don't go in a page's title or description." },
  page_image: { tone: "warn", text: "The share image must be an https:// address or a path of the site, like /brand/og.png." },
  page_home_confirm: { tone: "warn", text: "The home page wasn't hidden: confirm it first. Hiding it takes the whole site's main page out of search results." },
  page_hidden: { tone: "success", text: "Hidden from search engines (noindex) and taken out of the sitemap." },
  page_shown: { tone: "success", text: "Search engines may show the page again." },
  page_unlisted: { tone: "success", text: "Taken out of the sitemap. Search engines can still find it through links." },
  page_listed: { tone: "success", text: "Back in the sitemap." },
  page_locked: { tone: "success", text: "Locked: the SEO bot never changes this page." },
  page_unlocked: { tone: "success", text: "Unlocked: the SEO bot may fix this page again." },
  page_released: { tone: "success", text: "The SEO bot may improve this page's texts again from its next run." },
  speed_started: { tone: "info", text: "Speed check started. Google takes 10 to 30 seconds a page: the results show here in a minute." },
  speed_local: { tone: "warn", text: "Google can only check a public https address; this server's address isn't one." },
  speed_none: { tone: "info", text: "Every page was checked this week already." },
  redirect_added: { tone: "success", text: "Redirect added. It works within a minute." },
  redirect_saved: { tone: "success", text: "Redirect saved." },
  redirect_removed: { tone: "success", text: "Redirect removed." },
  redirect_fixed: { tone: "success", text: "The redirect now goes straight to the end of the chain." },
  redirect_invalid: { tone: "warn", text: "Give both addresses as paths of the site, like /old-page and /pricing." },
  redirect_self: { tone: "warn", text: "A redirect can't go to its own address." },
  redirect_loop: { tone: "warn", text: "That would go round in a circle back to where it started. Nothing was saved." },
  redirect_live: { tone: "warn", text: "That address is a live page of the site, so a redirect from it would never be used. Redirect an old or mistyped address." },
  redirect_taken: { tone: "warn", text: "There's a redirect from that address for that language already." },
  report_on: { tone: "success", text: "You'll get the weekly SEO report by email." },
  report_off: { tone: "success", text: "You won't get the weekly SEO report by email." },
};

/** 280 What Admin › SEO › Settings' sections did (`why` says what was wrong). */
const SITE_NOTES: Record<string, { tone: "success" | "warn" | "danger" | "info"; text: string }> = {
  site_saved: { tone: "success", text: "Saved. The website's pages use it within a minute or two." },
  site_unchanged: { tone: "info", text: "Nothing changed." },
  site_invalid: { tone: "warn", text: "Nothing was saved: something isn't right." },
  site_confirm: { tone: "warn", text: "Nothing was saved: it needs the confirmation ticked." },
  site_undone: { tone: "success", text: "The section is as it was before its last change." },
  site_no_undo: { tone: "info", text: "There's no earlier change to go back to." },
  indexnow_key: { tone: "success", text: "A new IndexNow key is in use. The old key's file no longer answers." },
  indexnow_off: { tone: "warn", text: "Switch IndexNow on first." },
  indexnow_local: { tone: "warn", text: "IndexNow can only read a public https address; this server's address isn't one." },
  indexnow_sent: { tone: "success", text: "Sending the sitemap's pages to IndexNow. The result shows below in a minute." },
};

/** What the last action did (`?note=`), in a line. */
const NOTES: Record<string, { tone: "success" | "warn" | "danger" | "info"; text: string }> = {
  ran: { tone: "success", text: "The SEO bot ran. Its changes are on the Changes page." },
  running: { tone: "info", text: "The SEO bot started and has more to do: it carries on within 10 minutes, or press Run now again." },
  failed: { tone: "danger", text: "The SEO bot stopped with an error. Its run says why; try again later." },
  paused: { tone: "info", text: "The SEO bot is paused: it keeps checking and changes nothing." },
  resumed: { tone: "success", text: "The SEO bot works again." },
  undone: { tone: "success", text: "Undone. The page shows its earlier text, and the bot leaves that text alone from now on." },
  undo_newer: { tone: "warn", text: "That text changed again later. Undo the newer change first." },
  undo_missing: { tone: "warn", text: "That change isn't there or was undone already." },
  competitor_added: { tone: "success", text: "Competitor page added." },
  competitor_removed: { tone: "success", text: "Removed." },
  competitor_reset: { tone: "success", text: "The competitors are those the compare pages name again." },
  competitor_invalid: { tone: "warn", text: "Give a name and a public web address (https://…)." },
  competitor_known: { tone: "warn", text: "That page is in the list already." },
  competitor_full: { tone: "warn", text: "The list is full: up to 15 competitors, 6 pages each." },
  settings_saved: { tone: "success", text: "Settings saved." },
  settings_invalid: { tone: "warn", text: "Changes a run: 0 to 100. Competitor pages a run: 0 to 30. Pages read for links: 0 to 2000. Pages checked for speed: 0 to 20." },
  gsc_connected: { tone: "success", text: "Search Console is connected. The next run reads its queries." },
  gsc_no_property: { tone: "warn", text: "Connected, but this Google account can't read the site's Search Console property. Connect with an account that can." },
  gsc_disconnected: { tone: "success", text: "Search Console is disconnected and Google's access was revoked." },
  gsc_denied: { tone: "warn", text: "Google's sign-in was cancelled. Nothing changed." },
  gsc_state: { tone: "warn", text: "That sign-in link was old or not yours. Press Connect again." },
  gsc_failed: { tone: "danger", text: "Google didn't complete the connection. Try again." },
  gsc_unset: { tone: "warn", text: "Search Console isn't set up on the server yet (see below)." },
  // 277 Pages, speed, redirects and the weekly report.
  ...PAGE_NOTES,
  ...SITE_NOTES,
};

export function SeoNote() {
  const params = useSearchParams();
  const note = params.get("note");
  const found = note ? NOTES[note] : undefined;
  if (!found) return null;
  // 280 What a settings form got wrong, as the server said it.
  const why = note?.startsWith("site_") ? params.get("why")?.slice(0, 300) : null;
  return (
    <Notice tone={found.tone} icon={found.tone === "success" ? "check_circle" : found.tone === "danger" ? "error" : "info"} role="status">
      {found.text}
      {why ? <span className="mt-1 block">{why}</span> : null}
    </Notice>
  );
}
