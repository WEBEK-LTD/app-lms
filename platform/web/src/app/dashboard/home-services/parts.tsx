import "../realty/realty.css";
import "./home-services.css";
import type { ReactNode } from "react";
import type { DashKey, DashT } from "@/i18n/dashboard";
import { HS_BUSY, type HsOrderStatus, type HsPro } from "@/lib/home-services/types";
import { Card, Empty, RealtyPage } from "../realty/parts";

/** 331 What the home services company's pages share. */

export { Card, Empty };

export function HsPage(props: Parameters<typeof RealtyPage>[0]) {
  return (
    <div className="hs">
      <RealtyPage {...props} />
    </div>
  );
}

export function NotHs({ title, t }: { title: string; t: DashT }) {
  return (
    <HsPage title={title}>
      <p className="m-0 text-[15px] text-(--sp-muted)">{t("homeServices.notHere")}</p>
    </HsPage>
  );
}

/** A face, a service's photo, or the first letter of the name. */
export function Face({ url, name, size = 56, radius = 20 }: { url: string | null; name: string; size?: number; radius?: number }) {
  return (
    <span className="hs-face" style={{ width: size, height: size, borderRadius: radius, fontSize: size * 0.38 }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the company's own picture. */}
      {url ? <img src={url} alt="" loading="lazy" /> : name.trim().slice(0, 1)}
    </span>
  );
}

/** "★ 4.7 (63)", or that nobody rated them yet. */
export function Stars({ pro, t }: { pro: Pick<HsPro, "starsSum" | "starsCount">; t: DashT }) {
  return pro.starsCount === 0 ? (
    <span>{t("homeServices.newPro")}</span>
  ) : (
    <span className="whitespace-nowrap">
      <b className="font-bold text-(--sp-ink)">★ {(pro.starsSum / pro.starsCount).toFixed(1)}</b> ({pro.starsCount})
    </span>
  );
}

export function State({ status, t }: { status: HsOrderStatus; t: DashT }) {
  const kind = status === "open" ? "open" : HS_BUSY.includes(status) ? "live" : status === "done" ? "done" : "bad";
  return (
    <span className="hs-state" data-s={kind}>
      {t(`homeServices.status_${status}` as DashKey)}
    </span>
  );
}

export function Stats({ items }: { items: { value: ReactNode; label: string; late?: boolean }[] }) {
  return (
    <ul className="rl-stats">
      {items.map((s) => (
        <li key={s.label} className="rl-card rl-stat" data-late={s.late || undefined}>
          <b>{s.value}</b>
          <span>{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
