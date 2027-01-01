# Yallapp Business

Yallapp's own app for the people who run an app on Yallapp (roadmap 59). It is
the client dashboard on a phone: owners sign in with the email and password of
their dashboard and work on the same data through the Owner API
([`docs/api/owner.yaml`](../docs/api/owner.yaml), `https://yallapp.com.tr/api/owner/v1`).

This is a separate Flutter app from the white-label client app in
[`mobile/`](../mobile), with the same conventions (Riverpod, go_router,
Material Symbols Rounded, ARB strings, secure token storage).

| | |
|---|---|
| Package | `yallapp_business` |
| Android applicationId | `tr.com.yallapp.business` |
| iOS bundle id | `tr.com.yallapp.business` |
| Minimum | Android: Flutter's default `minSdk`; iOS 15 (as `mobile/`) |
| Languages | English (default), Arabic (right to left), Turkish |
| Stores | Google Play and the App Store under Yallapp's own accounts (`docs/LAUNCH-CHECKLIST.md` › 7l) |

**No payments of any kind, on any platform.** Plans, renewals and storage
packs are read-only facts with "Manage on yallapp.com.tr", which opens the
browser. There are no buy, renew or upgrade buttons anywhere in the app.

## Run it

```sh
cd business
flutter pub get
flutter run --dart-define=YB_DEMO=true     # the demo: sample apps of every kind, in memory
flutter run                                # against yallapp.com.tr
```

In the demo, sign in with `owner@example.com` and `yallapp-demo`.

Build-time options (`--dart-define`, or `--dart-define-from-file`):

| Key | Default | What |
|---|---|---|
| `YB_API_URL` | `https://yallapp.com.tr/api/owner/v1` | The Owner API (a local platform: `http://10.0.2.2:3000/api/owner/v1` from the Android emulator) |
| `YB_WEBSITE_URL` | `https://yallapp.com.tr` | The website: password reset, legal pages, guides |
| `YB_DEMO` | `false` | Runs on the in-memory API (`lib/core/api/fake_owner_api.dart`) |
| `YB_FIREBASE_*` | none | Push notifications, below |

## Push notifications

Pushes come from **Yallapp Business's own Firebase project** (not a client's;
the server side is `OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT`, Phase 58). The app
takes the project's client options at build time, so no `google-services.json`
or `GoogleService-Info.plist` is needed in the repository, and none must ever
be committed:

```sh
cp config/firebase.example.json config/firebase.json   # git-ignored
# fill in the Android and iOS apps' API keys and app IDs from
# Firebase › Project settings › Your apps
flutter run --dart-define-from-file=config/firebase.json
```

CI (the Mobile workflow's "Yallapp Business" job, and the release workflow
below) builds with the options from the repository's Actions variables
`YB_FIREBASE_PROJECT_ID`, `YB_FIREBASE_SENDER_ID`,
`YB_FIREBASE_APP_ID_ANDROID`, `YB_FIREBASE_API_KEY_ANDROID`,
`YB_FIREBASE_APP_ID_IOS` and `YB_FIREBASE_API_KEY_IOS` (one of them may hold
the whole `google-services.json` or `GoogleService-Info.plist` instead:
`build/scripts/business_store.py firebase`).

Without these options the app works the same and Settings › Notifications
says notifications aren't set up in this build. With them, after sign-in the
app asks for permission, registers the token (`PUT /me/push-token`, again on
each token refresh), and a tapped push opens its screen on the right app
(`pushTarget` in `lib/core/services/push.dart`): an order, the appointments,
a conversation, the donations, the builds or the updates. A push that arrives
while the app is open shows at the bottom with "Open"; Kitchen mode reloads on
a new order. On iOS the push entitlement is in the project
(`ios/Runner/Runner.entitlements`, production, for Release;
`RunnerDebug.entitlements`, development, for Debug and Profile); the APNs key
goes to the Firebase project (LAUNCH-CHECKLIST 7l).

## What's in it

