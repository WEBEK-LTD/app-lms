import "server-only";
import { cookies } from "next/headers";
import { actingNow } from "../auth/acting";
import { getBlobStore } from "../blobs";
import { decrypt, encrypt } from "../crypto/encryption";
import { appUrl, encryptionKey } from "../env";
import { OTP_TEST_TTL_SECONDS, type OtpTestTicket } from "./otp-test";

/**
 * Where a test code's ticket waits for the code to be typed: an encrypted
 * cookie of the admin's browser or, 326 from Yallapp Business, which keeps no
 * cookies, a file of that person's in the site's storage, encrypted too.
 */

const COOKIE = "yallapp_otp_test";
const CONTEXT = "otp-test";
const keyOf = (userId: string) => `otp-test/${userId}`;

const phonesOwn = (): string | null => {
  const acting = actingNow();
  return acting?.kind === "admin" ? acting.user.id : null;
};

const read = (sealed: string | undefined): OtpTestTicket | null => {
  try {
    return sealed ? (JSON.parse(decrypt(sealed, encryptionKey(), CONTEXT)) as OtpTestTicket) : null;
  } catch {
    return null;
  }
};

export async function keepTestTicket(ticket: OtpTestTicket): Promise<void> {
  const sealed = encrypt(JSON.stringify(ticket), encryptionKey(), CONTEXT);
  const phone = phonesOwn();
  if (phone) return getBlobStore().put(keyOf(phone), Buffer.from(sealed), "text/plain");
  (await cookies()).set(COOKIE, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && appUrl().startsWith("https:"),
    sameSite: "strict",
    path: "/admin",
    maxAge: OTP_TEST_TTL_SECONDS,
  });
}

/** The one of a person's phone. */
export const phonesTestTicket = async (userId: string): Promise<OtpTestTicket | null> => read((await getBlobStore().get(keyOf(userId)))?.data.toString("utf8"));

export async function readTestTicket(): Promise<OtpTestTicket | null> {
  const phone = phonesOwn();
  return phone ? phonesTestTicket(phone) : read((await cookies()).get(COOKIE)?.value);
}

export async function forgetTestTicket(): Promise<void> {
  const phone = phonesOwn();
  if (phone) return getBlobStore().delete(keyOf(phone));
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
