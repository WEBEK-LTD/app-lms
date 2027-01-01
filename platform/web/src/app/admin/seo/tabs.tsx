"use client";

import Link from "@/app/admin/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Notice } from "@/components/ui";
import { tabClass, tabsBox } from "@/app/admin/kit";
import { seoNote } from "./notes";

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
    <nav aria-label="SEO pages" className={tabsBox}>
      {SEO_PAGES.map((item) => {
        // 277 A tab's own pages too (a page's editor is under Pages).
        const current = pathname === item.href || (item.href !== "/admin/seo" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={tabClass(current)}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SeoNote() {
  const params = useSearchParams();
  const note = params.get("note");
  const found = seoNote(note);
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
