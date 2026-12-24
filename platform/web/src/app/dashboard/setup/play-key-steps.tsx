"use client";

import { useDashT } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import { useOurPages } from "@/components/our-pages";
import { pagesText } from "@/components/pages-text";
import type { DashKey } from "@/i18n/dashboard";
import { richText } from "@/i18n/rich";

/** 283 The steps of the Google Play key, in Google's own words for its screens (they're in English there). */
export const PLAY_KEY_STEPS: DashKey[] = ["setup.playStep1", "setup.playStep2", "setup.playStep3", "setup.playStep4", "setup.playStep5"];
/** 283 The docs' part on it: the same anchor in every language. */
export const PLAY_KEY_GUIDE = "/docs/google-play#let-us-upload-every-update";

/** `upload`: the last step's words where the file is sent (Setup's by default; 283.7 Publishing's own button). */
export function PlayKeySteps({ open, upload = "setup.playStep5" }: { open: boolean; upload?: DashKey }) {
  const t = useDashT();
  const guide = pagesText(t("setup.playStepsGuide"), { link: useOurPages()(PLAY_KEY_GUIDE) }, { className: "font-semibold" });
  const bold = { b: (chunk: string) => <b className="font-semibold text-midnight">{chunk}</b> };
  return (
    <details className="group rounded-xl border border-line-soft bg-sand" open={open} data-play-key-steps>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <Icon name="list_alt" size={18} className="text-muted" />
        <span className="flex-1">{t("setup.playStepsTitle")}</span>
        <Icon name="expand_more" size={18} className="text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-3 border-t border-line-soft px-3.5 py-3 text-sm leading-relaxed text-ink-4">
        <ol className="m-0 flex list-decimal flex-col gap-2 ps-5 marker:font-semibold marker:text-midnight">
          {PLAY_KEY_STEPS.map((key) => (
            <li key={key} className="ps-1">
              {richText(t(key === "setup.playStep5" ? upload : key), bold)}
            </li>
          ))}
        </ol>
        <p className="m-0 flex gap-2">
          <Icon name="info" size={18} className="shrink-0 text-muted" />
          <span>{t("setup.playStepsFirst")}</span>
        </p>
        {guide ? (
          <p className="m-0 flex gap-2">
            <Icon name="menu_book" size={18} className="shrink-0 text-muted" />
            <span>{guide}</span>
          </p>
        ) : null}
      </div>
    </details>
  );
}
