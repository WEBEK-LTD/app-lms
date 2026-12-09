import { customAppOf } from "@/lib/custom-apps";
import { LOOK_CACHE, lookForApp } from "@/lib/custom-apps/editor";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";

/**
 * GET /api/v1/custom-apps/<app>/look: what the client changed in Studio on
 * an app built from a custom app (only the fields that differ from its
 * editor.json's defaults; none: `values` is empty and the app is as
 * designed). The app reads it at start, keeps it, and falls back to its
 * built-in defaults offline. Public and cached: it holds the app's look,
 * nothing about anyone.
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: RouteContext<"/api/v1/custom-apps/[appId]/look">): Promise<Response> {
  const { appId } = await params;
  const notFound = () => Response.json({ error: "not_found" }, { status: 404, headers: { "cache-control": "public, max-age=60" } });
  if (!UUID.test(appId)) return notFound();
  const store = await getStore();
  const app = await store.getAppById(appId);
  if (!app) return notFound();
  const customApp = await customAppOf(store, app);
  if (!customApp) return notFound();
  const look = await store.getCustomAppLook(app.id);
  const values = look && look.customAppId === customApp.id ? lookForApp(look.values, appUrl()) : {};
  return Response.json(
    { custom_app: customApp.slug, updated_at: look?.updatedAt.toISOString() ?? null, values },
    {
      headers: {
        // A change shows within a minute or so: the CDN keeps it as long as the app does, and serves the old one only briefly while it refreshes.
        "cache-control": LOOK_CACHE,
        "access-control-allow-origin": "*",
      },
    },
  );
}
