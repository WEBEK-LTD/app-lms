# Bedo Pro

The Australian Dental Academy's own app: its ADC Part 1 and Part 2 courses,
the student's learning, and the academy's exam pages (mock exam, past
results, free lectures, ID verification), in English and Arabic, by day and
by night. A standalone Flutter project with its own design, to be added to
Yallapp later as a separate app.

## Run

```sh
flutter pub get
flutter run --dart-define=BEDO_DEMO=true          # the academy's fixtures, no server
flutter run --dart-define=BEDO_SITE=https://australiandentalacademy.com
```

Without `BEDO_DEMO`, the app talks to the academy's WordPress site through
the Yallapp plugin (`<site>/wp-json/yallapp/v1`), the same contract the main
Yallapp app uses (`docs/api/openapi.yaml` in this repository):

| What | Endpoint |
| --- | --- |
| Sign in, refresh, sign out | `POST /auth/password`, `/auth/refresh`, `/auth/logout` |
| Catalog | `GET /categories`, `/courses`, `/courses/{id}`, `/courses/{id}/curriculum` |
| The student's learning | `GET /me/courses`, `/lessons/{id}`, `POST /lessons/{id}/complete`, `/courses/{id}/enroll` (free courses) |
| Live classes, notifications | `GET /me/live-sessions`, `/me/notifications` |
| The academy's pages signed in | `POST /auth/web-link` (one-time link, `app_view`) |

Part 1 and Part 2 are found from the academy's course categories (their
names say Part 1 / Part 2).

## The academy's pages in the app

Opened inside the app, signed in on the academy's own site, in the app's
language (`/ar/…` in Arabic): mock exam `/mock_exam/`, past results
`/dashboard/my-past-results/`, free lectures `/dashboard/free_lectures/`,
privacy `/privacy-policy/`, terms `/terms-and-conditions/`, cookies
`/cookie-policy/`, contact `/contact/`, about `/about/`, FAQ `/faq/`, and the
public account deletion page `/account/delete/` (the in-app delete is
`DELETE /me`). ID verification opens https://verificationacademy.com.tr/.

## What the app never shows

No price, cart, checkout, payment, order, membership, points, wishlist or
call link (App Store 3.1.1, Google Play payments). A paid course the student
isn't enrolled in says it opens to enrolled students; free courses can be
joined in the app.

## Screens

- Before the app: the native splash and the animated launch (crest on navy), the
  landing story (three chapters, then Sign in · Create account · Continue as
  guest), sign in, create account (email, 6-digit code, name and password),
  forgot password, session expired.
- The app: Home, Search, Courses, a course, a lesson, My learning, the Exam
  centre and its four pages (mock exam, past results, free lectures, ID
  verification), Notifications.
- Account: profile, progress and certificates, edit profile, change password,
  devices, settings (language, appearance, notifications), privacy & data with
  delete account (App Store and Google Play rule), help & contact, legal pages,
  sign out.
- Every state is designed: loading skeletons, empty, offline, and the
  dialogs, sheets (the notification permission ask) and toasts.

## Design

Its own design, made for this app only: navy, red and sky from the academy's
WDA theme, Plus Jakarta Sans (Cairo in Arabic), Material Symbols Rounded,
flat colours (no gradients, no glow), the academy's own photographs.

- `lib/core/theme`: colours of each appearance, the type scale.
- `lib/core/motion.dart`: one family of curves; pages rise over the one
  before, which steps back; haptics on every tap; still when the phone asks
  for less motion.
- `lib/widgets/kit.dart`: press feedback, skeletons, photos, rings, buttons,
  designed empty and error states.
- `lib/widgets/backdrop.dart`: the ground under every screen, in two tones
  only: the page's colour, a fine paper grain, and the crest's shield drawn as
  three thin contour lines at very low contrast (mirrored in Arabic); titles
  sit on a tonal block of the same hue, closed by a hairline. Never a photo
  or a gradient behind content.
- `lib/widgets/surfaces.dart`: the confirm dialog, the bottom sheet, the
  notification permission ask, the toast.

## Checks

```sh
flutter analyze
flutter test            # every main screen: en/ar × light/dark, a 320×640 phone at the largest text
flutter build web --dart-define=BEDO_DEMO=true   # screenshots: ?at=/home&lang=ar&theme=dark&signed=out&state=offline&overlay=signout
```

## Release

```sh
flutter build appbundle --release   # signed with the upload key from BEDO_KEYSTORE_* (else the debug key)
flutter build ios --release --no-codesign
```

The app's id and name are in `identity.xcconfig` (both platforms). Store
listings, privacy answers, icons, screenshots and the owner's steps for
Google Play and the App Store: `STORE-SETUP.md`. Releases run by hand from
Actions › "Bedo Pro release" (`.github/workflows/bedo-pro-release.yml`);
pull requests run analyze and the tests (`bedo-pro.yml`).

## Assets

- `assets/photos`: the Australian Dental Academy's own photographs and crest
  (from its WDA website design).
- `assets/fonts`: Plus Jakarta Sans and Cairo, SIL Open Font License 1.1
  (`OFL.txt` beside each).
- `brand/crest.png`: the academy's crest at full size (from
  australiandentalacademy.com), the source of the app icons
  (`tool/store_art.py icons`).
