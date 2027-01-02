import { describe, expect, it } from "vitest";
import { AR_MAIL_PRESET_STEPS } from "@/content/ar/mail-steps";
import { LOCALIZED } from "@/content/localized";
import { TR_MAIL_PRESET_STEPS } from "@/content/tr/mail-steps";
import { ar, tr } from "@/i18n/dashboard/signin";
import { MAIL_PRESETS, type MailPresetId } from "@/lib/email/app-mail-presets";

/** The start of each service's steps in the dashboard's catalog. */
const STEP: Record<MailPresetId, string> = { google: "google", microsoft: "microsoft", zoho: "zoho", zoho_eu: "zoho", yandex: "yandex", custom: "other" };

describe("the email services' steps in the guide about signing in (322.12)", () => {
  for (const [lang, steps, catalog] of [
    ["ar", AR_MAIL_PRESET_STEPS, ar],
    ["tr", TR_MAIL_PRESET_STEPS, tr],
  ] as const) {
    it(`${lang}: are the dashboard's own words, service by service, with the same servers`, () => {
      const words = Object.values(catalog).find((v) => typeof v === "object" && v !== null && "sslLabel" in v) as unknown as Record<string, string>;
      const services = steps.split(/\n\n(?=\*\*)/);
      expect(services).toHaveLength(MAIL_PRESETS.length);
      MAIL_PRESETS.forEach((preset, i) => {
        const [head, list] = services[i]!.split("\n\n");
        expect(head).toContain(preset.host);
        for (const port of preset.ports) expect(head).toContain(String(port.port));
        const said = preset.steps.map((_, n) => `${n + 1}. ${words[`${STEP[preset.id]}Step${n + 1}`]!.replaceAll("{domain}", preset.id === "zoho_eu" ? "eu" : "com").replaceAll("''", "'")}`);
        expect(list).toBe(said.join("\n"));
      });
      expect(LOCALIZED[lang].docs["app-users"]!.body).toContain(steps);
    });
  }
});
