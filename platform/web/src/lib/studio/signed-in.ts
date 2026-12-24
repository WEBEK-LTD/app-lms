import type { StudioNode, StudioPage } from "../pages/types";
import { mapTree } from "./tree";

/**
 * 180.11 What the app shows of a page for a person signed in or signed out:
 * an element marked for the other state is left out, as the app leaves it
 * out. Studio's canvas drew both, so Safra's cover had its question for a
 * new customer over the next trip of a signed-in one. The same node when
 * nothing on the page is marked.
 */
export function shownWhen(body: StudioNode, signedIn: boolean): StudioNode {
  const hidden = signedIn ? "signed_out" : "signed_in";
  const marked = (node: StudioNode): boolean => node.visibility === hidden || (node.children ?? []).some(marked) || (node.card ? marked(node.card) : false);
  if (!marked(body)) return body;
  // The page's own column always stays, whatever it is marked.
  return mapTree(body, (node) => (node.id !== body.id && node.visibility === hidden ? null : node)) ?? body;
}

/** 167 Whether [node] is a Sign out element. */
export function isSignOut(node: StudioNode): boolean {
  return node.action?.type === "sign_out";
}

/**
 * 295.9 A page as the app draws it over its account screen: a Sign out
 * element of the owner's is the account's own there, which it draws last,
 * in its look, never a second one over it (167, mobile/lib/modules/shared/
 * pages/studio_page.dart). The editor shows it where it was put; the
 * market's phones, as the app does.
 */
export function signOutLast(page: StudioPage): StudioPage {
  if (page.screen !== "account" || !page.body.children?.some(isSignOut)) return page;
  return { ...page, body: { ...page.body, children: page.body.children.filter((node) => !isSignOut(node)) } };
}