| Folder | |
|---|---|
| `lib/core/api/` | Typed models of the contract, the HTTP client (bearer token, `Accept-Language`, one refresh for any number of 401s, `{code, message}` errors), the media gate's chunk transport, the fake API |
| `lib/core/auth/` | Tokens in the keychain / encrypted storage (`flutter_secure_storage`), refresh |
| `lib/core/session.dart` | Sign in, the biometric lock, pending/suspended states, the app switcher's choice, the language |
| `lib/core/routing/` | Routes for every screen; the redirect from the session; pushes' deep links |
| `lib/features/` | One folder per screen group: auth, account, today, orders (and Kitchen mode), appointments, events (and the scanner), donations, catalog, media, inbox, users, stats, notify, preview, builds, more; 125 food, shipments, rides, market, school, prime, vip, launch (the opening) and studio (their shared pieces) |
| `lib/l10n/` | `app_{en,ar,tr}.arb`, written by `tool/build_arb.py` from `tool/strings_*.py` (one row per string in the three languages; the French, `app_fr.arb`, is written by hand and `test/unit/strings_test.dart` says what it misses; Phase 61's in `strings_d.py`, Phase 60's in `strings_e.py`, Phase 63's in `strings_f.py`, Phase 64's in `strings_g.py`, Phase 64b's in `strings_h.py`, Phase 125's in `strings_p125.py`, Phase 310's in `strings_p310.py`), then `flutter gen-l10n` |

Roadmap 61 added the dark theme (Settings › Appearance: the phone's setting,
light or dark, kept on the phone; colors from `YbColors` in
`lib/core/theme/theme.dart`, read with `context.yb`), Kitchen mode keeping the
screen on while it is open (`wakelock_plus`, `KitchenWake`), moving an
appointment to another free time (Appointments › Change time) and
notifications sent later (Send notification › Later, with the scheduled ones
to change or cancel).

Roadmap 63 added course questions and reviews to the Inbox (tabs
Messages, Questions, Reviews as the app and the person's role have them:
answer a question, reply under a review, hide it or show it again), and a
gym's door: Scan members (the member code in the customer's app, typed or
as a QR code; once a member a day), Members (find by name and check in,
today's check-ins) and Today's "Members in today". Statuses and "Needs you
now" come from the app's own strings with their plurals; mixed-script lines
keep each item whole in Arabic (`isolate`); the updates' Markdown shows
bold, italic and links (`MarkdownText`). The demo has a gym (Pulse Gym)
and the academy's questions and reviews.

Roadmap 64: a question, or a student's answer, can be hidden from others
and shown again (the Inbox's Hidden filter; its author still sees it in the
app); Members freezes a membership from a day until the day it's back or
until unfrozen, and unfreezes it (the door says "Frozen until …"); a tapped
push of another business the person is on switches to it first. The demo
has a hidden question and answer, and a frozen member (Nour Hany).

Roadmap 125 (Yallapp Business 1.0.2): apps made in Yallapp Studio get
their own tools, as the 1.0.2 designs draw them, light and dark. A food app
(tabs Today, Orders, Shipments, Chat, More) takes its food orders (New,
Active, Done, Problems): accepted with the time to prepare (the "Ready in"
sheet), rejected with why, marked ready or cancelled; its restaurants' delays
end and busy ones open again. Shipments show who is on duty, on the way and
waiting, and a waiting one goes to the closest courier on duty (the courier
sheet); couriers have a list of their own. A rides or taxi app (Today, Rides,
Chat, Stats, More) gives a searching ride to a free driver or cancels it. A
marketplace (Today, Market, Shipments, Chat, More) shows its orders, settles
complaints (a reply, the suggested refund, every decision the server allows,
with where the money goes) and lists its vendors. A school (Today, School,
Notify, Stats, More) has its day (who is in, buses, pick-ups, slips, fees)
and answers absence excuses (a note is needed to decline), teachers' reports
(comment, return, approve) and leave, one at a time. These engines never show
the catalog's Orders tab (the 1.0.1 bug: the server no longer sends
`orders=true` for them). Prime (every Studio app, `features.prime`): Today's
dark header with today against the same weekday last week, the morning brief,
Insights (this week or month against the last, peak hours, customers who came
back, the average order, best sellers), Smart alerts (each person's own, on
the server) and four Looks (Classic, Midnight gold, Ember, Sage; light and
dark; kept on this phone per app, with the Prime header's switch); an app on
a regular plan sees what Prime is with a link to the website and nothing to
buy. VIP (`Me.account_manager`): the account manager, WhatsApp, a call, and a
call booked in their free times. The app opens with a 1.2-second motion from
the launch screen's Ember dot (Android `launch_background`, `values-night`,
Android 12's splash in `values-v31`, iOS `LaunchScreen` with the
`LaunchBackground` color), still with the phone's reduced motion, gold for a
Prime app. Pushes open food orders, shipments, rides, complaints, market
orders and the school's excuses, reports and leave. The demo has Yalla Food,
Yalla Market, Hızlı Kurye, Yalla Taxi and Green Hill School.

