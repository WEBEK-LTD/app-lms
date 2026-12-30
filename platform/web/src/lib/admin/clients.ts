import type { PlanChange } from "../billing/plan-change";
import { decrypt, encrypt } from "../crypto/encryption";
import { newId } from "../crypto/tokens";
import type { DataStore, PackChange } from "../data/store";
import type { App, Client, License, PlanPayment } from "../data/types";
import { generateLicenseKey, hashLicenseKey } from "../license/key";
import { appIsActive } from "../license/status";
import type { Plan } from "../plans";
import { appLabel } from "../app/label";

export const keyContext = (licenseId: string) => `license-key:${licenseId}`;

export function revealLicenseKey(license: License, encryptionKey: Buffer): string {
  return decrypt(license.keyEncrypted, encryptionKey, keyContext(license.id));
}

/**
 * The key as the admin pages show it, or null when it can't be decrypted
 * here (encrypted with a key this server doesn't have, or damaged), logged
 * once per page: the page shows the rest of the client, and a new key
 * replaces the old one.
 */
export function shownLicenseKey(license: License, encryptionKey: Buffer): string | null {
  try {
    return revealLicenseKey(license, encryptionKey);
  } catch (error) {
    console.error(`[admin] license ${license.id} of client ${license.clientId}: the key can't be shown: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** End of the chosen day in UTC: a plan "active until 31 March" works all of 31 March. */
export function endOfDayUtc(date: string): Date {
  return new Date(`${date}T23:59:59.999Z`);
}

async function uniqueKey(store: DataStore): Promise<{ key: string; hash: string }> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const key = generateLicenseKey();
    const hash = hashLicenseKey(key);
    if (!(await store.getLicenseByHash(hash))) return { key, hash };
  }
  throw new Error("Could not generate a unique license key");
}

export interface ActivationOutcome {
  license: License;
  licenseKey: string;
  created: boolean;
  /** The app the license is for; null before the account's first app exists. */
  app: App | null;
}

/**
 * Which of a client's apps an action is for. A string must be one of their
 * apps (null when it isn't). Left out: their only app, or no app before the
 * first one exists; with several apps it can't be guessed, so it throws.
 */
export async function resolveClientApp(store: DataStore, client: Pick<Client, "id">, appId?: string | null): Promise<App | null | undefined> {
  const apps = await store.listAppsByClient(client.id);
  if (typeof appId === "string") return apps.find((a) => a.id === appId);
  if (apps.length > 1) throw new Error("Choose which app");
  return apps[0] ?? null;
}

/** A new license for an app (or for the account's first one), with a key of its own. */
async function newLicense(
  store: DataStore,
  input: Pick<License, "clientId" | "appId" | "plan" | "expiresAt" | "nextPlan" | "nextPlanAt">,
  encryptionKey: Buffer,
  now: Date,
): Promise<{ license: License; licenseKey: string }> {
  const { key, hash } = await uniqueKey(store);
  const id = newId();
  return {
    licenseKey: key,
    license: { id, ...input, keyHash: hash, keyEncrypted: encrypt(key, encryptionKey, keyContext(id)), keyLast4: key.slice(-4), createdAt: now, updatedAt: now },
  };
}

/** After an app's plan was activated or extended: its account active, with the note; 187 a request to publish the app that waited for its plan (`started`) reaches our team. */
async function accountActivated(
  store: DataStore,
  input: { client: Client; app: App | null; note: string; started: boolean; keepSuspended?: boolean },
  now: Date,
): Promise<void> {
  const { client, app } = input;
  const note = input.note.trim();
  const paymentNote = note ? [client.paymentNote, `${now.toISOString().slice(0, 10)}: ${note}${app ? ` (${appLabel(app)})` : ""}`].filter(Boolean).join("\n") : client.paymentNote;
  await store.updateClient(client.id, { status: input.keepSuspended && client.status === "suspended" ? "suspended" : "active", paymentNote, activatedAt: client.activatedAt ?? now }, now);
  if (!app || !input.started) return;
  const { publishingPlanPaid } = await import("../publishing/service");
  await publishingPlanPaid(store, (await store.getAppById(app.id)) ?? app);
}

/**
 * Activates or renews one app of a client: sets its plan and end date, and
 * creates its license key on its first activation. Renewing keeps the same
 * key, so the site that already uses it keeps working. The account becomes
 * active with its first activation. `appId` left out: the client's only app
 * (or the license for their first app, before it exists). For our team, and
 * a demo: 291.12 what a payment pays is added by givePlanPeriod.
 */
export async function activateClient(
  store: DataStore,
  input: {
    clientId: string;
    appId?: string | null;
    plan: Plan;
    activeUntil: Date;
    paymentNote: string;
    /** 13.3 A downgrade that starts later; left out, any scheduled one is cleared. */
    nextPlan?: Plan | null;
    nextPlanAt?: Date | null;
  },
  encryptionKey: Buffer,
  now: Date,
): Promise<ActivationOutcome> {
  const client = await store.getClientById(input.clientId);
  if (!client) throw new Error("Client not found");
  const app = await resolveClientApp(store, client, input.appId);
  if (app === undefined) throw new Error("App not found");

  let license = await store.getLicenseForApp(client.id, app?.id ?? null);
  // 187 Whether the app had a plan running before this one.
  const hadPlan = appIsActive(license, client, now);
  // 320 Or its free trial, which held a request to publish it: a plan our team gives past it opens that.
  const { trialHolds } = await import("../billing/trial");
  const held = hadPlan && app !== null && (await trialHolds(store, app));
  const created = !license;
  const next = { nextPlan: input.nextPlan ?? null, nextPlanAt: input.nextPlan ? (input.nextPlanAt ?? null) : null };
  let licenseKey: string;
  if (license) {
    await store.updateLicense(license.id, { plan: input.plan, expiresAt: input.activeUntil, ...next }, now);
    license = { ...license, plan: input.plan, expiresAt: input.activeUntil, ...next, updatedAt: now };
    licenseKey = revealLicenseKey(license, encryptionKey);
  } else {
    const made = await newLicense(store, { clientId: client.id, appId: app?.id ?? null, plan: input.plan, expiresAt: input.activeUntil, ...next }, encryptionKey, now);
    await store.createLicense(made.license);
    ({ license, licenseKey } = made);
  }
  await accountActivated(store, { client, app, note: input.paymentNote, started: (!hadPlan || (held && !(await trialHolds(store, app)))) && input.activeUntil.getTime() > now.getTime() }, now);
  return { license, licenseKey, created, app };
}

/** 291.12 Tries at adding a payment's period while something else keeps changing the app's license. */
const GIVE_TRIES = 5;

/**
 * 291.12 A paid period added to its app's license (or the license made with
 * it), and the storage packs paid with it: once, however often the payment's
 * delivery is tried and whatever was paid since. The payment is marked as
 * given in the same step (the store's giveLicenseTime), and what the period
 * does is worked out again when the license changed since it was read.
 * `change` is null when an earlier try gave it: only what was left is done
 * then (the account active, the note, the publishing request).
 */
export async function givePlanPeriod(
  store: DataStore,
  input: {
    payment: Pick<PlanPayment, "id" | "clientId" | "tokenHash">;
    /** The app it pays, found again at each try: the account's first one may have been made meanwhile. */
    app: () => Promise<App | null>;
    /** What the period does to the license as it is then (lib/billing/plan-change.ts). */
    changeFor: (license: License | null, app: App | null) => Promise<PlanChange>;
    /** 51 What the storage packs paid with it become, until the plan's new end. */
    packs?: (app: App | null, until: Date) => Promise<PackChange[]>;
    note: (change: PlanChange | null) => string;
    /** A renewal charged on its own: an account our team suspended stays suspended. */
    keepSuspended?: boolean;
    /** 320 Whether a request to publish that waited reaches our team with it, when it isn't as for any plan (null): a free trial holds it, its first charge lets it go. */
    opensStores?: (app: App | null) => Promise<boolean | null>;
  },
  encryptionKey: Buffer,
  now: Date,
): Promise<ActivationOutcome & { change: PlanChange | null }> {
  const { payment } = input;
  for (let attempt = 0; attempt < GIVE_TRIES; attempt += 1) {
    const app = await input.app();
    const client = await store.getClientById(payment.clientId);
    if (!client) throw new Error("Client not found");
    const appId = app?.id ?? null;
    const read = await store.getLicenseForApp(client.id, appId);
    const change = await input.changeFor(read, app);
    const time = { plan: change.plan, expiresAt: change.activeUntil, nextPlan: change.nextPlan, nextPlanAt: change.nextPlanAt };
    const packs = (await input.packs?.(app, change.activeUntil)) ?? [];
    const made = read ? null : await newLicense(store, { clientId: client.id, appId, ...time }, encryptionKey, now);
    const given = await store.giveLicenseTime(payment.id, made ? { create: made.license, packs } : { read: read!, patch: time, packs }, now);
    if (given === "changed") continue;
    if (given === "given") {
      const license = made?.license ?? { ...read!, ...time, updatedAt: now };
      await accountActivated(store, { client, app, note: input.note(change), started: (await input.opensStores?.(app)) ?? (!appIsActive(read, client, now) && change.activeUntil.getTime() > now.getTime()), keepSuspended: input.keepSuspended }, now);
      return { license, licenseKey: made?.licenseKey ?? revealLicenseKey(license, encryptionKey), created: made !== null, app, change };
    }
    if (!read) throw new Error("The license this payment paid isn't there any more");
    // A license made with this payment has its time: its key is new to the client.
    const givenAt = (await store.getPlanPaymentByToken(payment.tokenHash))?.givenAt;
    const created = givenAt?.getTime() === read.createdAt.getTime();
    if (client.status === "pending" || !client.paymentNote?.includes(input.note(null).trim())) {
      await accountActivated(store, { client, app, note: input.note(null), started: (await input.opensStores?.(app)) ?? (created && read.expiresAt.getTime() > now.getTime()), keepSuspended: input.keepSuspended }, now);
    }
    return { license: read, licenseKey: revealLicenseKey(read, encryptionKey), created, app, change: null };
  }
  throw new Error("The app's license kept changing while this payment was added to it");
}

export async function suspendClient(store: DataStore, clientId: string, now: Date): Promise<void> {
  await store.updateClient(clientId, { status: "suspended" }, now);
}

/** Lifts a suspension. The plan dates are unchanged. */
export async function reinstateClient(store: DataStore, clientId: string, now: Date): Promise<void> {
  const licenses = await store.listLicensesByClient(clientId);
  await store.updateClient(clientId, { status: licenses.length ? "active" : "pending" }, now);
}

/**
 * Replaces an app's key (for example after a leak). The old key stops working
 * and the site must activate again. `appId` left out: the client's only app.
 */
export async function regenerateLicenseKey(
  store: DataStore,
  clientId: string,
  encryptionKey: Buffer,
  now: Date,
  appId?: string | null,
): Promise<string> {
  const app = await resolveClientApp(store, { id: clientId }, appId);
  const license = app === undefined ? null : await store.getLicenseForApp(clientId, app?.id ?? null);
  if (!license) throw new Error("This app has no license yet");
  const { key, hash } = await uniqueKey(store);
  await store.updateLicense(
    license.id,
    { keyHash: hash, keyEncrypted: encrypt(key, encryptionKey, keyContext(license.id)), keyLast4: key.slice(-4) },
    now,
  );
  await store.deleteActivation(license.id);
  return key;
}
