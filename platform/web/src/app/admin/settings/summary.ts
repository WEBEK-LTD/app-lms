import "server-only";
import type { PlatformSetting, PlatformSettingKey } from "@/lib/data/types";
import { appUrl, blobsMode, buildPipelineToken, dataMode, mediaBaseUrl, mediaMode, otpSenderConfig, smtpConfig, superAdminEmails } from "@/lib/env";
import { isYallappLocalProvider, PROVIDER_NAME } from "@/lib/payments/provider";
import { billingMethods } from "@/lib/settings/platform";
import type { SettingsPageHref } from "./pages";
import { pixelNames, publicPixels } from "@/lib/ads/pixels";

/** 95.1 What the settings pages show without a saved setting, and each page's state on the first settings page. */

/** The sign-in code sender from the Netlify variables. */
export function otpFallback(): string {
  try {
    const config = otpSenderConfig();
    return config ? `Netlify variables (${config.kind})` : "Not set: sign-in on the hosted API fails";
  } catch (e) {
    return `Netlify variables are incomplete: ${e instanceof Error ? e.message : ""}`;
  }
}

export function serverRows(): { label: string; ok: boolean; value: string }[] {
  const data = dataMode();
  let media: "host" | "fs" | null = null;
  try {
    media = mediaMode();
  } catch {
    media = null;
  }
  return [
    { label: "Site address", ok: appUrl().startsWith("https://"), value: appUrl() },
    { label: "Database", ok: data === "mysql", value: data === "mysql" ? "MySQL over TLS" : "In memory (development only)" },
    { label: "File storage", ok: blobsMode() === "netlify", value: blobsMode() === "netlify" ? "Netlify Blobs" : "Local folder (development only)" },
    // 51 Owners' videos, pictures and PDFs: on our own server, behind the media gate.
    {
      label: "Media library",
      ok: media === "host",
      value:
        media === "host"
          ? `Our server, through the media gate at ${mediaBaseUrl()}`
          : media === "fs"
            ? "Local folder (development only)"
            : "Not set up: owners can't upload. Set MEDIA_BASE_URL and MEDIA_SIGNING_SECRET.",
    },
    { label: "Build pipeline token", ok: Boolean(buildPipelineToken()), value: buildPipelineToken() ? "Set" : "Not set: the pipeline API refuses every request" },
    { label: "Super admins", ok: superAdminEmails().length > 0, value: superAdminEmails().join(", ") },
  ];
}

export interface PageState {
  /** What's set now, in a few words. */
  now: string;
  /** Something needs the team. */
  attention: boolean;
}

