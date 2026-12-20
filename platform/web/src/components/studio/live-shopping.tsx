import { Icon } from "@/components/icon";
import { APP_WORDS, type AppWordsLang } from "@/lib/studio/app-words";

/**
 * 289.17 Studio's canvas for the `live_shopping` element, drawn as the app
 * draws its banner while a live is on (mobile/lib/modules/store/widgets/
 * live_banner.dart): the video's tile, "Live now" with a small red dot, its
 * title and a line about it, and Watch. Before a live the app shows when it
 * starts instead; with none on or planned it hides the banner (Store › Live).
 */

const words = (lang: string) => APP_WORDS[(lang in APP_WORDS ? lang : "en") as AppWordsLang];

/** The app's red for "Live now": a flat dot, never a glow. */
const LIVE_RED = "#E5322D";

export function LiveShoppingCanvas({ dark, lang, title, color }: { dark: boolean; lang: string; title: string | null; color?: string }) {
  const w = words(lang);
  const ink = color ?? (dark ? "#F2F0EC" : "#111113");
  const paper = dark ? "#18181B" : "#FFFFFF";
  const line = dark ? "#2A2A2E" : "#E8E5DF";
  const tile = dark ? "#26262B" : "#F1EEE8";
  return (
    <span data-studio-live-shopping="" style={{ display: "flex", alignItems: "center", gap: 14, padding: 12, borderRadius: 16, border: `1px solid ${line}`, background: paper, color: ink }}>
      <span aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, flexShrink: 0, borderRadius: 12, background: tile }}>
        <Icon name="live_tv" size={28} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 800, letterSpacing: 0.2, color: LIVE_RED }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: LIVE_RED }} />
          {w.lvsNow}
        </span>
        <span style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title || w.lvsTitle}</span>
        <span style={{ fontSize: 12.5, opacity: 0.7, lineHeight: 1.35 }}>{w.lvsText}</span>
      </span>
      <span style={{ flexShrink: 0, borderRadius: 999, padding: "8px 16px", fontSize: 13, fontWeight: 700, background: ink, color: paper }}>{w.lvsWatch}</span>
    </span>
  );
}
