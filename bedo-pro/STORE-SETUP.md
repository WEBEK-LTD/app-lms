# Bedo Pro in the stores

What the owner does once in Google Play Console and App Store Connect, the
secrets the release workflow needs, and how to run it. Nothing here is
uploaded automatically: the workflow builds on demand, and uploads to Google
Play internal testing and TestFlight only when asked and only when the
secrets are set. It never submits for review.

## The app

| | |
| --- | --- |
| Name | Bedo Pro |
| Bundle id / package name | `com.australiandentalacademy.bedopro` (placeholder) |
| Version | 1.0.0, build 1 (`pubspec.yaml`; the workflow sets a build number that only goes up) |
| Category | Education |
| Devices | iPhone only (portrait); Android phones |
| Languages | English, Arabic |
| Privacy policy | https://australiandentalacademy.com/privacy-policy/ |
| Support | https://australiandentalacademy.com/contact/ |
| Account deletion | https://australiandentalacademy.com/account/delete/ (and in the app: Account › Privacy and data › Delete account) |

The id and the name are set once, in `identity.xcconfig`; iOS and Android
both read them from there. **Confirm the id with the academy before the first
upload**: neither store lets it change afterwards.

## What's in this folder

- `identity.xcconfig`: the app's id and name.
- `store/android/<lang>/`: Google Play listing (title, short and full
  description, release notes) in `en-US` and `ar`.
- `store/ios/`: App Store listing per locale (`en-US`, `ar-SA`: name,
  subtitle, description, keywords, promotional text, URLs, release notes),
  `age_rating.json`, `primary_category.txt`, `copyright.txt`,
  `review_notes.txt` (App Review notes, how to reach every screen).
- `store/privacy-answers.md`: drafts of Google Play's Data safety form, the
  App Store's App Privacy answers, content rating and target audience.
- `store/art/`: the App Store icon (1024, no transparency), the Google Play
  icon (512) and feature graphic (1024 x 500), and the screenshots:
  `screenshots/iphone-6.9/`, `iphone-6.5/`, `android-phone/`, each in `en`
  and `ar`.
- `brand/crest.png`: the academy's crest (from australiandentalacademy.com),
  the source of every icon.
- `tool/store_art.py`: draws the icons (`icons`) and the store art
  (`store`); `tool/shoot.js` captures the screens from the demo web build.
  The steps are at the top of each file.
- `ios/Runner/PrivacyInfo.xcprivacy`: the iOS privacy manifest. It matches
  `store/privacy-answers.md`; change both together.

## 1. Google Play Console

1. **Create app**: name "Bedo Pro", default language English (United
   States), App, Free. Accept the declarations.
2. **Play App Signing** stays on (the default). Google keeps the app signing
   key; the workflow signs with an *upload key* (section 3).
3. **The first upload is by hand** (Google Play's API can't make the first
   release of a new app): run the workflow once with the upload key set
   (section 4, `upload` off), download `bedo-pro-aab` from the run, and in
   Testing › Internal testing › Create new release, upload
   `app-release.aab`. Add testers (an email list) and roll it out.
4. **Store listing** (Grow › Store presence › Main store listing): paste
   from `store/android/en-US/`; add Arabic (`ar`) as a translation and paste
   from `store/android/ar/`. App icon `store/art/google-play-icon-512.png`,
   feature graphic `store/art/google-play-feature-graphic-1024x500.png`,
   phone screenshots `store/art/screenshots/android-phone/<lang>/`.
5. **App content** (Policy › App content): privacy policy URL; App access
   (the demo account: email and password, typed into Play Console, never in
   this repository); Ads: no; Content rating; Target audience: 18 and over;
   Data safety; Account deletion URL. Answers: `store/privacy-answers.md`.
6. **Category**: Education. Contact email and website: the academy's.
7. **A service account for uploads**: in Google Cloud, create a service
   account and a JSON key for it; in Play Console › Users and permissions,
   invite its email with the permission "Release apps to testing tracks"
   for Bedo Pro only. The JSON key becomes `BEDO_PLAY_SERVICE_ACCOUNT_JSON`.

## 2. App Store Connect

1. **Certificates, Identifiers & Profiles** (developer.apple.com): register
   the App ID `com.australiandentalacademy.bedopro` (explicit). No
   capabilities are needed (no push entitlement yet, no associated domains).