Roadmap 132 (Yallapp Business 1.0.3): an order shows everything the owner
needs to send it. Its page has who ordered (the payment page's details, the
gift checkout's sender, or the app's account of the person; Call, WhatsApp,
the email), where it goes (the gift's recipient with their phone, the
restaurant's or the buyer's address, the place's zone and pin; Open in Maps
with the phone's own map app, Copy address), when (the delivery day and
slot, a restaurant's time asked for or as soon as possible), the gift card
(signed, or sent anonymously: the owner still sees the sender), the items
with their options, flash sale and add-ons indented under their item, the
payment (subtotal, coupon, points, the delivery fee with what made it up and
the time slot's fee, tax, total, refunded), the notes and the shipment's
tracking; the next steps stay at the screen's foot. The list shows who
ordered, for whom, the day and slot, and the total; "In progress" lists the
orders waiting for a bank transfer or the owner's own method too. Food,
marketplace, shipment and ride pages have each person with Call and WhatsApp
and each place with the map and Copy address (`lib/core/widgets/contact.dart`).
The demo has Leqaa, a Studio flower shop with gift orders.

The app lock (132): Settings › Unlock with fingerprint or face turns it on
and off only after the phone said it's the person (`local_auth`: a face or
a fingerprint with the phone's PIN, pattern or password as the fallback;
Android's `FlutterFragmentActivity` and `USE_BIOMETRIC`, iOS's
`NSFaceIDUsageDescription`). It asks on launch and when the app comes back
after the time chosen (immediately, 1, 5 or 15 minutes away). The lock
screen shows the app's mark and the business's name, "Unlock with Face ID"
(or fingerprint, or the phone's PIN when nothing else is set up) and "Use
phone PIN", and says what to do when no face or fingerprint is set up, when
the phone is locked out after too many tries, or when the phone has no
screen lock any more (it stays locked; signing out is the way). Back does
nothing there, links and pushes wait for the unlock. While the lock is on
the app is hidden in the app switcher: a cover of its own while it isn't in
front, Android 13's `setRecentsScreenshotEnabled(false)` (older Android:
`FLAG_SECURE`) and an iOS blur (`AppDelegate.swift`), through the
`tr.com.yallapp.business/privacy` channel (`lib/core/services/privacy.dart`).

Prime's second set (132, `lib/features/prime/prime_more.dart`), each only
where the app has it: Customers (new and returning, the best customers by
spend, those away 30 or 60 days; names only for the team members who may
see orders), Products (best sellers, slow movers, running low, sold out),
Ratings and reviews, Quick actions (a coupon, a flash sale, today's delivery
times closed or opened, a restaurant's busy mode; prices, stock and what
shows in Catalog), a sales goal for the day, week or month with its ring on
Today and a push when it's reached, low stock as a smart alert, and the
weekly report by email (the app's weekly summary, with Prime's best sellers
and customers). An app given Prime as a gift by Yallapp
(`AppSummary.prime_gift`) shows "Prime · Gift from Yallapp"; a regular app's
Prime page lists all of it, with nothing to buy.

Roadmap 207 (Yallapp Business 1.0.4): ringtones. Seventeen of Yallapp's
own, made from code by `tool/ringtones.py` (AAC in `assets/sounds/` for the
app, Vorbis in `android/app/src/main/res/raw/` for Android's channels, IMA4
CAF in `ios/Runner/Sounds/` for iOS pushes, one ring and 25 seconds; run it
again after changing a tone). Settings › Ringtones
(`lib/features/more/ringtones_screen.dart`, `lib/core/services/ringtones.dart`)
chooses a sound for new orders, bookings, cancelled orders, messages and the
rest, how long orders and bookings ring until opened, vibration, Android's
alarm volume, the in-app volume and quiet hours, with Test ring. The choices
stay on the phone and go to the server (`PUT /me/push-sounds`); from then
on the phone's pushes are worded for them: Android gets them as data only
and the app shows them itself (`RingReceiver.kt`, `Ringing.kt`: a channel
per sound, ringing with Silence until opened, for at most the minutes
chosen), iOS gets the bundled sound in the push. While the app is open a
new order rings with a card over every screen (Silence, Open). The review
added order search, Mark as shipped with the carrier and tracking, copying
or sending an order's details, and a product search.

Roadmap 213 (Yallapp Business 1.0.5): seven money sounds join the 17
(Cha-ching, Coins dropping, Till and bell, Coin chime, Sale made, Piggy bank,
Receipt printer; `moneyRingtoneIds`), under Money and sales in the picker.
`python3 tool/ringtones.py <id> …` makes only the ringtones named, so the
others' files stay as they are.

Roadmap 214 (Yallapp Business 1.0.6): ring by order value, the end-of-day
summary and Pause the shop on Today; the home-screen widget
(`android/.../ShopWidget.kt`; on iOS the `ShopWidget` extension in
`ios/ShopWidget`, with `ios/Shared/WidgetShared.swift` in both targets),
which reads `GET /widget` with its own token (`lib/core/services/home_widget.dart`
hands it over); a new order's ongoing notification with Accept and Open on
Android, and its Live Activity on iPhones (`lib/core/services/live_activity.dart`,
`ios/Runner/WidgetBridge.swift`). The widget and the Live Activity open the
app with `yallappbusiness://push?…`, read as a tapped push.

Roadmap 215 (Yallapp Business 1.0.7): the Pharaonic theme beside the default
look (Settings › Appearance, kept on the phone as `yb.app_theme`; light and
dark follow the same setting). `lib/core/theme/pharaonic.dart` holds its
colours (`PharaonicColors`) and the `YbOrnaments` extension, which only the
Pharaonic theme has (`context.ornaments` is null in the default look);
`pharaonic_theme.dart` builds it from the default theme's structure;
`pharaonic_widgets.dart` paints its ground and ornaments from the paths in
`pharaonic_art.dart` (no SVG package). The New order card takes its skin
through `NewOrderCardTheme` (`features/today/new_order_card_pharaonic.dart`).
`test/golden/default_theme_golden_test.dart` keeps the default look pixel for
pixel; `YB_PHARAONIC_DIR=… flutter test test/golden/pharaonic_screens_test.dart`
draws the Pharaonic screens.

Roadmap 289: a store's boutiques (other shops selling in the owner's app,
`lib/features/boutiques/`, strings in `tool/strings_p289.py`). The shop tab
links to them for a store whose products are kept in Yallapp (not a
restaurant, not a WordPress shop), as the dashboard's Products › Boutiques;
the Owner API doesn't say whether the plan has marketplaces, so adding one
without them shows the server's answer with a link to the plan. The list
(logo, name, area, open, paused or hidden), adding and editing one with the
dashboard's checks made on the phone first (`boutiqueFormErrors`,
`priceCents` as the server reads an amount), and a boutique's page with its
monthly statement (the last twelve months; the totals and each order's part
as the server sends them). Logos, covers, staff and deleting stay on the
dashboard: the Owner API has none of them. The demo has Maarad, a clothes
store with seven boutiques.

