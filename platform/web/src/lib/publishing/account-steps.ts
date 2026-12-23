import type { App, Build, PublishingRequest } from "../data/types";
import { apnsKeyApplies, savedApnsKey } from "../integrations/apns-key";
import { playKeyWait } from "./play-auto";

/**
 * 138 What an app's publishing account still does by hand, once per app,
 * because the stores have no API for it (Admin › Publishing, and the email
 * the account gets when the app is given to it). Each step is ticked by
 * itself when the platform can tell it's done:
 *
 * - The app's first Google Play release, sent by hand in Play Console: done
 *   once a build went to Google Play beyond a draft.
 * - 283.9 The app's own Google Play key, with which every update after the
 *   first goes out by itself: done once it's saved and Google doesn't wait
 *   for a step of it.
 * - The App Privacy answers on the app's first iPhone version: done once a
 *   version went to App Review.
 * - The iPhone notifications key (APNs .p8), made once in the client's Apple
 *   team: done once the app has it saved (136.20, lib/integrations/apns-key.ts).
 *   Only for an iPhone app whose notifications Yallapp sets up (on the
 *   hosted API, or a WordPress site that relays); with the client's own
 *   Firebase the key goes in their Firebase project, not here.
 */

export const ACCOUNT_STEP_IDS = ["play_first_release", "play_key", "app_privacy", "apns_key"] as const;
export type AccountStepId = (typeof ACCOUNT_STEP_IDS)[number];
export type AccountStepState = "done" | "todo";

/** The steps' words; the admin and the team's email use English. Arabic as the dashboard writes it (Egyptian). */
export const ACCOUNT_STEP_TEXT: Record<"en" | "ar" | "tr", Record<AccountStepId, string> & { done: string; todo: string }> = {
  en: {
    play_first_release: "Send the app's first Google Play release by hand in Play Console (Google wants the first one by hand).",
    play_key: "Connect Google Play with a key made for this app only, on the Publishing page (its steps are there): every update after the first then goes out by itself. Until then, upload each one by hand.",
    app_privacy: "Answer App Privacy in App Store Connect for the app's first iPhone version (Apple's API can't).",
    apns_key: "Make the iPhone notifications key (APNs .p8) once in the client's Apple team, as admin, and have it saved on the app's Notifications page (Apple has no API for it).",
    done: "Done",
    todo: "To do",
  },
  ar: {
    play_first_release: "ابعت أول إصدار للتطبيق على Google Play بالإيد من Play Console (Google عايزة أول مرة بالإيد).",
    play_key: "اربط Google Play بمفتاح معمول للتطبيق ده بس، من صفحة النشر (الخطوات هناك): وكل تحديث بعد الأول بينزل لوحده. ولحد ما يتربط، ارفع كل تحديث بالإيد.",
    app_privacy: "جاوب على App Privacy في App Store Connect لأول إصدار iPhone للتطبيق (الـ API بتاع Apple مش بيعمل ده).",
    apns_key: "اعمل مفتاح إشعارات iPhone ‏(APNs .p8) مرة واحدة في فريق Apple بتاع العميل، بصلاحية Admin، وخلّيه يتحفظ في صفحة الإشعارات بتاعة التطبيق (Apple مفيهاش API لده).",
    done: "خلصت",
    todo: "لسه",
  },
  tr: {
    play_first_release: "Uygulamanın Google Play'deki ilk sürümünü Play Console'dan elle gönderin (Google ilkini elle ister).",
    play_key: "Google Play'i yalnızca bu uygulama için oluşturulmuş bir anahtarla Yayınlama sayfasından bağlayın (adımlar orada): ilkinden sonraki her güncelleme kendiliğinden gider. O zamana kadar her birini elle yükleyin.",
    app_privacy: "Uygulamanın ilk iPhone sürümü için App Store Connect'te App Privacy'yi yanıtlayın (Apple'ın API'si bunu yapamaz).",
    apns_key: "iPhone bildirim anahtarını (APNs .p8) müşterinin Apple ekibinde admin olarak bir kez oluşturun ve uygulamanın Bildirimler sayfasına kaydedilmesini sağlayın (Apple'ın bunun için API'si yok).",
    done: "Yapıldı",
    todo: "Yapılacak",
  },
};

/**
 * The iPhone notifications key's state: done once the app's key is saved
 * (`savedApnsKey`), to do while it isn't; null when the app doesn't take
 * one (`apnsKeyApplies`: no iPhone app, its own API, a WordPress site that
 * doesn't relay, or its own Firebase: then the key goes in the client's
 * Firebase project).
 */
export function apnsKeyState(app: App): AccountStepState | null {
  if (savedApnsKey(app)) return "done";
  return apnsKeyApplies(app) ? "todo" : null;
}

/** Each step and whether it's done, from the app's builds, its release state and its "Publish it for me" request. */
export function accountSteps(input: {
  app: App;
  builds: readonly Pick<Build, "release" | "stages">[];
  request?: Pick<PublishingRequest, "android" | "ios"> | null;
}): { id: AccountStepId; state: AccountStepState }[] {
  const { app, builds, request } = input;
  const played = builds.some((b) => b.release?.play && b.release.play.status !== "draft") || Boolean(app.rollout?.android) || request?.android.status === "live";
  const reviewed = builds.some((b) => b.release?.appReview?.state === "submitted" || b.stages.app_review === "done") || request?.ios.status === "in_review" || request?.ios.status === "live";
  const apns = apnsKeyState(app);
  return [
    { id: "play_first_release", state: played ? "done" : "todo" },
    { id: "play_key", state: app.googlePlayKeyEncrypted && !playKeyWait(app) ? "done" : "todo" },
    { id: "app_privacy", state: reviewed ? "done" : "todo" },
    ...(apns ? [{ id: "apns_key" as const, state: apns }] : []),
  ];
}

/** The steps still to do, one per line, for the account's email. */
export function accountStepLines(steps: readonly { id: AccountStepId; state: AccountStepState }[]): string {
  const t = ACCOUNT_STEP_TEXT.en;
  return steps
    .filter((s) => s.state !== "done")
    .map((s) => `- ${t[s.id]}`)
    .join("\n");
}