2. **App Store Connect › Apps › New App**: iOS, name "Bedo Pro", primary
   language English (U.S.), the bundle id above, SKU `bedo-pro`.
3. **An API key** (Users and Access › Integrations › App Store Connect API):
   a team key with the **Admin** role (Xcode needs it to create the
   distribution certificate and profile in the cloud). Download the `.p8`
   once; note its Key ID and the Issuer ID.
4. **App Information**: category Education; Content Rights: the app shows
   content the academy owns; Age Rating from `store/ios/age_rating.json`.
5. **App Privacy**: privacy policy URL, then the data types in
   `store/privacy-answers.md` (no tracking).
6. **Version 1.0**: for English (U.S.) and Arabic, paste from
   `store/ios/en-US/` and `store/ios/ar-SA/` (name, subtitle, promotional
   text, description, keywords, support and marketing URLs). Screenshots:
   `store/art/screenshots/iphone-6.9/<lang>/` for the 6.9" display and
   `iphone-6.5/<lang>/` for 6.5". No iPad screenshots: the app is
   iPhone-only.
7. **App Review Information**: sign-in required, the demo account's email
   and password (typed here, never in this repository), contact details,
   and the notes in `store/ios/review_notes.txt`.
8. **Export compliance** is answered in the app (`ITSAppUsesNonExemptEncryption`
   = NO: only HTTPS), so builds go straight to TestFlight.

## 3. Secrets and variables

Repository › Settings › Secrets and variables › Actions. Names only here;
values never go in the repository, an issue or a chat.

| Name | Kind | What |
| --- | --- | --- |
| `BEDO_ANDROID_UPLOAD_KEYSTORE` | secret | The upload keystore (PKCS12 `.jks`) in base64 |
| `BEDO_ANDROID_KEYSTORE_PASSWORD` | secret | Its password |
| `BEDO_ANDROID_KEY_ALIAS` | secret | The key's alias (`upload`) |
| `BEDO_ANDROID_KEY_PASSWORD` | secret | The key's password (the keystore's, for PKCS12) |
| `BEDO_PLAY_SERVICE_ACCOUNT_JSON` | secret | The service account's JSON key (section 1.7) |
| `BEDO_ASC_KEY_ID` | secret | App Store Connect API key id |
| `BEDO_ASC_ISSUER_ID` | secret | App Store Connect issuer id |
| `BEDO_ASC_PRIVATE_KEY` | secret | The `.p8` file's contents |
| `BEDO_APPLE_TEAM_ID` | variable | The Apple Developer team id (10 characters) |
| `BEDO_BUILD_NUMBER_OFFSET` | variable, optional | Added to every build number (if builds were uploaded another way first) |

Make the upload key once, on a computer you trust, and keep a copy somewhere
safe (a password manager); if it's ever lost, Play Console can reset it:

```sh
keytool -genkeypair -storetype PKCS12 -keystore bedo-upload.jks -alias upload \
  -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Bedo Pro, O=Australian Dental Academy, C=AU"
base64 -w0 bedo-upload.jks   # on macOS: base64 -i bedo-upload.jks
```

## 4. Running the release

Actions › **Bedo Pro release** › Run workflow:

- **stores**: both, android or ios.
- **version**: empty for the version in `pubspec.yaml`, or e.g. `1.0.1`. A
  version that is live on the App Store needs a new one.
- **upload**: off builds only (the App Bundle and IPA are attached to the
  run). On sends the App Bundle to Google Play **internal testing** and the
  IPA to **TestFlight**, when their secrets are set.

The run's summary lists which secrets are set and what was done. Without
the upload key the App Bundle is signed with a throwaway debug key (a check
build Google Play won't take). Without the App Store Connect key the iOS app
is compiled unsigned and no IPA is made.

Pull requests that change `bedo-pro/` run `flutter analyze` and
`flutter test` (`.github/workflows/bedo-pro.yml`).

## Before submitting for review

- The demo account works on the live site and is enrolled in a course.
- The web pages the app opens (mock exam, past results, free lectures, legal
  pages) show **no prices, checkout or "buy" links** when opened from the
  app: App Store guideline 3.1.1 and Google Play's payments policy. The app
  hides the site's header and footer, and links that leave the academy's
  sites open in the browser, but a buy button inside a page's content would
  still show.
- The Arabic site pages (`/ar/…`) exist for every page the app opens.
- Screenshots and listing approved by the academy.
