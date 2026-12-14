"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { manageClientAction } from "@/app/actions/admin";
import { licenseKeyForCopyAction, searchClientsAction, type PaletteClient } from "@/app/actions/admin-search";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { matchShortcuts } from "./page-shortcuts";

/**
 * The admin's search palette: opened from the search field in the admin's
 * header, Ctrl K (⌘ K) or "/", from every admin page. Results come from
 * the server as the team member types (searchClientsAction); a client's
 * row offers its next step, WhatsApp, opening their account and copying
 * their key (for those who may see keys).
 */

const RECENT_KEY = "yallapp-admin-recent-clients";

const SCOPES: { id: string; label: string; icon: IconName }[] = [
  { id: "all", label: "All", icon: "search" },
  { id: "name", label: "Name", icon: "person" },
  { id: "phone", label: "Phone", icon: "call" },
  { id: "email", label: "Email", icon: "mail" },
  { id: "site", label: "Website", icon: "language" },
  { id: "app", label: "App", icon: "apps" },
  { id: "key", label: "License key", icon: "key" },
];

export const STATUS_PILL: Record<PaletteClient["statusTone"], string> = {
  ok: "bg-success-bg text-success",
  info: "bg-info-bg text-info",
  warn: "bg-warn-bg text-warn",
  bad: "bg-danger-bg text-danger",
  muted: "bg-line-soft text-muted",
};

/** The soft tiles behind a client's initials (the same in both themes, with dark text). */
export const AVATAR_TILE: Record<1 | 2 | 3 | 4 | 5, string> = { 1: "bg-tile-1", 2: "bg-tile-2", 3: "bg-tile-3", 4: "bg-tile-4", 5: "bg-tile-5" };

/** Remembers a client the team member opened, for "Recent clients" (this browser only). */
export function rememberClient(id: string): void {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as unknown;
    const ids = (Array.isArray(list) ? list : []).filter((x): x is string => typeof x === "string" && x !== id);
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...ids].slice(0, 6)));
  } catch {
    // Nothing kept: the palette shows the newest clients instead.
  }
}

