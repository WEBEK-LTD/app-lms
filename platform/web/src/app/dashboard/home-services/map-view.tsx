"use client";

/* eslint-disable @next/next/no-img-element -- the map's tiles and the company's own faces, drawn as they are. */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent } from "react";
import { useDashT } from "@/components/dashboard-i18n";
import { fitView, project, unproject } from "../taxi/live/map";

/**
 * 331 The company's map: its professionals by their faces, the requests
 * waiting, and a place chosen by moving the map under a pin that stays. The
 * tiles are the platform's (Admin › Settings › Maps).
 */

export interface HsPin {
  id: string;
  lat: number;
  lng: number;
  name: string;
  url?: string | null;
  kind?: "pro" | "order" | "door";
  on?: boolean;
  faint?: boolean;
}
export interface HsTiles {
  url: string | null;
  credit: string | null;
}

const TILE = 256;
const clampZoom = (z: number) => Math.max(3, Math.min(18, z));

export function HsMap({ tiles, pins = [], onPin, rings = [], choose, small = false, focus }: { tiles: HsTiles; pins?: HsPin[]; onPin?: (id: string) => void; rings?: { lat: number; lng: number; km: number }[]; choose?: { lat: number; lng: number; url?: string | null; onChange: (at: { lat: number; lng: number }) => void }; small?: boolean; focus?: { lat: number; lng: number } | null }) {
  const t = useDashT();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [view, setView] = useState<{ lat: number; lng: number; zoom: number } | null>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!size || !first.current) return;
    first.current = false;
    const ends = rings.flatMap((r) => {
      const up = r.km / 111.32;
      const side = up / Math.max(0.2, Math.cos((r.lat * Math.PI) / 180));
      return [
        { lat: r.lat + up, lng: r.lng + side },
        { lat: r.lat - up, lng: r.lng - side },
      ];
    });
    const seen = ends.length ? ends : choose ? [choose] : pins;
     
    setView({ ...fitView(seen, size.width, size.height), ...(choose ? { lat: choose.lat, lng: choose.lng } : {}) });
  }, [size, pins, rings, choose]);

  const at = focus ? `${focus.lat},${focus.lng}` : null;
  useEffect(() => {
    if (!at) return;
    const [lat, lng] = at.split(",").map(Number) as [number, number];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- someone chosen in the list is brought to the middle.
    setView((v) => (v ? { lat, lng, zoom: Math.max(v.zoom, 13) } : v));
  }, [at]);

  const move = (next: { lat: number; lng: number; zoom: number }) => {
    setView(next);
    choose?.onChange({ lat: Number(next.lat.toFixed(6)), lng: Number(next.lng.toFixed(6)) });
  };
  const zoomBy = (by: number) => setView((v) => (v ? { ...v, zoom: clampZoom(v.zoom + by) } : v));
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button === 0) drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const moved = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !view) return;
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(d, { x: e.clientX, y: e.clientY, moved: true });
    const c = project(view.lat, view.lng, view.zoom);
    move({ ...unproject(c.x - dx, c.y - dy, view.zoom), zoom: view.zoom });
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    // A drag isn't a tap on the face under it.
    const swallow = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
  };
  const wheel = (e: WheelEvent) => {
    // The page scrolls; the map zooms with the key held, as maps do.
    if (e.ctrlKey || e.metaKey) zoomBy(e.deltaY < 0 ? 1 : -1);
  };
  const keys = (e: React.KeyboardEvent) => {
    if (!view) return;
    const step = { ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-40, 0], ArrowRight: [40, 0] }[e.key];
    if (step) {
      e.preventDefault();
      const c = project(view.lat, view.lng, view.zoom);
      move({ ...unproject(c.x + step[0]!, c.y + step[1]!, view.zoom), zoom: view.zoom });
    } else if (e.key === "+" || e.key === "-") zoomBy(e.key === "+" ? 1 : -1);
  };

  const shown: { key: string; src: string; left: number; top: number }[] = [];
  let origin = { x: 0, y: 0 };
  if (size && view) {
    const c = project(view.lat, view.lng, view.zoom);
    origin = { x: c.x - size.width / 2, y: c.y - size.height / 2 };
    const count = 2 ** view.zoom;
    if (tiles.url)
      for (let x = Math.floor(origin.x / TILE); x * TILE < origin.x + size.width; x++)
        for (let y = Math.max(0, Math.floor(origin.y / TILE)); y * TILE < origin.y + size.height && y < count; y++)
          shown.push({ key: `${view.zoom}/${x}/${y}`, src: tiles.url.replace("{z}", String(view.zoom)).replace("{x}", String(((x % count) + count) % count)).replace("{y}", String(y)), left: x * TILE - origin.x, top: y * TILE - origin.y });
  }
  const place = (p: { lat: number; lng: number }) => {
    const at = project(p.lat, p.lng, view!.zoom);
    return { left: at.x - origin.x, top: at.y - origin.y };
  };
  /** Kilometres in pixels at this latitude. */
  const px = (km: number, lat: number) => (km * 1000) / ((156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** view!.zoom);

  return (
    <div className="hs-map" data-small={small || undefined} dir="ltr">
      <div ref={box} role="region" aria-label={t("homeServices.map")} tabIndex={0} className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing" onPointerDown={down} onPointerMove={moved} onPointerUp={up} onPointerCancel={up} onWheel={wheel} onKeyDown={keys} onDoubleClick={() => zoomBy(1)}>
        {shown.map((s) => (
          <img key={s.key} src={s.src} alt="" width={TILE} height={TILE} draggable={false} className="pointer-events-none absolute max-w-none" style={{ left: s.left, top: s.top }} />
        ))}
        {view
          ? rings.map((r, i) => <span key={i} className="hs-ring" style={{ ...place(choose ? view : r), width: px(r.km, r.lat) * 2, height: px(r.km, r.lat) * 2 }} />)
          : null}
        {view
          ? pins.map((p) => (
              <button key={p.id} type="button" className="hs-pin" data-kind={p.kind ?? "pro"} data-on={p.on || undefined} data-faint={p.faint || undefined} style={place(p)} title={p.name} aria-label={p.name} tabIndex={onPin ? 0 : -1} onClick={() => onPin?.(p.id)}>
                {p.url ? <img src={p.url} alt="" draggable={false} /> : p.kind && p.kind !== "pro" ? null : p.name.trim().slice(0, 1)}
              </button>
            ))
          : null}
      </div>
      {choose ? <span className="hs-drop">{choose.url ? <img src={choose.url} alt="" /> : null}</span> : null}
      <div className="hs-zoom">
        <button type="button" onClick={() => zoomBy(1)} aria-label={t("taxi.zoomIn")}>
          +
        </button>
        <button type="button" onClick={() => zoomBy(-1)} aria-label={t("taxi.zoomOut")}>
          −
        </button>
      </div>
      {tiles.credit ? <p className="absolute bottom-1 left-2 m-0 rounded bg-white/85 px-1.5 py-0.5 text-[11px] text-[#6c6c70]">{tiles.credit}</p> : null}
    </div>
  );
}
