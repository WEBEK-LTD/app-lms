import "server-only";
import type { DataStore } from "../data/store";
import { yallappPlayAccount } from "../env";
import { federatedAccessToken, WIF_SUBJECTS } from "../google/federation";
import { federationFromEnv, googleEndpoints } from "../google/federation-env";

export const PLAY_SCOPE = "https://www.googleapis.com/auth/androidpublisher";

export interface SharedPlayAccess {
  account: string;
  /** Google Play's API (the fake one in local tests). */
  api: string;
  token(): Promise<string>;
}

/** 283.11 Yallapp's Google Play account from the environment, signed in without a key; null when it isn't set up. */
export function sharedPlayAccess(store?: DataStore): SharedPlayAccess | null {
  const account = yallappPlayAccount();
  const found = account ? federationFromEnv(store) : null;
  if (!account || !found) return null;
  return {
    account,
    api: googleEndpoints().androidPublisher,
    token: () => federatedAccessToken(found.federation, { serviceAccount: account, subject: WIF_SUBJECTS.play, scopes: [PLAY_SCOPE] }),
  };
}
