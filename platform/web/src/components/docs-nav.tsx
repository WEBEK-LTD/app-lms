"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "./icon";

export interface DocsNavGroup {
  title: string;
  links: { href: string; label: string; description?: string }[];
}

/**
 * The documentation's menu, with a search box that narrows the list. On
 * phones the list folds behind a button so the article comes first; 299.9 the
 * search box stays in view, and typing in it opens the list.
 */
/** 55 The menu's words in the page's language; `noMatch` has a {query} placeholder. */
export interface DocsNavLabels {
  menu: string;
  browse: string;
  search: string;
  noMatch: string;
  /** 93.2 The link to the search of every article's text, and its address. */
  searchAll: string;
  searchHref: string;
}

const ENGLISH: DocsNavLabels = {
  menu: "Documentation",
  browse: "Browse the documentation",
  search: "Search the documentation",
  noMatch: "No articles match “{query}”.",
  searchAll: "Search every article",
  searchHref: "/docs/search",
};

export function DocsNav({ groups, current, labels = ENGLISH }: { groups: DocsNavGroup[]; current: string; labels?: DocsNavLabels }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const listId = useId();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  const shown = groups
    .map((g) => ({ ...g, links: g.links.filter((l) => matches(`${g.title} ${l.label} ${l.description ?? ""}`)) }))
    .filter((g) => g.links.length > 0);

  return (
    <nav aria-label={labels.menu} className="flex flex-col gap-3 text-[15px] lg:gap-5">
      {/* 93.2 Typing narrows the menu; Enter searches every article's text. On a phone the search's own page has its box already. */}
      <form role="search" action={labels.searchHref} className={`flex-col gap-1.5 ${current === labels.searchHref ? "hidden lg:flex" : "flex"}`}>
        <label className="flex flex-col gap-1.5">
          <span className="sr-only">{labels.search}</span>
          <span className="relative flex items-center">
            <Icon name="search" size={20} className="pointer-events-none absolute start-3 text-muted" />
            <input
              type="search"
              name="q"
              value={query}
              maxLength={100}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setOpen(true);
              }}
              placeholder={labels.search}
              className="input input-sm ps-10"
            />
          </span>
        </label>
        {query.trim() ? (
          <Link href={`${labels.searchHref}?q=${encodeURIComponent(query.trim())}`} className="px-3 text-sm font-semibold">
            {labels.searchAll}
          </Link>
        ) : null}
      </form>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="flex h-11 items-center justify-between gap-2 rounded-xl border border-line bg-white px-4 font-semibold text-midnight lg:hidden"
      >
        <span className="flex items-center gap-2">
          <Icon name="menu_book" size={20} />
          {labels.browse}
        </span>
        <Icon name="expand_more" size={22} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div id={listId} className={`${open ? "flex" : "hidden"} flex-col gap-5 lg:flex`}>
        {shown.length === 0 ? <p className="m-0 px-3 text-sm text-muted">{labels.noMatch.replace("{query}", query)}</p> : null}
        {shown.map((group) => (
          <div key={group.title} role="group" aria-label={group.title} className="flex flex-col gap-0.5">
            <span className="px-3 pb-1.5 text-xs font-bold tracking-[1px] text-muted uppercase">{group.title}</span>
            {group.links.map((link) =>
              link.href === current ? (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current="page"
                  className="rounded-lg border-s-[3px] border-ember bg-white px-3 py-1.5 font-bold text-midnight no-underline hover:text-midnight"
                >
                  {link.label}
                </Link>
              ) : (
                <Link key={link.href} href={link.href} className="rounded-lg px-3 py-1.5 text-ink-3 no-underline hover:bg-white/70 hover:text-midnight">
                  {link.label}
                </Link>
              ),
            )}
          </div>
        ))}
      </div>
    </nav>
  );
}
