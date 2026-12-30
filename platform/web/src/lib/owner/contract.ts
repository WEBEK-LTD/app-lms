import { contractsOfAccount } from "../contracts/account";
import { contractDueAt, contractPdfLink, contractWaiting, linkOfSigned, showContract } from "../contracts/in-app";
import { checkSigningCode, mailSignedCopies, maskEmail, requestSigningCode, signContract, type ContractDeps, type SigningView } from "../contracts/service";
import { contractBlocks } from "../contracts/template";
import { bodyObject, invalid, notFound, OwnerError, rateLimited, type OwnerContext, type OwnerResult } from "./http";

/**
 * 315 `/contract` (docs/api/owner.yaml): the contract with Yallapp in
 * Yallapp Business, for the account's owner alone (lib/contracts/in-app.ts).
 * The words, the code and the signature are the signing page's.
 */

function depsOf(ctx: OwnerContext): ContractDeps {
  const { store, now, signingSecret, baseUrl, contractMail } = ctx.deps;
  return { store, now, secret: signingSecret, baseUrl, mail: contractMail ?? (async () => undefined) };
}

const isOwner = (ctx: OwnerContext) => ctx.access.role === "owner";
/** What the audit record says about where it was signed. */
const who = (ctx: OwnerContext) => ({ ip: ctx.deps.ip, userAgent: `Yallapp Business ${ctx.device.appVersion ?? ""} (${ctx.device.platform}, ${ctx.device.name})`.replace(/\s+/g, " ").slice(0, 512) });

function toSignJson(view: SigningView, now: Date) {
  const { contract, version } = view;
  const due = contractDueAt(contract)!;
  return {
    id: contract.id,
    number: contract.number,
    version: version.version,
    language: contract.lang,
    title: version.title,
    parties: { yallapp: version.parties.yallapp.name, client: version.parties.client.company },
    blocks: contractBlocks(version.body),
    content_hash: version.contentHash,
    email: maskEmail(contract.recipientEmail),
    due_at: due.toISOString(),
    overdue: due.getTime() <= now.getTime(),
  };
}

/** `GET /contract`: what waits for the signature (the week starts the first time), and what was signed. */
export async function getContract(ctx: OwnerContext): Promise<OwnerResult> {
  if (!isOwner(ctx) || ctx.client.status !== "active") return { status: 200, body: { to_sign: null, signed: [] } };
  const deps = depsOf(ctx);
  const view = await showContract(deps, ctx.client, ctx.user, who(ctx));
  const signed = [];
  for (const c of await contractsOfAccount(deps.store, ctx.client.id, ctx.user)) {
    const [versions, signatures] = await Promise.all([deps.store.listContractVersions(c.id), deps.store.listContractSignatures(c.id)]);
    for (const s of signatures) {
      const v = versions.find((x) => x.id === s.versionId);
      if (v) signed.push({ number: c.number, version: v.version, title: v.title, signed_at: s.signedAt.toISOString(), signer: s.signerName, pdf_url: contractPdfLink(deps, c.id, v.version) });
    }
  }
  signed.sort((a, b) => b.signed_at.localeCompare(a.signed_at));
  return { status: 200, body: { to_sign: view ? toSignJson(view, ctx.deps.now) : null, signed } };
}

async function waiting(ctx: OwnerContext): Promise<SigningView> {
  const view = isOwner(ctx) ? await contractWaiting(depsOf(ctx), ctx.client.id, ctx.user) : null;
  if (!view) throw notFound();
  return view;
}

/** `POST /contract/code`: a 6-digit code to the contract's email. */
export async function sendContractCode(ctx: OwnerContext): Promise<OwnerResult> {
  const view = await waiting(ctx);
  const result = await requestSigningCode(depsOf(ctx), view, who(ctx));
  if (!result.ok) throw result.reason === "too_many" ? rateLimited(60 * 60, ctx.t("contracts.codeTooMany")) : notFound();
  return { status: 200, body: { email: maskEmail(view.contract.recipientEmail) } };
}

/** `POST /contract/verify`: the code typed; the proof it gives signs within half an hour. */
export async function checkContractCode(ctx: OwnerContext): Promise<OwnerResult> {
  const view = await waiting(ctx);
  const result = await checkSigningCode(depsOf(ctx), view, String(bodyObject(ctx.req.body).code ?? "").slice(0, 20), who(ctx));
  if (result.ok) return { status: 200, body: { proof: result.cookie } };
  if (result.reason === "not_signable") throw notFound();
  const { t } = ctx;
  throw invalid({ code: result.reason === "wrong" ? t("contracts.codeWrong", { left: result.left ?? 0 }) : result.reason === "attempts" ? t("contracts.codeLimit") : result.reason === "too_many" ? t("contracts.codeTooMany") : t("contracts.codeExpired") });
}

const REFUSED = {
  not_signable: "contracts.failed",
  need_code: "contracts.needCode",
  changed: "contracts.changed",
  name: "contracts.missingName",
  title: "contracts.missingTitle",
  agree: "contracts.missingAgree",
  signature: "contracts.missingSignature",
  failed: "contracts.failed",
} as const;

/** `POST /contract/sign`: every check is the signing page's (`signContract`). */
export async function signContractHere(ctx: OwnerContext): Promise<OwnerResult> {
  const view = await waiting(ctx);
  const deps = depsOf(ctx);
  const body = bodyObject(ctx.req.body);
  const text = (name: string, max: number) => (typeof body[name] === "string" ? (body[name] as string).slice(0, max) : "");
  const result = await signContract(
    deps,
    view,
    { name: text("name", 200), title: text("title", 200), agree: body.agree === true, method: "touch", typedText: "", image: text("image", 500_000), shownHash: text("content_hash", 64) },
    text("proof", 200),
    who(ctx),
  );
  if (!result.ok) {
    const message = ctx.t(REFUSED[result.reason]);
    if (["name", "title", "agree", "signature", "need_code"].includes(result.reason)) throw invalid({ [result.reason === "need_code" ? "code" : result.reason]: message }, message);
    throw new OwnerError(409, "refused", message);
  }
  await mailSignedCopies(deps, view, result.signature, await linkOfSigned(deps, view.version.id));
  return getContract(ctx);
}
