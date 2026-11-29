"use server";

import { redirect } from "next/navigation";
import { getCurrentUser, getManagedAccount } from "@/lib/auth/session";
import { onYallappLinkChanged } from "@/lib/community/api/trust-hooks";
import { confirmLink, linkedMail } from "@/lib/community/base/linking";
import { communityDeps } from "@/lib/community/deps";

/**
 * 231 "Link my account" on yallapp.com.tr/link-community: the signed-in
 * Yallapp user's account becomes the community member's (lib/community/base/linking.ts).
 * The page shows the outcome from `done` or `error`.
 */
export async function confirmCommunityLinkAction(form: FormData): Promise<void> {
  const state = String(form.get("state") ?? "");
  const back = form.get("return") === "app" ? "app" : "web";
  const user = await getCurrentUser();
  if (!user) redirect(`/api/community-link/sign-in?state=${encodeURIComponent(state)}&return=${back}`);
  // 231 Never while our team member works in a client's account: it would link their own account, not the client's. The page says so.
  if (await getManagedAccount()) redirect(`/link-community?state=${encodeURIComponent(state)}&return=${back}`);
  const deps = await communityDeps({ ip: "" });
  const result = await confirmLink(deps, state, user.id);
  if (!result.ok) redirect(`/link-community?error=${result.code}&return=${back}`);
  await onYallappLinkChanged({ deps, store: deps.store, now: deps.now }, result.member.id);
  // 231 The account's owner hears of it by email, whoever clicked: a link sent to them by someone else is caught.
  // The link is saved by now: a mail service that fails is logged, never shown as a failed link.
  try {
    await deps.mail(linkedMail(user, result.member));
  } catch (error) {
    console.error("community link: the linked email wasn't sent", error);
  }
  redirect(`/link-community?done=${encodeURIComponent(result.member.username)}&return=${back}&lang=${result.member.language}`);
}
