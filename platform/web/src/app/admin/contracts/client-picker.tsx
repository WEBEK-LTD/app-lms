"use client";

import { useEffect, useRef, useState } from "react";
import { contractClientsAction } from "@/app/actions/admin-contracts";
import { FieldError } from "@/components/form";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import type { ContractClient } from "@/lib/contracts/clients";

/**
 * 317.13 The client a contract is for, chosen from the list of clients by
 * name, app or email (the admin's own search): nobody types an ID. The form
 * gets the client's id as `account`.
 */
export function ClientPicker({ chosen, onChoose, error }: { chosen: ContractClient | null; onChoose: (client: ContractClient | null) => void; error?: string }) {
  const [query, setQuery] = useState("");
  /** Null while the first list is on its way. */
  const [found, setFound] = useState<ContractClient[] | null>(null);
  const [failed, setFailed] = useState(false);
  const asked = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const open = chosen === null;
  useEffect(() => {
    if (!open) return;
    const mine = ++asked.current;
    const timer = setTimeout(
      () => {
        contractClientsAction(query)
          .then((list) => {
            // A slower, older answer never replaces a newer one.
            if (mine !== asked.current) return;
            setFound(list);
            setFailed(false);
          })
          .catch(() => {
            if (mine === asked.current) setFailed(true);
          });
      },
      query ? 250 : 0,
    );
    return () => clearTimeout(timer);
  }, [open, query]);

  if (chosen) {
    return (
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-sm font-semibold">Client</span>
        <input type="hidden" name="account" value={chosen.id} />
        <div data-contract-client={chosen.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] border border-line-strong bg-white px-3 py-2.5">
          <ClientWords client={chosen} />
          <button
            type="button"
            onClick={() => {
              onChoose(null);
              setTimeout(() => input.current?.focus(), 0);
            }}
            className={`${btn.pill} h-9 cursor-pointer`}
          >
            Choose another
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor="f-client-search" className="text-sm font-semibold">
        Client
      </label>
      <input
        ref={input}
        id="f-client-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          // Enter chooses the only one left; it never sends the form.
          e.preventDefault();
          if (found?.length === 1) onChoose(found[0]!);
        }}
        placeholder="Name, app or email"
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "f-client-search-error" : undefined}
        aria-controls="f-client-list"
        className="input input-sm"
      />
      <FieldError id="f-client-search-error" error={error} />
      <ul id="f-client-list" aria-label="Clients" className="m-0 max-h-[280px] list-none overflow-y-auto rounded-[10px] border border-line p-0">
        {(found ?? []).map((c) => (
          <li key={c.id} className="border-b border-line-soft last:border-b-0">
            <button type="button" onClick={() => onChoose(c)} className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-3 py-2.5 text-start text-midnight hover:bg-ivory">
              <ClientWords client={c} />
              <Icon name="chevron_right" size={18} className="shrink-0 text-muted" />
            </button>
          </li>
        ))}
        {found?.length ? null : (
          <li role="status" className="px-3 py-3 text-[13px] text-muted">
            {failed ? "The list didn't load. Type again to try once more." : found ? "No client has this name, app or email." : "Loading the clients…"}
          </li>
        )}
      </ul>
    </div>
  );
}

function ClientWords({ client }: { client: ContractClient }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-sm font-semibold break-words">{client.name}</span>
      <span className="text-[13px] break-words text-muted">
        {client.email}
        {client.apps ? ` · ${client.apps}` : ""}
      </span>
    </span>
  );
}
