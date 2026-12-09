# Custom apps

Apps with their own design, made for one client each, that go through the
client's normal publishing: the client's bundle id, name, icon, store keys
and Publish button, built by the same pipeline as every Yallapp app
(`.github/workflows/build-apps.yml`, `build/scripts/`).

| Folder | App | Client's site |
| --- | --- | --- |
| `bedo-pro/` | Bedo Pro | Australian Dental Academy, https://australiandentalacademy.com |

## How one is used

1. A Yallapp admin adds it in **Admin › Custom apps** (name, the client's
   site, the slug of its folder here, preview screenshots) and, under "Who
   can use it", assigns it to the client's account or to one of its apps.
2. The client's app then shows "This app uses its own design" in its
   publishing area; everything else stays theirs.
3. Its next build carries the slug (`custom_app` in the build queue), and the
   pipeline builds `custom-apps/<slug>/` instead of `mobile/`
   (`build/scripts/app_code.py`). Removing the assignment takes the app back
   to the Yallapp app on its next build.

## What a custom app has

- `custom-app.json`: `slug` (the folder's name), `name`, `site_name`,
  `site_url`, `flutter_version`, `platforms` (`android`, `ios`).
- `tool/apply_config.dart <config.json>`: applies the build config the
  platform makes for the client's app (`docs/build-config.schema.json`): at
  least the bundle id and package name, the name, the version, and the
  site's API. `config/example.json` is the checked-in example; the generated
  files in the repository are made from it.
- `editor.json`: the fields the client can change in Yallapp Studio
  (colours, texts, sections...), each with its default: the app as
  designed. An empty `groups` list is allowed; the app still gets Studio's
  banner and live preview. The app reads the client's values at start from
  `GET /api/v1/custom-apps/<app id>/look` (only what changed), keeps them,
  and falls back to its defaults offline. After a change, run
  `node platform/web/scripts/custom-app-editors.mjs`.
- Its live preview for Studio: `build/scripts/custom_app_preview.sh <slug>`
  builds its web version (in the demo mode `preview.dart_defines` in
  `custom-app.json` names) into `platform/web/public/custom-apps/<slug>/preview/`,
  committed like `mobile/`'s preview; CI checks it is current and builds.
- Android signing from `android/key.properties` (the pipeline writes it for
  the build and deletes it after), launcher icons where
  `build/scripts/make_icons.py` writes them, `pubspec.lock`.
- iOS: `ios/Runner.xcworkspace`, an `AppIcon.appiconset`, a privacy
  manifest; signing is the pipeline's (fastlane).

Adding the next one: a folder here (with `editor.json`), its preview built
with `build/scripts/custom_app_preview.sh <slug>`, its slug in
`platform/web/src/lib/custom-apps/known.ts`, the two generated copies
(`node platform/web/scripts/custom-app-editors.mjs` and
`custom-app-kits.mjs`), and its row in Admin › Custom apps. Pull requests that change one run its analyze and tests
(`.github/workflows/custom-apps.yml`); `build/tests/test_custom_apps.py`
checks each folder can be built.
