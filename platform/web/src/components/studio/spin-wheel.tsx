import { APP_WORDS, type AppWordsLang } from "@/lib/studio/app-words";

/**
 * 289.15 Studio's canvas for the `spin_wheel` element, drawn as the app
 * draws its banner (mobile/lib/modules/store/widgets/wheel_banner.dart): a
 * small wheel of flat slices, its title and a line about it, and Spin. The
 * app hides it while the shop's wheel isn't open (Store › Spin wheel).
 */

const words = (lang: string) => APP_WORDS[(lang in APP_WORDS ? lang : "en") as AppWordsLang];

const SLICES = 8;

function MiniWheel({ ink, paper }: { ink: string; paper: string }) {
  const r = 26;
  const step = 360 / SLICES;
  const at = (deg: number): [number, number] => [r * Math.cos(((deg - 90) * Math.PI) / 180), r * Math.sin(((deg - 90) * Math.PI) / 180)];
  return (
    <svg viewBox="-32 -32 64 64" width={56} height={56} aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle r={29} fill={ink} />
      {Array.from({ length: SLICES }, (_, i) => {
        const [x1, y1] = at(i * step);
        const [x2, y2] = at((i + 1) * step);
        return <path key={i} d={`M 0 0 L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`} fill={i % 2 === 0 ? ink : paper} stroke={paper} strokeWidth={0.8} />;
      })}
      <circle r={6} fill={paper} stroke={ink} strokeWidth={2} />
      <path d="M -4 -31 L 4 -31 L 0 -23 Z" fill={paper} stroke={ink} strokeWidth={1} />
    </svg>
  );
}

export function SpinWheelCanvas({ dark, lang, title, color }: { dark: boolean; lang: string; title: string | null; color?: string }) {
  const w = words(lang);
  const ink = color ?? (dark ? "#F2F0EC" : "#111113");
  const paper = dark ? "#18181B" : "#FFFFFF";
  const line = dark ? "#2A2A2E" : "#E8E5DF";
  return (
    <span data-studio-spin-wheel="" style={{ display: "flex", alignItems: "center", gap: 14, padding: 14, borderRadius: 16, border: `1px solid ${line}`, background: paper, color: ink }}>
      <MiniWheel ink={ink} paper={paper} />
      <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flex: 1 }}>
        <span style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.25 }}>{title || w.whlTitle}</span>
        <span style={{ fontSize: 12.5, opacity: 0.7, lineHeight: 1.35 }}>{w.whlText}</span>
      </span>
      <span style={{ flexShrink: 0, borderRadius: 999, padding: "8px 16px", fontSize: 13, fontWeight: 700, background: ink, color: paper }}>{w.whlButton}</span>
    </span>
  );
}
