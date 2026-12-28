import type { App } from "../data/types";

/** The website switch an app uses now: its connector, or its backend. 300 Also from an app's row read in few columns: its connector's kind and platform alone. */
export function websiteOf(app: { backend: App["backend"]; connector: App["connector"] | { kind: string; platform?: string } }): string {
  const connector: { kind: string; platform?: string } | null = app.connector;
  if (!connector) return app.backend;
  return (connector.kind === "platform" && connector.platform) || connector.kind;
}
