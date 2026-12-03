"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { rememberClient } from "../../search-palette";

export interface TabDef {
  id: string;
  label: string;
  count?: number | null;
  /** The count in red (Errors). */
  bad?: boolean;
}

/**
 * The sections of a client's page (and of an app's page) as tabs. Every
 * panel is on the page, the ones not chosen hidden, so their forms and
 * anchors keep working: an address with `?tab=` or a `#h-…` anchor of a
 * section opens the tab that has it. Anchors of an app's sections on the
 * client's page (`appAnchors`) go to that app's own page.
 */
export function Tabs({
  label,
  tabs,
  initial,
  panels,
  appPages,
  clientId,
}: {
  label: string;
  tabs: TabDef[];
  initial: string;
  panels: Record<string, ReactNode>;
  /** The client's apps and their pages: `#app-<id>`, `#h-plan-<id>` and other app anchors go there. */
  appPages?: Record<string, string>;
  /** Remembered for the search palette's "Recent clients". */
  clientId?: string;
}) {
  const [active, setActive] = useState(tabs.some((t) => t.id === initial) ? initial : tabs[0]!.id);
  const base = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const choose = useCallback((id: string, focus = false) => {
    setActive(id);
    if (focus) refs.current[id]?.focus();
    const url = new URL(window.location.href);
    url.searchParams.set("tab", id);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  // An anchor opens the tab that has it, or the app's page that has it.
  useEffect(() => {
    if (clientId) rememberClient(clientId);
    const follow = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash) return;
      if (appPages) {
        for (const [appId, href] of Object.entries(appPages)) {
          if (hash.endsWith(appId) && !document.getElementById(hash)) {
            window.location.replace(`${href}#${hash}`);
            return;
          }
        }
      }
      const target = document.getElementById(hash);
      const panel = target?.closest<HTMLElement>("[data-tab-panel]");
      const id = panel?.dataset.tabPanel;
      if (id) {
        setActive(id);
        requestAnimationFrame(() => target!.scrollIntoView({ block: "start" }));
      }
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [appPages, clientId]);

  const onKey = (event: React.KeyboardEvent, index: number) => {
    const rtl = document.documentElement.dir === "rtl";
    const next = event.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : event.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
    if (next) {
      event.preventDefault();
      choose(tabs[(index + next + tabs.length) % tabs.length]!.id, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      choose(tabs[0]!.id, true);
    } else if (event.key === "End") {
      event.preventDefault();
      choose(tabs[tabs.length - 1]!.id, true);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div role="tablist" aria-label={label} className="flex max-w-full gap-0.5 self-start overflow-x-auto rounded-[14px] bg-line-soft p-1">
        {tabs.map((t, i) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`${base}-panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(t.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`flex h-9 flex-none cursor-pointer items-center gap-1.5 rounded-[10px] border-0 px-3.5 text-[13.5px] font-semibold whitespace-nowrap ${on ? "bg-white text-midnight shadow-[0_1px_2px_rgba(18,19,31,0.10)]" : "bg-transparent text-muted hover:text-midnight"}`}
            >
              {t.label}
              {t.count ? <span className={`text-[11.5px] tabular-nums ${t.bad ? "font-bold text-danger" : "text-muted"}`}>{t.count}</span> : null}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`${base}-panel-${t.id}`} aria-labelledby={`${base}-tab-${t.id}`} data-tab-panel={t.id} hidden={t.id !== active} className="flex min-w-0 flex-col gap-5">
          {panels[t.id]}
        </div>
      ))}
    </div>
  );
}

export interface AppTile {
  id: string;
  name: string;
  type: string;
  status: string;
  tone: "ok" | "info" | "bad" | "muted" | "warn";
  icon: IconName;
  colour: string;
  studio: boolean;
}

const TONE: Record<AppTile["tone"], string> = { ok: "text-success", info: "text-info", bad: "text-danger", muted: "text-muted", warn: "text-warn" };
const DOT: Record<AppTile["tone"], string> = { ok: "bg-success", info: "bg-info", bad: "bg-danger", muted: "bg-faint", warn: "bg-warn" };

/** The client's apps as cards; choosing one shows its panel below. */
export function AppBrowser({ apps, panels, initial }: { apps: AppTile[]; panels: Record<string, ReactNode>; initial: string | null }) {
  const [selected, setSelected] = useState(initial ?? apps[0]?.id ?? null);
  // An anchor inside one app's panel (`#h-plan-<app>`) shows that app.
  useEffect(() => {
    const follow = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const id = hash ? document.getElementById(hash)?.closest<HTMLElement>("[data-app-panel]")?.dataset.appPanel : undefined;
      if (id) setSelected(id);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  return (
    <>
      <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr))]">
        {apps.map((a) => {
          const on = a.id === selected;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={on}
              onClick={() => setSelected(a.id)}
              data-app-tile={a.id}
              className={`flex cursor-pointer items-center gap-3.5 rounded-[20px] border-[1.5px] bg-white p-4 text-start text-midnight ${on ? "border-midnight" : "border-line hover:border-line-strong"}`}
            >
              <span aria-hidden="true" className="flex h-[52px] w-[52px] flex-none items-center justify-center rounded-2xl text-[#12131f]" style={{ background: a.colour }}>
                <Icon name={a.icon} size={26} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <strong className="truncate text-[15px] font-bold">
                  {a.name}
                  <span className="sr-only">: show this app</span>
                </strong>
                <span className="truncate text-[12.5px] text-muted">
                  {a.type}
                  {a.studio ? " · Studio" : ""}
                </span>
                <span className={`flex items-center gap-1.5 text-[12px] font-semibold ${TONE[a.tone]}`}>
                  <span aria-hidden="true" className={`h-[7px] w-[7px] rounded-full ${DOT[a.tone]}`} />
                  {a.status}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {apps.map((a) => (
        <div key={a.id} hidden={a.id !== selected} data-app-panel={a.id}>
          {panels[a.id]}
        </div>
      ))}
    </>
  );
}
