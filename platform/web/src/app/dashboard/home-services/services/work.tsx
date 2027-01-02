"use client";

import { useState } from "react";
import { deleteHsServiceAction, moveHsServiceAction, saveHsServiceAction } from "@/app/actions/home-services";
import { useDashT } from "@/components/dashboard-i18n";
import type { HsText } from "@/lib/home-services/types";
import { Shots, TextField, useHsAction, type Shot } from "../fields";
import { Card, Empty } from "../../realty/parts";

interface Service {
  id: number;
  name: HsText;
  job: HsText;
  problems: HsText[];
  active: boolean;
  image: Shot | null;
  pros: number;
}
type Languages = { code: string; name: string }[];

/** A service's words in one language: its problems one a line. */
type Said = { name: string; job: string; problems: string };
const saidIn = (s: Service | null, code: string, main: string): Said => {
  const of = (text: HsText) => (code === main ? text.text : (text.in?.[code] ?? ""));
  return s ? { name: of(s.name), job: of(s.job), problems: s.problems.map(of).join("\n") } : { name: "", job: "", problems: "" };
};

/** 331 The services in the app's order, each opened to change it. */
export function Services({ services, main, languages }: { services: Service[]; main: string; languages: Languages }) {
  const t = useDashT();
  const { run, pending, notice } = useHsAction();
  const [open, setOpen] = useState<number | "new" | null>(null);
  return (
    <div className="flex flex-col gap-4">
      {open === "new" ? (
        <ServiceForm key="new" service={null} main={main} languages={languages} onDone={() => setOpen(null)} />
      ) : (
        <button type="button" className="rl-btn self-start" onClick={() => setOpen("new")}>
          {t("homeServices.addService")}
        </button>
      )}
      {notice}
      {services.length === 0 && open !== "new" ? (
        <Empty title={t("homeServices.noServices")}>{t("homeServices.noServicesText")}</Empty>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {services.map((s, i) => (
            <li key={s.id}>
              {open === s.id ? (
                <ServiceForm service={s} main={main} languages={languages} onDone={() => setOpen(null)} />
              ) : (
                <div className="rl-card flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                  <span className="hs-face" style={{ width: 84, height: 72, borderRadius: 22 }} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the company's own picture. */}
                    {s.image?.url ? <img src={s.image.url} alt="" loading="lazy" /> : s.name.text.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-[1_1_200px]">
                    <b className="block text-[18px] font-bold">
                      <bdi>{s.name.text}</bdi>
                    </b>
                    <span className="block text-[14.5px] text-(--sp-muted)">
                      <bdi>{s.job.text}</bdi> · {t("homeServices.prosN", { count: s.pros })}
                      {s.active ? "" : ` · ${t("homeServices.hidden")}`}
                    </span>
                    <span className="block truncate text-[14px] text-(--sp-muted)">
                      <bdi>{s.problems.map((p) => p.text).join(" · ")}</bdi>
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    <button type="button" className="rl-chip" disabled={pending || i === 0} aria-label={t("homeServices.up", { name: s.name.text })} onClick={() => run(() => moveHsServiceAction(s.id, -1))}>
                      ↑
                    </button>
                    <button type="button" className="rl-chip" disabled={pending || i === services.length - 1} aria-label={t("homeServices.down", { name: s.name.text })} onClick={() => run(() => moveHsServiceAction(s.id, 1))}>
                      ↓
                    </button>
                    <button type="button" className="rl-quiet" onClick={() => setOpen(s.id)}>
                      {t("homeServices.change")}
                    </button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ServiceForm({ service, main, languages, onDone }: { service: Service | null; main: string; languages: Languages; onDone: () => void }) {
  const t = useDashT();
  const { run, pending, error, notice } = useHsAction();
  const [lang, setLang] = useState(main);
  const [said, setSaid] = useState<Record<string, Said>>(() => Object.fromEntries(languages.map((l) => [l.code, saidIn(service, l.code, main)])));
  const [image, setImage] = useState<Shot[]>(service?.image ? [service.image] : []);
  const [active, setActive] = useState(service?.active ?? true);
  const [sure, setSure] = useState(false);
  const now = said[lang]!;
  const set = (patch: Partial<Said>) => setSaid((all) => ({ ...all, [lang]: { ...all[lang]!, ...patch } }));
  const save = () => {
    const others = languages.filter((l) => l.code !== main);
    const text = (pick: (s: Said) => string): HsText => ({ text: pick(said[main]!), in: Object.fromEntries(others.map((l) => [l.code, pick(said[l.code]!)])) });
    const lines = (code: string) => said[code]!.problems.split("\n").map((p) => p.trim());
    // A problem's words in the other languages are the same line of theirs.
    const problems = lines(main).flatMap((p, i) => (p ? [{ text: p, in: Object.fromEntries(others.map((l) => [l.code, lines(l.code)[i] ?? ""])) }] : []));
    run(() => saveHsServiceAction(service?.id ?? null, { name: text((s) => s.name), job: text((s) => s.job), problems, image: image[0]?.picture ?? null, active }), onDone);
  };
  return (
    <Card title={service ? service.name.text : t("homeServices.addService")}>
      {languages.length > 1 ? (
        <div role="group" aria-label={t("homeServices.language")} className="flex flex-wrap gap-2">
          {languages.map((l) => (
            <button key={l.code} type="button" className="rl-chip" aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>
              {l.name}
            </button>
          ))}
        </div>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-[130px_minmax(0,1fr)]">
        <Shots label={t("homeServices.photo")} shots={image} onChange={setImage} />
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t("homeServices.serviceName")} value={now.name} onChange={(name) => set({ name })} error={lang === main ? error("name.text") : undefined} maxLength={60} dir="auto" />
            <TextField label={t("homeServices.serviceJob")} value={now.job} onChange={(job) => set({ job })} error={lang === main ? error("job.text") : undefined} maxLength={60} dir="auto" hint={t("homeServices.serviceJobHint")} />
          </div>
          <TextField label={t("homeServices.problems")} value={now.problems} onChange={(problems) => set({ problems })} error={error("problems")} rows={5} dir="auto" hint={t("homeServices.problemsHint")} />
        </div>
      </div>
      <label className="rl-chip self-start">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="sr-only" />
        {t(active ? "homeServices.shown" : "homeServices.hidden")}
      </label>
      {notice}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rl-btn" disabled={pending} onClick={save}>
          {t("homeServices.save")}
        </button>
        <button type="button" className="rl-quiet" disabled={pending} onClick={onDone}>
          {t("homeServices.back")}
        </button>
        {service ? (
          <button type="button" className="rl-quiet rl-danger" disabled={pending} onClick={() => (sure ? run(() => deleteHsServiceAction(service.id), onDone) : setSure(true))}>
            {t(sure ? "homeServices.deleteSure" : "homeServices.delete")}
          </button>
        ) : null}
      </div>
    </Card>
  );
}
