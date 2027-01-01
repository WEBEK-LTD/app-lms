import { createPrivateKey } from "node:crypto";
import { z } from "zod";
import { decrypt, encrypt } from "../crypto/encryption";
import { rewrapPem } from "../crypto/pem";
import { XIAOMI_DEFAULT_RELEASE_NOTES } from "../publishing/more-stores";
import type { DataStore, SigningKeysPatch } from "../data/store";
import type { App, Build } from "../data/types";
import type { AppReviewSecret } from "../publishing/app-review-secret";

/**
 * Signing and store keys handed to the build pipeline (docs/api/pipeline.yaml,
 * tag "Signing"). Nothing here is ever part of the build config.
 */

const password = z.string().min(16).max(128);

export const androidUploadKeySchema = z
  .object({
    keystore_base64: z.string().min(4).max(20_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
    store_password: password,
    key_alias: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
    key_password: password,
  })
  .strict();

export const iosDistributionSchema = z
  .object({
    p12_base64: z.string().min(4).max(20_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
    password,
    certificate_id: z.string().max(64).optional(),
  })
  .strict();

export const signingKeysSchema = z
  .object({
    android_upload_key: androidUploadKeySchema.optional(),
    ios_distribution: iosDistributionSchema.optional(),
  })
  .strict()
  .refine((value) => value.android_upload_key !== undefined || value.ios_distribution !== undefined, "Send at least one key.");

export type AndroidUploadKey = z.infer<typeof androidUploadKeySchema>;
export type IosDistribution = z.infer<typeof iosDistributionSchema>;
export type SigningKeys = z.infer<typeof signingKeysSchema>;

export interface BuildSecrets {
  android_upload_key: AndroidUploadKey | null;
  ios_distribution: IosDistribution | null;
  google_play: { service_account_json: string } | null;
  app_store_connect: { issuer_id: string; key_id: string; private_key: string } | null;
  /** 35 Samsung Galaxy Store (Content Publish API). */
  galaxy_store: { content_id: string; service_account_id: string; private_key: string } | null;
  /** 36 Huawei AppGallery Connect (Publishing API). */
  huawei_appgallery: { app_id: string; client_id: string; client_secret: string } | null;
  /** 42 Xiaomi GetApps (the Xiaomi developer platform's automatic publishing API). */
  xiaomi_getapps: { user_name: string; password: string; public_certificate: string; release_notes: string } | null;
  /**
   * 102.2 The reviewers' sign-in and contact for the App Store's App Review
   * Information: only with the App Store Connect key, on builds that upload
   * ("We publish for you"); null otherwise or when the app has none.
   */
  app_review: AppReviewSecret | null;
}

/** Encryption contexts (AAD) per app and kind, so a value can't be moved to another column or app. */
export const keyContext = {
  googlePlay: (appId: string) => `app:${appId}:google-play`,
  appStore: (appId: string) => `app:${appId}:app-store`,
  androidUploadKey: (appId: string) => `app:${appId}:android-upload-key`,
  iosDistribution: (appId: string) => `app:${appId}:ios-distribution`,
  // 35, 36
  galaxyStore: (appId: string) => `app:${appId}:galaxy-store`,
  appGallery: (appId: string) => `app:${appId}:appgallery`,
  huaweiPush: (appId: string) => `app:${appId}:huawei-push`,
  // 42
  xiaomi: (appId: string) => `app:${appId}:xiaomi-getapps`,
};

/** Signing and store keys only go out while the build is running. */
export function isBuilding(build: Build): boolean {
  return build.status === "building";
}

/**
 * Decrypts everything the pipeline needs for a build. Store keys are returned
 * on every plan, except the App Store Connect key for a build without iOS
 * (its plan has no iOS app, 13.1): the pipeline then skips iOS. 35, 36, 42
 * The Galaxy Store, AppGallery and Xiaomi GetApps keys the client saved go
 * to every build (138 every plan: the client's own stores, uploaded with
 * their keys). 102.2 The reviewers' sign-in (`appReview` builds it) goes
 * only to builds that upload ("We publish for you"), with the App Store
 * Connect key. 320 `held`: the app's free trial keeps it from the stores, so
 * no Android store's key goes out (the pipeline uploads to the Galaxy Store,
 * AppGallery and GetApps whenever it has one); the iPhone app is still signed.
 */
export function buildSecrets(
  app: App,
  key: Buffer,
  options: { ios?: boolean; autoPublish?: boolean; held?: boolean; appReview?: (app: App, key: Buffer) => AppReviewSecret | null } = {},
): BuildSecrets {
  const uploads = options.autoPublish === true;
  const held = options.held === true;
  const appStoreConnect =
    options.ios !== false && app.ascPrivateKeyEncrypted && app.ascIssuerId && app.ascKeyId
      ? {
          issuer_id: app.ascIssuerId,
          key_id: app.ascKeyId,
          private_key: canonicalPrivateKey(decrypt(app.ascPrivateKeyEncrypted, key, keyContext.appStore(app.id))),
        }
      : null;
  return {
    android_upload_key: app.androidUploadKeyEncrypted
      ? (JSON.parse(decrypt(app.androidUploadKeyEncrypted, key, keyContext.androidUploadKey(app.id))) as AndroidUploadKey)
      : null,
    ios_distribution: app.iosDistributionEncrypted
      ? (JSON.parse(decrypt(app.iosDistributionEncrypted, key, keyContext.iosDistribution(app.id))) as IosDistribution)
      : null,
    google_play: !held && app.googlePlayKeyEncrypted
      ? { service_account_json: decrypt(app.googlePlayKeyEncrypted, key, keyContext.googlePlay(app.id)) }
      : null,
    app_store_connect: appStoreConnect,
    galaxy_store:
      !held && app.galaxyKeyEncrypted && app.galaxyContentId && app.galaxyServiceAccountId
        ? {
            content_id: app.galaxyContentId,
            service_account_id: app.galaxyServiceAccountId,
            private_key: decrypt(app.galaxyKeyEncrypted, key, keyContext.galaxyStore(app.id)),
          }
        : null,
    huawei_appgallery:
      !held && app.huaweiClientSecretEncrypted && app.huaweiClientId && app.huaweiAppId
        ? {
            app_id: app.huaweiAppId,
            client_id: app.huaweiClientId,
            client_secret: decrypt(app.huaweiClientSecretEncrypted, key, keyContext.appGallery(app.id)),
          }
        : null,
    xiaomi_getapps:
      !held && app.xiaomiPasswordEncrypted && app.xiaomiUserName && app.xiaomiCertificate
        ? {
            user_name: app.xiaomiUserName,
            password: decrypt(app.xiaomiPasswordEncrypted, key, keyContext.xiaomi(app.id)),
            public_certificate: app.xiaomiCertificate,
            release_notes: app.xiaomiReleaseNotes?.trim() || XIAOMI_DEFAULT_RELEASE_NOTES,
          }
        : null,
    // 102.2 Only where the build sets App Review Information: the client's key, and an upload.
    app_review: uploads && appStoreConnect && options.appReview ? options.appReview(app, key) : null,
  };
}

export type SaveSigningKeysResult = { ok: true } | { ok: false; code: "key_exists"; message: string };

const KIND_NAME = { androidUploadKeyEncrypted: "an Android upload key", iosDistributionEncrypted: "an iOS distribution certificate" } as const;

/**
 * Encrypts and saves the keys the pipeline created. A key that is already
 * saved is NEVER overwritten: a new Android upload key would stop the client
 * from updating their app on Google Play. If any key in the request exists,
 * nothing is saved and the result is `key_exists`.
 */
export async function saveSigningKeys(
  store: DataStore,
  app: App,
  keys: SigningKeys,
  key: Buffer,
  now: Date,
): Promise<SaveSigningKeysResult> {
  const patch: SigningKeysPatch = {};
  if (keys.android_upload_key) {
    patch.androidUploadKeyEncrypted = encrypt(JSON.stringify(keys.android_upload_key), key, keyContext.androidUploadKey(app.id));
  }
  if (keys.ios_distribution) {
    patch.iosDistributionEncrypted = encrypt(JSON.stringify(keys.ios_distribution), key, keyContext.iosDistribution(app.id));
  }
  const existing = (Object.keys(patch) as (keyof SigningKeysPatch)[]).filter((column) => app[column] !== null);
  // The store checks again in the same write, so two requests at once can't both save.
  if (existing.length === 0 && (await store.saveSigningKeys(app.id, patch, now))) return { ok: true };
  const current = (await store.getAppById(app.id)) ?? app;
  const taken = (Object.keys(patch) as (keyof SigningKeysPatch)[]).filter((column) => current[column] !== null);
  const names = (taken.length ? taken : existing).map((column) => KIND_NAME[column]);
  return {
    ok: false,
    code: "key_exists",
    message: `This app already has ${names.join(" and ") || "this key"}. Saved keys are never replaced.`,
  };
}

/**
 * The App Store Connect key as OpenSSL writes it (PKCS#8 PEM), so fastlane can read it whatever
 * shape it was saved in. Anything Node can't read is sent as it was, and the build says so.
 */
export function canonicalPrivateKey(pem: string): string {
  try {
    return createPrivateKey(rewrapPem(pem)).export({ type: "pkcs8", format: "pem" }).toString().trimEnd();
  } catch {
    return pem;
  }
}
