import type { App } from "../data/types";

/** The website switch an app uses now: its connector, or its backend. */
export function websiteOf(app: { backend: App["backend"]; connector: { kind: string; platform?: string } | null }): string {
  const connector = app.connector;
  if (!connector) return app.backend;
  return (connector.kind === "platform" && connector.platform) || connector.kind;
}
