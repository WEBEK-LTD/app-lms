import { chooseApp, getClientContext } from "@/lib/auth/session";
import { appUrl } from "@/lib/env";
import { isPlan } from "@/lib/plans";
import { isPrefetch, nothingAhead } from "@/lib/prefetch";
import { isPeriodKey } from "@/lib/billing/periods";

/**
 * GET /dashboard/open?app=<id>&to=renew|change-plan|subscription|renewals|users|app-sign-in|media|builds|chat|addons: the links in the
 * owner emails and dashboard notices (13.2, 13.4). Opens the dashboard on
 * that app (only one of the signed-in client's own) and goes to the page.
 * 317.9 Not when a page that shows the link reads it ahead: the app being
 * worked on would change by itself.
 */
export async function GET(request: Request): Promise<Response> {
  if (isPrefetch(request)) return nothingAhead();
  const url = new URL(request.url);
  const go = (path: string) => new Response(null, { status: 303, headers: { location: `${appUrl()}${path}` } });
  const context = await getClientContext();
  if (!context) return go("/sign-in");
  const app = context.apps.find((a) => a.id === url.searchParams.get("app"));
  if (app) await chooseApp(app.id);
  const plan = url.searchParams.get("plan");
  // 133 And the period to start on.
  const period = url.searchParams.get("period");
  const params = new URLSearchParams();
  if (isPlan(plan)) params.set("plan", plan);
  if (isPeriodKey(period)) params.set("period", period);
  const query = params.size ? `?${params.toString()}` : "";
  switch (url.searchParams.get("to")) {
    case "renew":
      return go(`/dashboard/license${query}#renew`);
    case "change-plan":
      return go(`/dashboard/license${query}#change-plan`);
    // 298 From the emails about a plan's renewal: its subscription, at the top of the plan page.
    case "subscription":
      return go("/dashboard/license#subscription");
    // 291.6 The same for an add-on's: the plan page's renewals.
    case "renewals":
      return go("/dashboard/license#renewals");
    // 19 From the "own WhatsApp number failed" email.
    case "app-sign-in":
      return go("/dashboard/app-sign-in");
    // 51 From the storage emails and notices.
    case "media":
      return go("/dashboard/media");
    // 57 From a build in the dashboard's bell.
    case "builds":
      return go("/dashboard/builds");
    // 77 From the "chat messages deleted soon" email and notice, and a new message.
    case "chat":
      return go("/dashboard/chat");
    // 133 From the add-on emails and notices.
    case "addons":
      return go("/dashboard/addons");
    default:
      return go("/dashboard");
  }
}
