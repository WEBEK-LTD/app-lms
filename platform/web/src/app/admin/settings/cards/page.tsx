import type { Metadata } from "next";
import { ReadOnly } from "@/components/read-only";
import { LANG_INFO } from "@/i18n/config";
import { dashboardMessages } from "@/i18n/dashboard";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { YALLAPP_CARD_ID } from "@/lib/cards/rules";
import { savedCards, withBuiltIn } from "@/lib/cards/store";
import { dashboardLang } from "@/lib/dashboard-lang";
import { appUrl } from "@/lib/env";
import { CardsEditor } from "./editor";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dashboardMessages(await dashboardLang()).cards.metaTitle };
}

/**
 * 290 Settings › Business cards: the cards an NFC card opens (/card), in the
 * team member's language (their dashboard's), with Yallapp's built-in card
 * first until the team saves its own version of it.
 */
export default async function CardsSettingsPage() {
  const { adminRole } = await requireAdmin();
  const lang = await dashboardLang();
  const saved = await savedCards({ fresh: true });
  const editable = can(adminRole, "settings.edit");
  return (
    <ReadOnly when={!editable} what="change platform settings">
      <div lang={lang} dir={LANG_INFO[lang].dir} className="flex min-w-0 flex-col gap-5">
        <CardsEditor m={dashboardMessages(lang).cards} cards={withBuiltIn(saved)} savedYallapp={saved.some((c) => c.id === YALLAPP_CARD_ID)} hubUrl={`${appUrl()}/card`} readOnly={!editable} />
      </div>
    </ReadOnly>
  );
}