Roadmap 301: the side of Yallapp's own team (`lib/features/staff/`, strings in
`tool/strings_p301.py`). Someone on the team signs in on the same screen; the
server answers with a session of its own for it (`SignInResult.team`), kept
apart from an owner's (`teamTokenStoreProvider`), and `HttpStaffApi`
(`lib/core/api/staff_api.dart`, the contract's `/staff/…` paths) sends only
that one. The session's state is `TeamSide`; its screens are under
`/yallapp/…` (`TeamPaths`), which the router opens to nobody else. Someone who
has an app too gets both sessions and changes between them in More
(`switchSide`; the last side is remembered), and a push opens the side it is
about (`type: staff`). Home has today's figures, what waits and the news;
then clients, payments, builds, publishing, alerts, calls and reviews, with
the actions the person's role has (the server checks each again). Email: the
mailboxes together or one, folders, unread and mine, the search, archive and
delete with a swipe and Undo; a conversation with who takes it and who is
writing; answers, answers to all (never naming the hidden copies), forwards,
drafts kept as they're typed, ready answers, photos up to 4 MB together. An
email's own design opens in a web view with JavaScript off and remote pictures
blocked until asked for (`mailPageProvider`). Mailboxes connects one (the
password goes to the server and never comes back), chooses who uses it, and
keeps the person's own. The demo signs in as `team@example.com`;
`YB_SHOTS_DIR=… flutter test test/widget/phase301_shots_test.dart` draws the
screens. Before the release with it: read the stores' data forms again (the
team's emails are read in the app) and change What's new.

Roadmap 315: every app type in full (strings in `tool/strings_p315.py` and
`strings_p315b.py`). `lib/features/content/` draws whatever the server
describes (`GET /apps/{id}/content…`): the lists, an entry with its photos and
page on the web, its form and its buttons, so a new kind of entry needs no new
version; `content_icons.dart` holds the icons it may name
(`python3 tool/content_icons.py`). The orders' own screens end with
`MoreDetails`, the rest of the order from the same engine.
`lib/features/contract/` reads and signs the contract with Yallapp; past its
week the router opens nothing else. `lib/core/widgets/adaptive.dart`: a side
bar from 720 and two panes from 840 wide.

Roadmap 326: every setting and every page is the app's own screens, none of
the website's in a web view (strings in `tool/strings_p326.py`). The same
engine draws the rest of an owner's settings (More › All settings), the whole
admin for the team (`/yallapp/admin`, `GET /staff/content…`) and a client's
app opened by the team (`/yallapp/as/:app`); a `ContentSource` is where a
screen reads and writes, `ContentScope` says on whose app. `content_blocks.dart`
draws a section: figures, a chart, a table, notes, text, its own buttons;
`FileDesk` takes the phone's files and opens what the server gives. What still
opens the phone's browser: a company's own sign-in (Google, Salla, Zid), its
store pages, and a build's file. The design of an email and a preview of the
app are drawings, so they stay in a view of their own.
`test/widget/phase326_every_page_test.dart` draws every page the site's tests
wrote (`YB_DUMP_DIR` there, `YB_PAGES_DIR` and `YB_SHOTS_DIR` here).

The Pharaonic look: what stands still (the ground, the ornaments) is drawn once
and kept as a picture (`lib/core/theme/once.dart`); nothing behind a scrolling
page is painted again.

### Watches

`POST /me/watch-token` gives the phone a token for its watch (the API's
`/watch…` paths only); `HomeWidget.configure` hands it over with the widget's.

- **Wear OS**: `wear/`, a Gradle project of its own with the phone's
  application ID and signature. `WatchLink.kt` on the phone keeps the account
  in a data item; `Session.kt` on the watch reads it. Screens in `Screens.kt`,
  the tile and the watch face's number in `Glances.kt`. After a build of the
  phone app: `android/gradlew -p wear :app:testDebugUnitTest :app:assembleRelease`
  (`YB_WATCH_SHOTS=dir` keeps pictures of the screens). Its build number is the
  phone's + 500000000.
- **Apple Watch**: the targets `WatchApp` and `WatchWidget` in `ios/`, inside
  the iPhone app. `Runner/WatchBridge.swift` sends the account;
  `Shared/WidgetShared.swift` is in both. With it, `flutter build ios
  --simulator` needs a simulator's ID: build with Xcode instead, as the Mobile
  workflow does. `WatchDemo.swift` (debug builds) draws a made-up shop:
  `-YBDemo today|order -YBLang en|ar|tr`.

Each screen and quick action is shown only when the app has it
(`AppSummary.features`): the second tab is the app's main tool (Events,
Appointments, Orders, Donations or its catalog), Inbox and Stats appear when
the app has inquiries and Analytics.

