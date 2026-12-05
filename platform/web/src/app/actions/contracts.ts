"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDashT } from "@/i18n/dashboard";
import { contextCan, requireClient, requestIp } from "@/lib/auth/session";
import { contractsOfAccount } from "@/lib/contracts/account";
import { checkSigningCode, mailSignedCopies, maskEmail, PROOF_COOKIE, PROOF_MINUTES, requestSigningCode, resendContract, signContract, signingView, type ContractDeps } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { sendTemplate } from "@/lib/email/send";
import { appUrl, secureCookies, signingSecret } from "@/lib/env";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

/**
 * 252 The signing page's actions (yallapp.com.tr/contracts/sign/<token>):
 * email me a code, confirm it, sign. The page is the link's: no account is
 * needed; the code proves the email. Messages are in the contract's
 * language. And Dashboard › Contracts' "Email me the link".
 */

export interface SignState {
  ok?: boolean;
  /** A code went out: the page shows the code field. */
  codeSent?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
}

function deps(store: ContractDeps["store"]): ContractDeps {
  return { store, now: new Date(), secret: signingSecret(), baseUrl: appUrl(), mail: (key, to, values, options) => sendTemplate(key, to, values, options) };
}

async function who(): Promise<{ ip: string; userAgent: string }> {
  return { ip: await requestIp(), userAgent: ((await headers()).get("user-agent") ?? "").slice(0, 512) };
}

function tokenOf(formData: FormData): string {
  return String(formData.get("token") ?? "");
}

export async function requestContractCodeAction(_: SignState, formData: FormData): Promise<SignState> {
  const token = tokenOf(formData);
  const store = await getStore();
  const view = await signingView(store, token);
  if (!view) return { message: getDashT("en")("contracts.linkBad") };
  const t = getDashT(view.contract.lang);
  if (view.state !== "sign") redirect(`/contracts/sign/${token}`);
  const result = await requestSigningCode(deps(store), view, await who());
  if (!result.ok) return { message: t(result.reason === "too_many" ? "contracts.codeTooMany" : "contracts.failed") };
  return { ok: true, codeSent: true, message: t("contracts.codeSent", { email: maskEmail(view.contract.recipientEmail) }) };
}

export async function checkContractCodeAction(_: SignState, formData: FormData): Promise<SignState> {
  const token = tokenOf(formData);
  const store = await getStore();
  const view = await signingView(store, token);
  if (!view) return { message: getDashT("en")("contracts.linkBad") };
  const t = getDashT(view.contract.lang);
  if (view.state !== "sign") redirect(`/contracts/sign/${token}`);
  const code = String(formData.get("code") ?? "").slice(0, 20);
  const result = await checkSigningCode(deps(store), view, code, await who());
  if (!result.ok) {
    const message =
      result.reason === "wrong" ? t("contracts.codeWrong", { left: result.left ?? 0 }) : result.reason === "attempts" ? t("contracts.codeLimit") : result.reason === "too_many" ? t("contracts.codeTooMany") : t("contracts.codeExpired");
    return { codeSent: result.reason === "wrong", message, errors: { code: message } };
  }
  (await cookies()).set(PROOF_COOKIE, result.cookie, { httpOnly: true, secure: secureCookies(), sameSite: "lax", path: "/contracts", maxAge: PROOF_MINUTES * 60 });
  redirect(`/contracts/sign/${token}#sign`);
}

const SIGN_MESSAGE = {
  not_signable: "contracts.failed",
  need_code: "contracts.needCode",
  changed: "contracts.changed",
  name: "contracts.missingName",
  title: "contracts.missingTitle",
  agree: "contracts.missingAgree",
  signature: "contracts.missingSignature",
  failed: "contracts.failed",
} as const;

export async function signContractAction(_: SignState, formData: FormData): Promise<SignState> {
  const token = tokenOf(formData);
  const store = await getStore();
  const view = await signingView(store, token);
  if (!view) return { message: getDashT("en")("contracts.linkBad") };
  const t = getDashT(view.contract.lang);
  if (view.state !== "sign") redirect(`/contracts/sign/${token}`);
  const field = (name: string, max: number) => String(formData.get(name) ?? "").slice(0, max);
  const input = {
    name: field("name", 200),
    title: field("title", 200),
    agree: formData.get("agree") === "yes",
    method: field("method", 10),
    typedText: field("typed", 200),
    image: field("image", 500_000),
    shownHash: field("hash", 64),
  };
  const jar = await cookies();
  const d = deps(store);
  const result = await signContract(d, view, input, jar.get(PROOF_COOKIE)?.value, await who());
  if (!result.ok) {
    const message = t(SIGN_MESSAGE[result.reason]);
    const errors: Record<string, string> = result.reason === "name" || result.reason === "title" || result.reason === "agree" || result.reason === "signature" ? { [result.reason]: message } : {};
    return { message, errors, values: { name: input.name, title: input.title, method: input.method, typed: input.typedText } };
  }
  jar.delete({ name: PROOF_COOKIE, path: "/contracts" });
  await mailSignedCopies(d, view, result.signature, token);
  redirect(`/contracts/sign/${token}?signed=1`);
}

/** 252 Dashboard › Contracts: the waiting version's link, emailed again to the contract's address (a new link). */
export async function emailContractLinkAction(formData: FormData): Promise<void> {
  const context = await requireClient("billing");
  if (!contextCan(context, "billing")) redirect("/dashboard/contracts");
  const store = await getStore();
  const id = String(formData.get("id") ?? "");
  const contract = (await contractsOfAccount(store, context.client.id, context.user)).find((c) => c.id === id);
  if (!contract) redirect("/dashboard/contracts");
  if (!(await hitRateLimit(store, RATE_LIMITS.contractCodeVersion, `link:${contract.id}`, new Date())).allowed) redirect("/dashboard/contracts?link=limit");
  const actor = (context.staff ?? context.member ?? context.user).email;
  const result = await resendContract(deps(store), contract.id, `client: ${actor}`);
  redirect(`/dashboard/contracts?link=${result.ok ? "sent" : "none"}`);
}

