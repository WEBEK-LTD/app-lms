import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

/**
 * 324 Who may send a release without the admin page: our own workflow on
 * GitHub ("Publish plugins", .github/workflows/plugin-release.yml), run by
 * hand on main, on GitHub's own machines. GitHub signs a token for each run
 * that says all of that; it lasts minutes and is made for this address only,
 * so there is no password to keep, to lose or to change. The repository is
 * checked by its number too: a name can be taken by someone else, a number
 * can't. A pull request, another branch, another workflow, a fork or our own
 * build machines get no token that passes.
 */
export const RELEASE_AUDIENCE = "https://yallapp.com.tr/api/v1/releases";
export const GITHUB_ISSUER = "https://token.actions.githubusercontent.com";
const GITHUB_JWKS = `${GITHUB_ISSUER}/.well-known/jwks`;

const REPOSITORY = "WEBEK-LTD/app-lms";
const REPOSITORY_ID = "1415014478";
const MAIN = "refs/heads/main";
const WORKFLOW = `${REPOSITORY}/.github/workflows/plugin-release.yml@${MAIN}`;

/** What each claim of GitHub's token must say. */
export const RELEASE_CLAIMS: Readonly<Record<string, string>> = {
  repository: REPOSITORY,
  repository_id: REPOSITORY_ID,
  ref: MAIN,
  workflow_ref: WORKFLOW,
  job_workflow_ref: WORKFLOW,
  event_name: "workflow_dispatch",
  runner_environment: "github-hosted",
};

/** A run allowed to send a release: who started it, and its number. */
export interface ReleaseRun {
  actor: string;
  runId: string;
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
    if (Object.entries(RELEASE_CLAIMS).some(([claim, value]) => payload[claim] !== value)) return null;
    const actor = typeof payload.actor === "string" ? payload.actor.slice(0, 80) : "";
    const runId = typeof payload.run_id === "string" ? payload.run_id : "";
    return actor && /^\d{1,20}$/.test(runId) ? { actor, runId } : null;
  } catch {
    return null;
  }
}