## Checks

```sh
python3 tool/build_arb.py && flutter gen-l10n   # strings complete and generated
dart format --output=none --set-exit-if-changed lib test tool
flutter analyze
flutter test
```

CI runs the same in the Mobile workflow's "Yallapp Business" job when
`business/` changes. Widget tests run every screen group on the fake API, in
English and in Arabic (right to left) for the main screens; unit tests cover
the API client (token refresh, errors, pages, the media gate).

## Releases (Google Play and the App Store)

308 A build already on internal testing and TestFlight is sent for review by
the same workflow with **send_build** (lanes `business_play_send` and
`business_appstore` with `submit:true`): nothing is built. Google Play needs
the service account's right to release to production.

Roadmap 65. Actions › **Yallapp Business release** › Run workflow
(`.github/workflows/business-release.yml`): which stores, the Google Play
track (internal, alpha or beta; production is promoted in Play Console) and
the version (empty: `pubspec.yaml`'s). The build number is the run's, so it
only goes up. It never publishes and never submits for review. With
**testflight_only** the iPhone build goes to TestFlight and nothing changes
in the App Store; the same happens by itself while a version is with App
Review (303, `app_store_listing_kept` in `build/fastlane/Fastfile`): the log
says every version's state first. The owner's
steps, and every secret and variable with where it comes from, are in
`docs/LAUNCH-CHECKLIST.md` › 7l; the run's summary lists them as set or
missing.

- **Android** (Linux): the App Bundle signed with the upload key
  (`YB_ANDROID_UPLOAD_KEYSTORE` in base64, `YB_ANDROID_KEYSTORE_PASSWORD`,
  `YB_ANDROID_KEY_ALIAS`, `YB_ANDROID_KEY_PASSWORD`, through
  `android/key.properties` written on the runner and removed; on the first
  run, with `YB_SECRETS_TOKEN` and no key yet, the key is made there and saved
  as those secrets), attached to
  the run and put on the **Yallapp Business test build** pre-release as
  `yallapp-business.aab`, then uploaded by fastlane supply (lane
  `business_play`). Google Play sign-in uses no key file: GitHub's OIDC token
  through Workload Identity Federation (variables
  `YB_GCP_WORKLOAD_IDENTITY_PROVIDER` and `YB_PLAY_SERVICE_ACCOUNT`), checked
  on its own with the workflow's **play_check** (lane `business_play_check`). Google Play takes a
  new app's first App Bundle only by hand in Play Console.
- **iOS** (macOS): the App Store Connect key (`YB_ASC_KEY_ID`,
  `YB_ASC_ISSUER_ID`, `YB_ASC_PRIVATE_KEY`) registers the App ID with push,
  gets the certificate (`YB_IOS_DISTRIBUTION_P12` and
  `YB_IOS_DISTRIBUTION_PASSWORD`, or one made for the run and kept once the
  build is uploaded, since App Review checks the signature again when the
  build is submitted) and the App Store profile, signs the IPA,
  uploads it to TestFlight and waits for processing, then sends the listing,
  screenshots, age rating and App Review's details and chooses the build for
  the version (lanes `business_ipa`, `business_testflight`,
  `business_appstore`, `business_revoke` in `build/fastlane/Fastfile`). The
  app record must exist in App Store Connect first; the run says so.
- **Listings**: `store/android/<locale>/` (en-US, ar, tr-TR) and
  `store/ios/<locale>/` (en-US, ar-SA, tr) in fastlane's file names, plus
  `store/ios/review_notes.txt` and `store/ios/age_rating.json`. What's new
  is `changelogs/default.txt` and `release_notes.txt`: change them before a
  release. `python3 build/scripts/business_store.py check` (and
  `build/tests`) checks every file in every language and the stores' limits.
  The Play icon and feature graphic are `brand/stores`'s.
- **Screenshots**: drawn from the demo's sample apps by
  `test/store/store_screenshots_test.dart` with the app's fonts and icons:
  Today, Orders, the door scanner, Send notification, Stats, Chat,
  Appointments, Menu, Kitchen mode and Media (ten, the App Store's most), in
  English, Arabic and Turkish. (74) Each screen is framed in a phone or tablet under a
  short headline (`test/store/poster.dart`, the captions in the three
  languages), alternating Midnight and Ivory. Sizes: Google Play phones
  (1080 × 1920) and tablets (1600 × 2560, used for 7" and 10"), the 6.9"
  iPhone (1290 × 2796), the 6.5" iPhone (1284 × 2778), the 6.1"–6.3" iPhone
  (1206 × 2622), App Store Connect's 2007 × 2853 size and the 13" iPad
  (2064 × 2752; the app keeps iPad for Kitchen mode on a tablet). The App
  Store's wide artwork (5244 × 2950, 3840 × 2560, 1920 × 1280 and
  3840 × 1646) shows the name and a line beside three screens in iPhones. `flutter
  test` lays them out and checks every caption fits; to write the files:

  ```sh
  YB_SCREENSHOTS_DIR=/tmp/shots flutter test test/store
  ```

## Store listing ids

- Google Play: `tr.com.yallapp.business`, under Yallapp's developer account.
- App Store: bundle id `tr.com.yallapp.business`, under Yallapp's team; App
  Store Connect app id `6827042925`.
- Release signing for Android reads `android/key.properties` (never
  committed; the release workflow writes it from the secrets); without it
  release builds use the debug key and can't be uploaded.
