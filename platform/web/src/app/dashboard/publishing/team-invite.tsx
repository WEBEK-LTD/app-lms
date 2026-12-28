"use client";

import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { useDashT } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import { KitSection } from "@/components/studio-page";
import { richText } from "@/i18n/rich";

const bold = { b: (chunk: string) => <b className="font-semibold text-(--sp-ink)">{chunk}</b> };

/** The email itself, with Copy, and what to do with it in each store. */
export function TeamInviteEmail({ email, ios }: { email: string; ios: boolean }) {
  const t = useDashT();
  return (
    <div className="flex flex-col gap-3.5" data-team-email={email}>
      <span className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-[1_1_220px] rounded-lg bg-(--sp-soft) px-3.5 py-2.5 font-mono text-[15px] font-semibold break-all text-(--sp-ink)" dir="ltr">
          {email}
        </code>
        <CopyButton value={email} label={t("common.copy")} copiedLabel={t("common.copied")} />
      </span>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px] leading-relaxed text-(--sp-ink)">
        <li className="flex gap-2.5">
          <Icon name="storefront" size={20} className="mt-0.5 shrink-0 text-(--sp-muted)" />
          <span>{richText(t("publishing.invite.play"), bold)}</span>
        </li>
        {ios ? (
          <li className="flex gap-2.5">
            <Icon name="phone_iphone" size={20} className="mt-0.5 shrink-0 text-(--sp-muted)" />
            <span>{richText(t("publishing.invite.apple"), bold)}</span>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

/**
 * 283.13 The owner: "the email the client adds in Google Play as admin isn't
 * shown to the clients". It stood only inside a folded step, and not at all
 * for an app its owner publishes. Its own card on Publishing, whoever
 * publishes: the app's publishing account (138) with Copy, and where to add
 * it. `self`: for an app its owner publishes, the email goes with asking us
 * to publish it, so the card ends on that button (`children`).
 */
export function TeamInvite({ email, ios, self = false, children }: { email: string; ios: boolean; self?: boolean; children?: ReactNode }) {
  const t = useDashT();
  return (
    <KitSection titleId="h-team-invite" title={t("publishing.invite.title")} description={t(self ? "publishing.invite.textSelf" : "publishing.invite.text")}>
      <TeamInviteEmail email={email} ios={ios} />
      {children}
    </KitSection>
  );
}
