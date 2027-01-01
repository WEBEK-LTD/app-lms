import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import type { PluginProduct } from "../data/types";
import { TEMPLATE_PRODUCTS } from "../yalla/templates";

/**
 * 324 Who may send a release without the admin page: our own workflow on
 * GitHub ("Publish plugins", .github/workflows/plugin-release.yml), run by
 * hand on main, on GitHub's own machines. GitHub signs a token for each run
 * that says all of that; it lasts minutes and is made for this address only,
 * so there is no password to keep, to lose or to change. The repository is
 * checked by its number too: a name can be taken by someone else, a number
 * can't. A pull request, another branch, another workflow, a fork or our own
 * build machines get no token that passes.
 *
 * 326 Two repositories have such a workflow, each for its own products only:
 * this one, and the private one where the products' code is that isn't public.
 */
export const RELEASE_AUDIENCE = "https://yallapp.com.tr/api/v1/releases";
export const GITHUB_ISSUER = "https://token.actions.githubusercontent.com";
const GITHUB_JWKS = `${GITHUB_ISSUER}/.well-known/jwks`;

const MAIN = "refs/heads/main";

/** What each claim of GitHub's token must say, for the workflow of one repository. */
function claimsOf(repository: string, id: string): Readonly<Record<string, string>> {
  const workflow = `${repository}/.github/workflows/plugin-release.yml@${MAIN}`;
  return { repository, repository_id: id, ref: MAIN, workflow_ref: workflow, job_workflow_ref: workflow, event_name: "workflow_dispatch", runner_environment: "github-hosted" };
}

/** Who sends what: each repository's workflow, and the products whose code it has. */
export const RELEASE_SENDERS: readonly { claims: Readonly<Record<string, string>>; products: readonly PluginProduct[] }[] = [
  { claims: claimsOf("WEBEK-LTD/app-lms", "1415014478"), products: ["yallapp", "yalla_lms", "yalla_theme", "yalla_exams"] },
  { claims: claimsOf("WEBEK-LTD/yalla-products", "1518820832"), products: ["yalla_seasons", "yalla_editor", "yalla_store", ...TEMPLATE_PRODUCTS] },
];

/** A run allowed to send a release: who started it, its number, and what it may send. */
export interface ReleaseRun {
  actor: string;
  runId: string;
  products: readonly PluginProduct[];
}

let githubKeys: JWTVerifyGetKey | undefined;

/** The run behind this token; null when GitHub didn't sign it, it's over, or any claim says something else. */
export async function releaseRun(token: string, options: { keys?: JWTVerifyGetKey; now?: Date } = {}): Promise<ReleaseRun | null> {
  const keys = options.keys ?? (githubKeys ??= createRemoteJWKSet(new URL(GITHUB_JWKS)));
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: GITHUB_ISSUER,
      audience: RELEASE_AUDIENCE,
      algorithms: ["RS256"],
      requiredClaims: ["exp", "iat"],
      clockTolerance: 30,
      ...(options.now ? { currentDate: options.now } : {}),
    });
    const sender = RELEASE_SENDERS.find(({ claims }) => Object.entries(claims).every(([claim, value]) => payload[claim] === value));
    if (!sender) return null;
    const actor = typeof payload.actor === "string" ? payload.actor.slice(0, 80) : "";
    const runId = typeof payload.run_id === "string" ? payload.run_id : "";
    return actor && /^\d{1,20}$/.test(runId) ? { actor, runId, products: sender.products } : null;
  } catch {
    return null;
  }
}