function recentClients(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as unknown;
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

function primaryHref(c: PaletteClient): string {
  return c.action === "Manage" ? `/admin/clients/${c.id}` : `/admin/clients?client=${c.id}`;
}

/** Whether a key press happened while typing in a field (so "/" types a slash there). */
function typing(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function SearchPalette({ canOpenAsClient }: { canOpenAsClient: boolean }) {
  const [open, setOpen] = useState(false);
  // ⌘ on Apple computers, Ctrl elsewhere (Ctrl on the server).
  const mac = useSyncExternalStore(
    () => () => undefined,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.key === "k" || event.key === "K") && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !typing(event.target)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        data-search-trigger=""
        className="flex h-11 min-w-0 flex-1 cursor-text items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 text-start text-[14px] text-muted hover:border-line-strong sm:max-w-[440px]"
      >
        <Icon name="search" size={20} />
        <span className="min-w-0 flex-1 truncate">Find a client, app, key or website…</span>
        <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-sans text-[11px] text-muted sm:inline">{mac ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      {open ? <PaletteDialog onClose={close} canOpenAsClient={canOpenAsClient} mac={mac} /> : null}
    </>
  );
}

function PaletteDialog({ onClose, canOpenAsClient, mac }: { onClose: () => void; canOpenAsClient: boolean; mac: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("all");
  const [items, setItems] = useState<PaletteClient[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sel, setSel] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const openForm = useRef<HTMLFormElement>(null);
  const openId = useRef<HTMLInputElement>(null);
  const asked = useRef(0);
  const listId = useId();

  useEffect(() => {
    input.current?.focus();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  // Searches as the team member types, a moment after the last key.
  useEffect(() => {
    const ask = ++asked.current;
    const timer = window.setTimeout(
      () => {
        startTransition(async () => {
          const result = await searchClientsAction(q, scope, recentClients()).catch(() => ({ ok: false as const, error: "The search didn't answer. Try again." }));
          if (ask !== asked.current) return;
          setLoaded(true);
          if (result.ok) {
            setItems(result.items);
            setError(null);
          } else setError(result.error);
          setSel(0);
        });
      },
      q ? 180 : 0,
    );
    return () => window.clearTimeout(timer);
  }, [q, scope]);

  const go = (c: PaletteClient, href: string) => {
    rememberClient(c.id);
    onClose();
    router.push(href);
  };
  const whatsapp = (c: PaletteClient) => {
    rememberClient(c.id);
    window.open(`https://wa.me/${c.whatsapp}`, "_blank", "noopener,noreferrer");
  };
  const openAsClient = (c: PaletteClient) => {
    if (!canOpenAsClient || !openForm.current || !openId.current) return;
    rememberClient(c.id);
    openId.current.value = c.id;
    openForm.current.requestSubmit();
  };
  const copyKey = async (c: PaletteClient) => {
    const result = await licenseKeyForCopyAction(c.id);
    if (!result.ok) {
      setCopied(result.error);
      return;
    }
    try {
      await navigator.clipboard.writeText(result.key);
      setCopied(`${c.name}'s license key was copied.`);
    } catch {
      setCopied("The browser didn't allow copying.");
    }
  };

  const current = items[Math.min(sel, Math.max(items.length - 1, 0))];
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    const inInput = event.target === input.current;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (inInput && items.length) list.current?.focus();
      else setSel((s) => Math.min(s + 1, Math.max(items.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (sel === 0) input.current?.focus();
      else setSel((s) => Math.max(s - 1, 0));
    } else if (event.key === "Enter" && current && (inInput || event.target === list.current)) {
      event.preventDefault();
      go(current, `/admin/clients/${current.id}`);
    } else if (!inInput && event.target === list.current && current && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // On the results, the letters act on the chosen client.
      const k = event.key.toLowerCase();
      if (k === "a") {
        event.preventDefault();
        go(current, primaryHref(current));
      } else if (k === "w") {
        event.preventDefault();
        whatsapp(current);
      } else if (k === "l") {
        event.preventDefault();
        openAsClient(current);
      } else if (event.key.length === 1) {
        // Any other letter goes back to the field.
        input.current?.focus();
      }
    }
  };

  const heading = !q.trim() ? "Recent clients" : items.length === 1 ? "1 found" : `${items.length} found`;
  const kbd = "rounded-[5px] border border-line px-1.5 font-sans text-[11px]";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-midnight/40 px-3 pt-[8vh] in-dark:bg-black/60" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Find a client" onKeyDown={onKeyDown} className="flex max-h-[84vh] w-full max-w-[820px] flex-col overflow-hidden rounded-[22px] border border-line bg-white text-midnight shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <label className="flex items-center gap-3 border-b border-line px-5 py-4">
          <Icon name="search" size={24} className="text-muted" />
          <span className="sr-only">Search clients by name, phone, email, website, app or license key</span>
          <input
            ref={input}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, phone, email, website, app or license key…"
            autoComplete="off"
            spellCheck={false}
            aria-controls={listId}
            className="min-w-0 flex-1 border-0 bg-transparent text-[18px] font-medium text-midnight outline-none placeholder:text-muted"
          />
          <kbd className={`${kbd} py-0.5 text-muted`}>Esc</kbd>
        </label>

        <div role="group" aria-label="Search in" className="flex flex-wrap gap-2 border-b border-line px-5 py-3">
          {SCOPES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scope === s.id}
              onClick={() => {
                setScope(s.id);
                input.current?.focus();
              }}
              className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold ${scope === s.id ? "border-midnight bg-midnight text-ivory" : "border-line bg-transparent text-midnight hover:border-line-strong"}`}
            >
              <Icon name={s.icon} size={16} />
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex min-h-[300px] flex-col gap-0.5 overflow-y-auto px-3 py-2.5">
          {/* 269 Admin pages found by name ("seo", "keywords"…). */}
          {matchShortcuts(q).length ? (
            <nav aria-label="Admin pages" className="flex flex-col gap-0.5 border-b border-line-soft pb-2">
              <span className="px-2.5 py-2 text-[11.5px] font-bold tracking-[0.06em] text-muted uppercase">Pages</span>
              {matchShortcuts(q).map((page) => (
                <a
                  key={page.href}
                  href={page.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    router.push(page.href);
                  }}
                  className="flex items-center gap-3 rounded-[14px] px-3 py-2 text-[14.5px] font-semibold text-midnight no-underline hover:bg-sand hover:text-midnight"
                >
                  <Icon name={page.icon} size={20} className="text-muted" />
                  {page.label}
                </a>
              ))}
            </nav>
          ) : null}
          <div aria-live="polite" className="px-2.5 py-2 text-[11.5px] font-bold tracking-[0.06em] text-muted uppercase">
            {loaded ? heading : "Searching…"}
          </div>
          {error ? (
            <p role="alert" className="m-0 px-3 py-2 text-sm font-semibold text-danger">
              {error}
            </p>
          ) : null}
          <div ref={list} id={listId} role="listbox" aria-label="Clients" tabIndex={-1} aria-activedescendant={current ? `${listId}-${current.id}` : undefined} className="flex flex-col gap-0.5 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-midnight">
            {items.map((c, i) => {
              const on = i === sel;
              return (
                <div
                  key={c.id}
                  id={`${listId}-${c.id}`}
                  role="option"
                  aria-selected={on}
                  onMouseEnter={() => setSel(i)}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("button,a")) return;
                    go(c, `/admin/clients/${c.id}`);
                  }}
                  className={`flex cursor-pointer flex-wrap items-center gap-3.5 rounded-[14px] px-3 py-2.5 sm:flex-nowrap ${on ? "bg-sand" : ""}`}
                >
                  <span aria-hidden="true" className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl text-[14px] font-extrabold text-[#12131f] ${AVATAR_TILE[c.tone]}`}>
                    {c.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[14.5px]">{c.name}</strong>
                      <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${STATUS_PILL[c.statusTone]}`}>{c.status}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[12.5px] text-muted">{c.field ? `Matched on ${c.matched}` : c.matched}</div>
                  </div>
                  <div className={`flex gap-1.5 ${on ? "" : "sm:invisible"}`}>
                    <button type="button" onClick={() => go(c, primaryHref(c))} className="h-[34px] cursor-pointer rounded-[10px] border-0 bg-midnight px-3 text-[12.5px] font-bold text-ivory">
                      {c.action}
                      <span className="sr-only"> {c.name}</span>
                    </button>
                    <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" onClick={() => rememberClient(c.id)} aria-label={`WhatsApp ${c.name}`} className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-line text-midnight no-underline">
                      <Icon name="chat" size={18} />
                    </a>
                    {canOpenAsClient ? (
                      <button type="button" onClick={() => openAsClient(c)} aria-label={`Open ${c.name}'s account as the client`} className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] border border-line bg-transparent text-midnight">
                        <Icon name="login" size={18} />
                      </button>
                    ) : null}
                    {c.canCopyKey ? (
                      <button type="button" onClick={() => void copyKey(c)} aria-label={`Copy ${c.name}'s license key`} className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] border border-line bg-transparent text-midnight">
                        <Icon name="key" size={18} />
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          {loaded && !error && q.trim() && items.length === 0 ? (
            <p className="m-0 px-3 py-10 text-center text-sm text-muted">No client matches &ldquo;{q.trim()}&rdquo;. Try a phone number, a website or part of a license key.</p>
          ) : null}
          {copied ? <p className="m-0 px-3 py-2 text-sm font-semibold text-success">{copied}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line bg-sand px-5 py-3 text-[12px] text-muted">
          <span>
            <kbd className={kbd}>↑</kbd> <kbd className={kbd}>↓</kbd> move
          </span>
          <span>
            <kbd className={kbd}>Enter</kbd> open client
          </span>
          <span>
            <kbd className={kbd}>A</kbd> activate / renew
          </span>
          <span>
            <kbd className={kbd}>W</kbd> WhatsApp
          </span>
          {canOpenAsClient ? (
            <span>
              <kbd className={kbd}>L</kbd> log in as client
            </span>
          ) : null}
          <span className="ms-auto">
            Open from anywhere in the admin: <kbd className={kbd}>{mac ? "⌘ K" : "Ctrl K"}</kbd> or <kbd className={kbd}>/</kbd>
          </span>
        </div>
        {canOpenAsClient ? (
          <form ref={openForm} action={manageClientAction} hidden>
            <input ref={openId} type="hidden" name="clientId" defaultValue="" />
          </form>
        ) : null}
      </div>
    </div>
  );
}
