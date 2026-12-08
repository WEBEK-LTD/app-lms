import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
    ".data/**",
    ".netlify/**",
    // 17 The app preview, built from mobile/ (mobile/tool/build_preview.sh).
    "public/preview-app/**",
    // 257 Each custom app's Studio preview, built from custom-apps/<slug>/ (build/scripts/custom_app_preview.sh).
    "public/custom-apps/*/preview/**",
  ]),
]);
