/**
 * 255 The custom apps the build pipeline can build: each one is a folder
 * custom-apps/<slug>/ at the repository's root, with its custom-app.json
 * (tests/unit/custom-apps.test.ts keeps this list and the folders the same).
 * A new custom app is a new folder, a slug here and its row in Admin › Custom apps.
 */
export const KNOWN_CUSTOM_APPS = ["bedo-pro"] as const;
export type KnownCustomApp = (typeof KNOWN_CUSTOM_APPS)[number];

export function isKnownCustomApp(slug: unknown): slug is KnownCustomApp {
  return typeof slug === "string" && (KNOWN_CUSTOM_APPS as readonly string[]).includes(slug);
}
