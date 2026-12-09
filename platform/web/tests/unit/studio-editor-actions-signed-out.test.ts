import { beforeEach, describe, expect, it, vi } from "vitest";
import { EDITOR_REFUSAL_TEXT, isEditorRefused } from "@/lib/pages/editor-access";

/**
 * 258 Every server action the Studio editor calls answers "signed out"
 * (or "not allowed") instead of redirecting, so the editor keeps the
 * owner's unsaved changes and asks them to sign in again.
 */

const session: { mode: "signed_out" | "redirect" } = { mode: "signed_out" };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...real,
    clientFor: vi.fn(async () => {
      if (session.mode === "redirect") throw Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/dashboard?denied=settings;307;" });
      return null;
    }),
  };
});
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const pages = await import("@/app/actions/pages");
const studio = await import("@/app/actions/studio");
const screens = await import("@/app/actions/studio-screens");
const samples = await import("@/app/actions/samples");
const media = await import("@/app/actions/media");
const customApp = await import("@/app/actions/studio-custom-app");

/** Each action the editor calls (app/studio/editor), with arguments it might send. */
const EDITOR_ACTIONS: [string, () => Promise<unknown>][] = [
  ["saveLayoutDraftAction", () => pages.saveLayoutDraftAction("{}", { appId: "a" })],
  ["publishLayoutAction", () => pages.publishLayoutAction("{}", { appId: "a" })],
  ["restoreLayoutVersionAction", () => pages.restoreLayoutVersionAction(1, { appId: "a" })],
  ["discardLayoutDraftAction", () => pages.discardLayoutDraftAction({ appId: "a" })],
  ["uploadOwnFontAction", () => pages.uploadOwnFontAction(new FormData())],
  ["readFigmaLinkAction", () => pages.readFigmaLinkAction("https://www.figma.com/design/abc/x", "figd_token")],
  ["importFigmaStudioAction", () => pages.importFigmaStudioAction("https://www.figma.com/design/abc/x", "figd_token", [])],
  ["saveStudioTemplateAction", () => studio.saveStudioTemplateAction("Mine", "{}")],
  ["deleteStudioTemplateAction", () => studio.deleteStudioTemplateAction("t1")],
  ["uploadDesignPictureAction", () => studio.uploadDesignPictureAction(new FormData())],
  ["saveStudioDesignAction", () => studio.saveStudioDesignAction("Mine", "saved", "{}")],
  ["loadStudioDesignAction", () => studio.loadStudioDesignAction("d1")],
  ["deleteStudioDesignAction", () => studio.deleteStudioDesignAction("d1")],
  ["applyDemoScreensAction", () => screens.applyDemoScreensAction("food")],
  ["applyDesignLookAction", () => screens.applyDesignLookAction({ primary: "#112233" })],
  ["saveSystemLookAction", () => screens.saveSystemLookAction({ look: null })],
  ["seedSamplesAction", () => samples.seedSamplesAction(["products"])],
  ["listMediaAction", () => media.listMediaAction({ kind: "image", library: true })],
  ["shareMediaAction", () => media.shareMediaAction({ id: "m1" })],
];

async function answerOf(run: () => Promise<unknown>): Promise<unknown> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof Redirected) return `redirected to ${error.url}`;
    throw error;
  }
}

beforeEach(() => {
  session.mode = "signed_out";
});

describe("258 the Studio editor's actions when the owner is signed out", () => {
  it.each(EDITOR_ACTIONS)("%s answers signed out, never redirects", async (_name, run) => {
    const answer = await answerOf(run);
    expect(isEditorRefused(answer)).toBe(true);
    expect(answer).toMatchObject({ ok: false, refusal: "signed_out", signedOut: true, errors: [EDITOR_REFUSAL_TEXT.signed_out] });
  });

  it("the custom app's Studio forms say so in their message", async () => {
    const values = new FormData();
    values.set("values", "{}");
    for (const run of [() => customApp.saveCustomAppLookAction({}, values), () => customApp.uploadCustomAppLogoAction({}, new FormData())]) {
      expect(await answerOf(run)).toEqual({ message: EDITOR_REFUSAL_TEXT.signed_out, signedOut: true });
    }
  });
});

describe("258 a session check that would redirect (a page the person may not use)", () => {
  it.each(EDITOR_ACTIONS)("%s answers not allowed instead", async (_name, run) => {
    session.mode = "redirect";
    const answer = await answerOf(run);
    expect(answer).toMatchObject({ ok: false, refusal: "denied", errors: [EDITOR_REFUSAL_TEXT.denied] });
    expect(answer).not.toHaveProperty("signedOut");
  });
});
