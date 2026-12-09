# Bedo Pro in the stores

Bedo Pro is a **custom app**: the Australian Dental Academy publishes it on
its own Google Play and Apple developer accounts, through its own Yallapp
app, exactly like every client app. Only the code is different. There is no
separate release workflow and nothing is uploaded from this repository.

## The flow

1. **Yallapp admin**: Admin › Custom apps › Bedo Pro (already listed, slug
   `bedo-pro`, assigned to nobody). Under "Who can use it", pick the
   academy's account, then either all its apps or the one app that should
   be Bedo Pro. Save.
2. **The academy**, in its Yallapp dashboard, on that app:
   - The publishing area now says "This app uses its own design: Bedo Pro".
   - Sets the app's identity as for any app: name, bundle id / package name
     (it chooses it; neither store lets it change after the first upload),
     and the icon if it wants another one than the crest.
   - Connects its own Google Play and App Store Connect keys (App setup ›
     Publishing).
   - Publishes. The build pipeline builds `custom-apps/bedo-pro/` with that
     identity, signs it with the app's keys, and uploads it the way the
     academy's plan and publishing settings say (Google Play internal
     testing and TestFlight, and on to review when automatic publishing is
     on).
3. **Changing it**: the academy opens Studio on the app and changes Bedo Pro's
   colours, logo, launch and welcome texts, the Home announcement, the order
   of Home's sections, the tabs and its site's pages (`editor.json`), with
   the real app live beside them. Saved changes reach the app the next time
   it opens, with no new build; a new logo or name reaches the icon and the
   stores with the next Publish. Links can only open pages on the academy's
   own site, never a page to buy, pay or call. The team sees what changed in
   Admin › Custom apps and can put it back to the defaults.
4. **Taking it away**: removing the assignment (Admin › Custom apps, with a
   confirmation) puts the app back on the normal Yallapp app at its next
   build.

## The store kit in the admin

Admin › Custom apps › Bedo Pro › Store kit holds everything below for the
team: the screenshots (every size, English and Arabic, one by one or all as
a zip), the icons and feature graphic, the listing texts and the privacy,
age rating and review drafts, each with a copy button. The team can replace
an image or edit a text there; the files in `store/` are the originals.

For an assigned app, the build's store listing keeps the client's own texts
and screenshots, and takes the kit's screenshots and Arabic listing where
the client has none. The subtitle, keywords and promotional text aren't
sent by the pipeline: paste them in App Store Connect from the kit.

## What the academy needs on its own accounts

**Google Play Console**

1. Create the app: name "Bedo Pro", default language English (United
   States), App, Free. Play App Signing stays on.
2. Google Play takes the very first release of a new app only by hand: from
   the first Yallapp build, download the App Bundle and upload it in Testing
   › Internal testing. Every later build is uploaded by the pipeline.
3. Store listing: `store/android/en-US/` and, as a translation,
   `store/android/ar/`. Icon `store/art/google-play-icon-512.png`, feature
   graphic `store/art/google-play-feature-graphic-1024x500.png`, phone
   screenshots `store/art/screenshots/android-phone/<lang>/`.
4. App content: privacy policy, App access (the demo account, typed into
   Play Console, never into this repository), Ads: no, Content rating,
   Target audience: 18 and over, Data safety, Account deletion URL. Answers:
   `store/privacy-answers.md`. Category: Education.

**App Store Connect**

1. App Store Connect › Apps › New App: iOS, name "Bedo Pro", primary
   language English (U.S.), the bundle id chosen in Yallapp, SKU `bedo-pro`.
   (The pipeline registers the App ID and signs with the academy's key.)
2. App Information: category Education; age rating from
   `store/ios/age_rating.json`; App Privacy from `store/privacy-answers.md`
   (no tracking; matches `ios/Runner/PrivacyInfo.xcprivacy`).
3. Version 1.0, English (U.S.) and Arabic: `store/ios/en-US/` and
   `store/ios/ar-SA/` (name, subtitle, promotional text, description,
   keywords, URLs). Screenshots `store/art/screenshots/iphone-6.9/<lang>/`
   and `iphone-6.5/<lang>/`. The app is iPhone-only: no iPad screenshots.
4. App Review Information: sign-in required, the demo account (typed here,
   never in this repository), and the notes in `store/ios/review_notes.txt`.
5. Export compliance is answered in the app (`ITSAppUsesNonExemptEncryption`
   = NO, HTTPS only).

## The app

| | |
| --- | --- |
| Name | Bedo Pro (the app's name in Yallapp) |
| Bundle id / package name | The academy's choice in Yallapp (example in `config/example.json`: `com.australiandentalacademy.bedopro`) |
| Category | Education |
| Devices | iPhone only, portrait; Android phones |
| Languages | English, Arabic |
| Site | The app's site in Yallapp (https://australiandentalacademy.com), through the Yallapp plugin |
| Privacy policy | https://australiandentalacademy.com/privacy-policy/ |
| Support | https://australiandentalacademy.com/contact/ |
| Account deletion | https://australiandentalacademy.com/account/delete/ (and in the app: Account › Privacy and data › Delete account) |

## What's in this folder

- `custom-app.json`: the custom app's manifest (slug, name, site, Flutter
  version, platforms) the pipeline reads.
- `tool/apply_config.dart`: applies the build config the platform makes
  for the academy's app (identity, site and API, version).
- `store/android/<lang>/`, `store/ios/<locale>/`: the listings in English
  and Arabic; `store/ios/age_rating.json`, `review_notes.txt`,
  `primary_category.txt`, `copyright.txt`.
- `store/privacy-answers.md`: drafts for Data safety, App Privacy, content
  rating and target audience.
- `store/art/`: App Store icon (1024, no transparency), Google Play icon
  (512) and feature graphic (1024 x 500), and the screenshots (iPhone 6.9",
  iPhone 6.5", Android phone; English and Arabic), real demo screens under
  a short caption band.
- `brand/crest.png`: the academy's crest (from australiandentalacademy.com),
  the source of the icons. `tool/store_art.py` draws the icons and the store
  art; `tool/shoot.js` captures the screens from the demo web build (steps
  at the top of each file).

## Before submitting for review

- The demo account works on the live site and is enrolled in a course.
- The site's pages the app opens (mock exam, past results, free lectures,
  legal pages) show **no prices, checkout or "buy" links** when opened from
  the app (App Store 3.1.1, Google Play payments policy). The app hides the
  site's header and footer, and links that leave the academy's sites open in
  the browser, but a buy button inside a page's content would still show.
- The Arabic pages (`/ar/…`) exist for every page the app opens.
- The academy has approved the listing and the screenshots.
