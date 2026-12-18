import { SettingsTabs } from "./tabs";

/** 95.1 Every settings page: the title, what saving does, and the settings' menu beside the page. */
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[30px] leading-tight font-extrabold tracking-[-0.5px]">Settings</h1>
        <span className="max-w-[860px] text-[15px] text-muted">
          Settings saved here replace the Netlify variables and apply within 30 seconds. Secrets are stored encrypted and never shown again.
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-7">
        <div className="min-w-0">
          <SettingsTabs />
        </div>
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </div>
    </>
  );
}
