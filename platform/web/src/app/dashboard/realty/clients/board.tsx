"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { moveRealtyLeadAction } from "@/app/actions/realty";
import { useDashT } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import type { DashKey } from "@/i18n/dashboard";
import { REALTY_STAGES, type RealtyStage } from "@/lib/realty/types";

export interface BoardLead {
  id: number;
  name: string;
  stage: RealtyStage;
  /** What they want, and their budget or the unit they are taking. */
  line: string | null;
  money: string | null;
  source: string;
  /** "Late by 2 hours", "Today 11:00", or how long ago they came. */
  when: string;
  late: boolean;
  agent: string | null;
}

const COLUMNS = REALTY_STAGES.filter((s) => s !== "lost");

/**
 * 310 The clients in columns, one for each stage. A card is dragged to
 * another stage, or moved from its own menu (a phone, a keyboard); it moves
 * at once, and goes back with the reason when the office can't have it there.
 */
export function Board({ leads, totals }: { leads: BoardLead[]; totals: Record<RealtyStage, number> }) {
  const t = useDashT();
  const [, start] = useTransition();
  const [shown, move] = useOptimistic(leads, (list, { id, stage }: { id: number; stage: RealtyStage }) => list.map((l) => (l.id === id ? { ...l, stage } : l)));
  const [dragged, setDragged] = useState<number | null>(null);
  const [over, setOver] = useState<RealtyStage | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const to = (id: number, stage: RealtyStage) => {
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.stage === stage) return;
    if (stage === "lost" && !window.confirm(t("realty.lostSure", { name: lead.name }))) return;
    setProblem(null);
    start(async () => {
      move({ id, stage });
      const reply = await moveRealtyLeadAction(id, stage).catch(() => ({ ok: false as const, reason: "offline" }));
      if (!reply.ok) setProblem(reply.reason);
    });
  };
  return (
    <>
      {problem ? (
        <p role="alert" className="m-0 rounded-2xl bg-danger-bg px-4 py-3 text-[14.5px] font-semibold text-danger">
          {t(`realty.why_${problem}` as DashKey)}
        </p>
      ) : null}
      <div className="rl-board" role="group" aria-label={t("realty.board")}>
        {COLUMNS.map((stage) => {
          const mine = shown.filter((l) => l.stage === stage);
          const hidden = totals[stage] - leads.filter((l) => l.stage === stage).length;
          return (
            <section
              key={stage}
              className="rl-col"
              aria-labelledby={`rl-${stage}`}
              data-over={over === stage && dragged !== null ? "" : undefined}
              onDragOver={(e) => {
                if (dragged === null) return;
                e.preventDefault();
                setOver(stage);
              }}
              onDragLeave={(e) => (e.currentTarget.contains(e.relatedTarget as Node) ? undefined : setOver(null))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragged !== null) to(dragged, stage);
                setDragged(null);
                setOver(null);
              }}
            >
              <h2 id={`rl-${stage}`}>
                {t(`realty.stage_${stage}` as DashKey)} <span>{mine.length + Math.max(0, hidden)}</span>
              </h2>
              <ul>
                {mine.map((l) => (
                  <li
                    key={l.id}
                    className="rl-card rl-lead"
                    draggable
                    data-moving={dragged === l.id ? "" : undefined}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", l.name);
                      setDragged(l.id);
                    }}
                    onDragEnd={() => (setDragged(null), setOver(null))}
                  >
                    <Link href={`/dashboard/realty/clients/${l.id}`} className="rl-name" draggable={false}>
                      <bdi>{l.name}</bdi>
                    </Link>
                    {l.line ? <p>{l.line}</p> : null}
                    {l.money ? <p>{l.money}</p> : null}
                    <p className={`rl-when ${l.late ? "rl-late" : ""}`}>{l.when}</p>
                    <p className="rl-from">{[l.source, l.agent].filter(Boolean).join(" · ")}</p>
                    <label className="rl-move" title={t("realty.moveTo", { name: l.name })}>
                      <span className="sr-only">{t("realty.moveTo", { name: l.name })}</span>
                      <Icon name="more_vert" size={20} />
                      <select value={l.stage} onChange={(e) => to(l.id, e.target.value as RealtyStage)}>
                        {REALTY_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {t(`realty.stage_${s}` as DashKey)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </li>
                ))}
              </ul>
              {hidden > 0 ? (
                <Link href={`/dashboard/realty/clients?view=list&stage=${stage}`} className="rl-chip self-start">
                  {t("realty.showMore", { count: hidden })}
                </Link>
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}