/** Each settings page's state now, for its card on the first settings page; 136 the Firebase pool's is read from the store. */
export function settingsSummary(settings: Map<PlatformSettingKey, PlatformSetting>, firebase: PageState = { now: "Not read.", attention: false }): Record<SettingsPageHref, PageState> {
  const get = <K extends PlatformSettingKey>(key: K) => settings.get(key) as PlatformSetting<K> | undefined;
  const billing = get("billing");
  const provider = billing && isYallappLocalProvider(billing.value.planProvider) ? billing.value.planProvider : "kashier";
  // 291.3 The ways clients choose from whose account is saved.
  const offered = billingMethods({ planProvider: provider, methods: billing?.value.methods }).filter((m) => get(m));
  // 291.12 With test keys, only the accounts listed for it can pay that way.
  const testing = offered.filter((m) => get(m)!.value.sandbox);
  const smtp = get("smtp");
  const envSmtp = smtpConfig();
  const otp = get("otp");
  const contact = get("contact");
  const invoice = get("invoice");
  const partners = (["sallaApp", "zidApp"] as const).filter((key) => get(key)).length;
  const rows = serverRows();
  const otpNow = otp ? `${otp.value.kind === "waabek" ? "waabek" : otp.value.kind === "whatsapp" ? "WhatsApp Cloud API" : "Webhook"}, set here` : otpFallback();
  return {
    "/admin/settings/payments": {
      now: !offered.length
        ? `${PROVIDER_NAME[provider]} is the gateway for plans, but Yallapp's account isn't set: card payments for plans are off.`
        : testing.length
          ? `Plans are paid through ${offered.map((m) => PROVIDER_NAME[m]).join(", ")}. ${testing.map((m) => PROVIDER_NAME[m]).join(" and ")} ${testing.length === 1 ? "has" : "have"} test keys: clients can't pay that way.`
          : `Plans are paid through ${offered.map((m) => PROVIDER_NAME[m]).join(", ")} (live keys).`,
      attention: !offered.length || testing.length > 0,
    },
    "/admin/settings/email": {
      now: smtp ? `${smtp.value.host}, as ${smtp.value.from}, set here.` : envSmtp ? `${envSmtp.host}, from the Netlify variables.` : "Not set: emails are not sent.",
      attention: !smtp && !envSmtp,
    },
    "/admin/settings/sign-in-codes": { now: `${otpNow}.`, attention: !otp && otpFallback().startsWith("Not set") },
    "/admin/settings/contact": { now: contact ? `${contact.value.email}, set here.` : "The defaults.", attention: false },
    // 138 Each app's publishing account; without any, every app shows the publishing team email.
    "/admin/settings/publishing-accounts": (() => {
      const accounts = Array.isArray(get("publishingAccounts")?.value.accounts) ? get("publishingAccounts")!.value.accounts.length : 0;
      return { now: accounts ? `${accounts} ${accounts === 1 ? "account" : "accounts"}.` : "No accounts yet: every app shows the publishing team email.", attention: false };
    })(),
    "/admin/settings/invoices": {
      now: invoice?.value.lines.length ? `${invoice.value.lines.length} ${invoice.value.lines.length === 1 ? "line" : "lines"} under Yallapp's name.` : "No company lines yet.",
      attention: false,
    },
    "/admin/settings/store-platforms": { now: partners === 2 ? "Salla and Zid are set." : partners === 1 ? (get("sallaApp") ? "Salla is set, Zid isn't." : "Zid is set, Salla isn't.") : "Neither is set.", attention: false },
    "/admin/settings/app-defaults": { now: get("appDefaults") ? "Set here." : "The built-in defaults.", attention: false },
    // 287 Off is fine: no pixel, no banner.
    "/admin/settings/ads": (() => {
      const names = pixelNames(publicPixels(get("adPixels")?.value));
      return { now: names.length ? `${names.join(", ")}, behind the cookie banner.` : "No pixel: the website loads none and shows no cookie banner.", attention: false };
    })(),
    // 290 Yallapp's own card is there without any.
    "/admin/settings/cards": (() => {
      const cards = Array.isArray(get("cards")?.value.cards) ? get("cards")!.value.cards : [];
      const others = cards.filter((c) => c.id !== "yallapp").length;
      return { now: others ? `Yallapp's card and ${others} more.` : "Yallapp's card only.", attention: false };
    })(),
    "/admin/settings/maps": { now: get("maps") ? "Set: ride, delivery and food apps show the map." : "No map: ride, delivery and food apps draw the places without one.", attention: !get("maps") },
    // 135.6 The day's rates customers see prices with; a failed read keeps the last good ones.
    "/admin/settings/currencies": {
      now: get("exchangeRates")
        ? `Rates of ${get("exchangeRates")!.value.date}${get("exchangeRates")!.value.failedAt ? ", the last read failed" : ""}${get("rateOverrides") ? `; ${Object.keys(get("rateOverrides")!.value.rates).length} set by the team` : ""}.`
        : "No rates yet: customers see the shops' own currencies.",
      attention: !get("exchangeRates") || Boolean(get("exchangeRates")!.value.failedAt),
    },
    // 104.8.2 Without a review account, the stores can't review Yallapp Courier.
    "/admin/settings/yallapp-courier": {
      now: get("courierHub")?.value.reviewCode ? "The review account is set." : "No review account yet: the stores can't review Yallapp Courier.",
      attention: !get("courierHub")?.value.reviewCode,
    },
    // 136 Yallapp's Firebase: set up or not, and how much room the pool has.
    "/admin/settings/firebase": firebase,
    "/admin/settings/server": {
      now: rows.every((r) => r.ok) ? "Everything checks out." : `${rows.filter((r) => !r.ok).length} to check.`,
      attention: !rows.every((r) => r.ok),
    },
  };
}
