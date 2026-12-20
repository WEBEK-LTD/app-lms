import type { Pickable } from "@/lib/hosted/pages/pickable";
import { STUDIO_BOUTIQUE_COUNT, type StudioNode } from "@/lib/pages/types";
import { APP_WORDS, type AppWordsLang } from "@/lib/studio/app-words";

/**
 * 289 Studio's canvas for the `boutiques` element, drawn as the app draws it
 * (mobile/lib/modules/shared/pages/studio_boutiques.dart): its title and
 * "See all", then the store's boutiques as cards in a row (cover, logo,
 * name, area and rating), a grid of the cards, or their round logos with the
 * name under them. Without the store's own, sample boutiques, quieter.
 */

type CanvasBoutique = { id: number; name: string; logo: string | null; cover: string | null; area: string | null; rating: number | null };

const SAMPLES: readonly CanvasBoutique[] = ["Nawar", "Lina", "Sada", "Ward"].map((name, i) => ({ id: -1 - i, name, logo: null, cover: null, area: null, rating: null }));
const SHADES = { day: ["#EFEDE8", "#E8E5DF", "#E6E1D8", "#EEEAE3"], night: ["#222226", "#2A2A2E", "#23221F", "#2B2A26"] };

const words = (lang: string) => APP_WORDS[(lang in APP_WORDS ? lang : "en") as AppWordsLang];

export function BoutiquesCanvas({ node, pickable, dark, lang, title, color }: { node: StudioNode; pickable: Pickable; dark: boolean; lang: string; title: string | null; color?: string }) {
  const own = pickable.commerce?.boutiques ?? [];
  const sample = own.length === 0;
  const count = node.boutiques?.count ?? STUDIO_BOUTIQUE_COUNT.default;
  const shown = (sample ? SAMPLES : own).slice(0, count);
  const style = node.boutiques?.style ?? "rail";
  const ink = color ?? (dark ? "#F2F0EC" : "#111113");
  const line = dark ? "#2A2A2E" : "#E8E5DF";
  const card = dark ? "#18181B" : "#FFFFFF";
  const shades = dark ? SHADES.night : SHADES.day;
  const w = words(lang);
  const heading = (title || node.boutiques?.title || "").trim() || w.mrdBoutiques;
  const photo = (url: string | null, i: number) => (url ? { backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "center" } : { background: shades[i % shades.length] });
  const logo = (b: CanvasBoutique, i: number, size: number) => (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, flexShrink: 0, border: `1px solid ${line}`, display: "grid", placeItems: "center", fontWeight: 800, fontSize: size * 0.36, background: card, ...photo(b.logo, i + 1) }}>
      {b.logo ? null : b.name.slice(0, 1)}
    </span>
  );
  const boutiqueCard = (b: CanvasBoutique, i: number, width: number | string) => (
    <span key={b.id} style={{ width, flexShrink: 0, display: "flex", flexDirection: "column", borderRadius: 16, overflow: "hidden", border: `1px solid ${line}`, background: card }}>
      <span style={{ height: 92, ...photo(b.cover, i) }} />
      <span style={{ display: "flex", alignItems: "center", gap: 8, padding: 10 }}>
        {logo(b, i, 34)}
        <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span style={{ fontWeight: 700, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.name}</span>
          {b.area || b.rating ? <span style={{ fontSize: 11.5, opacity: 0.65 }}>{[b.rating ? `★ ${b.rating}` : null, b.area].filter(Boolean).join(" · ")}</span> : null}
        </span>
      </span>
    </span>
  );
  return (
    <span data-studio-boutiques={sample ? "sample" : "store"} data-boutiques-style={style} style={{ display: "flex", flexDirection: "column", gap: 8, color: ink, opacity: sample ? 0.6 : 1 }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontWeight: 800, fontSize: 16 }}>{heading}</span>
        <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.8 }}>{w.mrdSeeAll}</span>
      </span>
      {style === "logos" ? (
        <span style={{ display: "flex", gap: 14, overflow: "hidden" }}>
          {shown.map((b, i) => (
            <span key={b.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 68, flexShrink: 0 }}>
              {logo(b, i, 60)}
              <span style={{ fontSize: 11.5, maxWidth: 68, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.name}</span>
            </span>
          ))}
        </span>
      ) : style === "grid" ? (
        <span style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>{shown.map((b, i) => boutiqueCard(b, i, "auto"))}</span>
      ) : (
        <span style={{ display: "flex", gap: 12, overflow: "hidden" }}>{shown.map((b, i) => boutiqueCard(b, i, 240))}</span>
      )}
    </span>
  );
}
