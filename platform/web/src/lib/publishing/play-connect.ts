import { keyContext } from "../builds/signing";
import { decrypt, encrypt } from "../crypto/encryption";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import type { FormState } from "../forms";
import { googlePlayKeySchema } from "../validation";
import { checkPlayKey, PLAY_CHECK_TEXT, withPlayKeyAnswer } from "./play-auto";

/** A service account key is about 2.4 KB. */
const PLAY_KEY_MAX = 20_000;

/** What a form changed on the app, for its history: whose key it is, never the key. */
export interface PlayKeyChange {
  summary: string;
  before: { serviceAccount: string | null };
  after: { serviceAccount: string | null };
}

/**
 * 283.7 An app's Google Play key: saved, checked again or removed, by the
 * form's `intent`. The client's form on Publishing and, 283.9, our team's in
 * Admin › Publishing both come here. A new key is checked with Google, then
 * kept encrypted. One Google refuses outright isn't saved; one that only
 * waits for a step (the API, the invitation, the first release) is, and the
 * step is kept with it (`rollout.playKeyWait`), so no page calls it connected.
 */
export async function changePlayKey(
  deps: { store: Pick<DataStore, "updateApp">; key: Buffer; now: Date; fetcher: typeof fetch },
  app: Pick<App, "id" | "androidPackage" | "googlePlayKeyEncrypted" | "googlePlayClientEmail" | "rollout">,
  formData: FormData,
): Promise<{ result: FormState; change: PlayKeyChange | null; /** Google's answer changed: the pages show another state. */ answered?: boolean }> {
  const { store, key, now, fetcher } = deps;
  const intent = formData.get("intent");
  const before = { serviceAccount: app.googlePlayClientEmail };
  if (intent === "remove") {
    const rollout = withPlayKeyAnswer(app.rollout, "ok", now);
    await store.updateApp(app.id, { googlePlayKeyEncrypted: null, googlePlayClientEmail: null, ...(rollout ? { rollout } : {}) }, now);
    return {
      result: { ok: true, message: "Removed. New builds no longer go to Google Play by themselves." },
      change: app.googlePlayKeyEncrypted ? { summary: "Removed the Google Play key", before, after: { serviceAccount: null } } : null,
    };
  }
  if (intent === "check") {
    if (!app.googlePlayKeyEncrypted) return { result: { message: "Upload the .json key first." }, change: null };
    if (!app.androidPackage) return { result: { message: PLAY_CHECK_TEXT.not_found }, change: null };
    const check = await checkPlayKey(fetcher, decrypt(app.googlePlayKeyEncrypted, key, keyContext.googlePlay(app.id)), app.androidPackage, now);
    // Google not answering says nothing about the key: what it said before stays.
    const rollout = check === "unreachable" ? null : withPlayKeyAnswer(app.rollout, check, now);
    if (rollout) await store.updateApp(app.id, { rollout }, now);
    return { result: { ok: check === "ok", message: PLAY_CHECK_TEXT[check] }, change: null, answered: rollout !== null };
  }
  const file = formData.get("googlePlayFile");
  if (!file || typeof file === "string" || file.size === 0) return { result: { errors: { googlePlayFile: "Upload the .json key first." } }, change: null };
  const parsed = googlePlayKeySchema.safeParse(file.size > PLAY_KEY_MAX ? "" : (await file.text()).trim());
  if (!parsed.success) return { result: { errors: { googlePlayFile: parsed.error.issues[0]?.message ?? "This file can't be used." } }, change: null };
  const check = app.androidPackage ? await checkPlayKey(fetcher, parsed.data.json, app.androidPackage, now) : "not_found";
  if (check === "key_refused") return { result: { errors: { googlePlayFile: PLAY_CHECK_TEXT.key_refused } }, change: null };
  const rollout = withPlayKeyAnswer(app.rollout, check, now);
  await store.updateApp(app.id, { googlePlayKeyEncrypted: encrypt(parsed.data.json, key, keyContext.googlePlay(app.id)), googlePlayClientEmail: parsed.data.clientEmail, ...(rollout ? { rollout } : {}) }, now);
  return {
    result: { ok: check === "ok", message: PLAY_CHECK_TEXT[check] },
    change: { summary: check === "ok" ? "Connected Google Play for automatic updates" : "Saved a Google Play key for automatic updates", before, after: { serviceAccount: parsed.data.clientEmail } },
  };
}
