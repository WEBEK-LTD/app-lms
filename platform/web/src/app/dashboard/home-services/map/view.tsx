"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { moveHsProAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import { useHsAction } from "../fields";
import { HsMap, type HsTiles } from "../map-view";

interface Pro {
  id: number;
  name: string;
  url: string | null;
  lat: number;
  lng: number;
  base: { lat: number; lng: number };
  km: number;
  online: boolean;
  job: string;
  stars: string | null;
  count: number;
}

/** 331 The company's people on the map, each found from their card; a place of work is moved under its pin. */
export function CompanyMap({ tiles, pros, orders }: { tiles: HsTiles; pros: Pro[]; orders: { id: number; lat: number; lng: number; name: string }[] }) {
  const t = useDashT();
  const router = useRouter();
  const { run, pending, notice } = useHsAction();
  const [chosen, setChosen] = useState<number | null>(null);
  const [moving, setMoving] = useState<{ lat: number; lng: number } | null>(null);
  const pro = pros.find((p) => p.id === chosen) ?? null;
  return (
    <div className="flex flex-col gap-4">
      <HsMap
        key={moving && pro ? `move-${pro.id}` : "all"}
        tiles={tiles}
        pins={[...orders.map((o) => ({ id: `order-${o.id}`, kind: "order" as const, lat: o.lat, lng: o.lng, name: o.name })), ...pros.filter((p) => !moving || p.id !== chosen).map((p) => ({ id: `pro-${p.id}`, lat: p.lat, lng: p.lng, name: p.name, url: p.url, on: p.id === chosen, faint: moving ? true : !p.online }))]}
        rings={pro ? [{ ...(moving ?? pro.base), km: pro.km }] : []}
        focus={moving ? null : pro ? { lat: pro.lat, lng: pro.lng } : null}
        choose={moving && pro ? { ...moving, url: pro.url, onChange: setMoving } : undefined}
        onPin={(id) => {
          if (moving) return;
          const [kind, n] = id.split("-") as [string, string];
          if (kind === "order") router.push(`/dashboard/home-services/requests/${n}`);
          else setChosen(Number(n));
        }}
      />
      {notice}
      {pro ? (
        <div className="rl-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0">
            <b className="block text-[19px] font-bold">
              <bdi>{pro.name}</bdi>
            </b>
            <span className="text-[14.5px] text-(--sp-muted)">
              {pro.job} · {pro.stars ? `★ ${pro.stars} (${pro.count})` : t("homeServices.newPro")} · {t("homeServices.goesKm", { km: pro.km })}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {moving ? (
              <>
                <button
                  type="button"
                  className="rl-btn"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => moveHsProAction(pro.id, moving),
                      () => setMoving(null),
                    )
                  }
                >
                  {t("homeServices.savePlace")}
                </button>
                <button type="button" className="rl-quiet" disabled={pending} onClick={() => setMoving(null)}>
                  {t("homeServices.back")}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="rl-btn" onClick={() => setMoving(pro.base)}>
                  {t("homeServices.movePlace")}
                </button>
                <Link href={`/dashboard/home-services/professionals/${pro.id}`} className="rl-quiet">
                  {t("homeServices.openPro")}
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
      <ul className="m-0 flex list-none gap-3 overflow-x-auto p-0 pb-2">
        {pros.map((p) => (
          <li key={p.id} className="flex-none">
            <button type="button" aria-pressed={p.id === chosen} disabled={moving !== null} onClick={() => setChosen(p.id === chosen ? null : p.id)} className="rl-card flex w-36 cursor-pointer flex-col items-center gap-1 px-3 py-4 text-center text-(--sp-ink) aria-pressed:border-(--rl) aria-pressed:bg-(--rl-soft)">
              <span className="hs-face" style={{ width: 64, height: 64, borderRadius: 24, fontSize: 24 }} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element -- the company's own picture. */}
                {p.url ? <img src={p.url} alt="" loading="lazy" /> : p.name.trim().slice(0, 1)}
              </span>
              <b className="line-clamp-2 text-[15px] leading-snug font-bold">
                <bdi>{p.name}</bdi>
              </b>
              <span className="text-[13.5px] text-(--sp-muted)">{p.job}</span>
              <span className="text-[13.5px]">{p.stars ? `★ ${p.stars} (${p.count})` : t("homeServices.newPro")}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
