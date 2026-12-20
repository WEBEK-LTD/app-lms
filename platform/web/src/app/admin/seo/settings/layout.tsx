import { SettingsNav } from "./nav";

/** 280 Admin › SEO › Settings: its sections in a list beside the one open (above it on phones). */
export default function SeoSettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
      <SettingsNav />
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </div>
  );
}
