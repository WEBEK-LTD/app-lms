"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui";

/** 269 Admin › SEO's pages, as tabs under the title. */
export const SEO_PAGES = [
  { href: "/admin/seo", label: "Overview" },
  { href: "/admin/seo/audit", label: "Audit" },
  { href: "/admin/seo/keywords", label: "Keywords" },
  { href: "/admin/seo/changes", label: "Changes" },
  { href: "/admin/seo/competitors", label: "Competitors" },
  { href: "/admin/seo/settings", label: "Settings" },
] as const;

export function SeoTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="SEO pages" className="flex flex-wrap gap-1.5">
      {SEO_PAGES.map((item) => {
        const current = pathname === item.href;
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
  settings_invalid: { tone: "warn", text: "Changes a run: 0 to 100. Competitor pages a run: 0 to 30." },
  gsc_connected: { tone: "success", text: "Search Console is connected. The next run reads its queries." },
  gsc_no_property: { tone: "warn", text: "Connected, but this Google account can't read the site's Search Console property. Connect with an account that can." },
  gsc_disconnected: { tone: "success", text: "Search Console is disconnected and Google's access was revoked." },
  gsc_denied: { tone: "warn", text: "Google's sign-in was cancelled. Nothing changed." },
  gsc_state: { tone: "warn", text: "That sign-in link was old or not yours. Press Connect again." },
  gsc_failed: { tone: "danger", text: "Google didn't complete the connection. Try again." },
  gsc_unset: { tone: "warn", text: "Search Console isn't set up on the server yet (see below)." },
};

export function SeoNote() {
  const note = useSearchParams().get("note");
  const found = note ? NOTES[note] : undefined;
  if (!found) return null;
  return (
    <Notice tone={found.tone} icon={found.tone === "success" ? "check_circle" : found.tone === "danger" ? "error" : "info"} role="status">
      {found.text}
    </Notice>
  );
}
