import type { Metadata } from "next";
import { ReadOnly } from "@/components/read-only";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { PlatformSetting } from "@/lib/data/types";
import { platformSettings } from "@/lib/settings/platform";
import { AdPixelsForm } from "../forms";
import { SavedBy, Section } from "../parts";

export const metadata: Metadata = { title: "Ads & pixels · Settings" };
export const dynamic = "force-dynamic";

/** 287 Settings › Ads & pixels: the Meta, Google and TikTok pixels on Yallapp's website, behind its cookie banner. */
export default async function AdsSettingsPage() {
  const { adminRole } = await requireAdmin();
  const settings = await platformSettings(await getStore(), { fresh: true });
  const pixels = settings.get("adPixels") as PlatformSetting<"adPixels"> | undefined;
  return (
    <ReadOnly when={!can(adminRole, "settings.edit")} what="change platform settings">
      <Section
        id="h-ads"
        title="Ad pixels"
        text="The pixels measure which ads bring visitors to Yallapp's website and who signs up. They run on the public pages, sign-in, sign-up and the page after it, never in the admin, a client's dashboard, the payment page or a page of a client's. Once one is set, visitors see a cookie banner in their language (Allow, Only necessary) and nothing loads until they allow it; the footer's Cookie settings changes the choice. With none set there is no banner. Mention the pixels in the privacy policy (Website content › Privacy)."
      >
        <SavedBy setting={pixels} settingKey="adPixels" reset="Remove every pixel" fallback="no pixel: no banner, nothing loads." />
        <AdPixelsForm
          current={{
            metaPixelId: pixels?.value.metaPixelId ?? "",
            googleTagId: pixels?.value.googleTagId ?? "",
            googleSignUpLabel: pixels?.value.googleSignUpLabel ?? "",
            tiktokPixelId: pixels?.value.tiktokPixelId ?? "",
          }}
        />
      </Section>
    </ReadOnly>
  );
}
