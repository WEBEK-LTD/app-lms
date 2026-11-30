# Yallapp Community: store setup

What the owner sets up once so that the **Yallapp Community release** workflow
(`.github/workflows/community-release.yml`) can put the app on TestFlight and on
Google Play's internal testing track. The workflow never submits anything for
review unless it is run with **submit** on.

- App: Yallapp Community, bundle id and package `tr.com.yallapp.community`.
- Store text: `community/store/` (English, Arabic, Turkish), from
  `docs/community/store-listing.md`, `privacy-answers.md` and `review-notes.md`.
- Store art: `brand/stores/community/` (icons, feature graphic); the
  screenshots are drawn from the app itself by
  `community/test/shots/store_shots_test.dart` in every run.
- No JSON key is ever made or uploaded: Google Play signs in through Workload
  Identity Federation, push goes through Yallapp's keyless sender, and the
  Firebase values below are public app settings, not secrets.

Each step below is written as a click path: `Menu › Item › Button`.

---

## 1. Apple: the bundle id

1. developer.apple.com › Account › Certificates, IDs & Profiles › Identifiers › **+**.
2. App IDs › App › Continue.
3. Description `Yallapp Community`, Bundle ID **Explicit** `tr.com.yallapp.community`.
4. Capabilities, tick:
   - **Sign In with Apple** (Enable as a primary App ID).
   - **Push Notifications**.
   - Associated Domains: not used; leave it off.
5. Continue › Register.

The project already carries the matching entitlements
(`community/ios/Runner/Runner.entitlements`: `aps-environment` and
`com.apple.developer.applesignin`).

## 2. App Store Connect: the app record

1. appstoreconnect.apple.com › Apps › **+** › New App.
2. Platforms **iOS**, Name `Yallapp Community`, Primary language **English (U.S.)**,
   Bundle ID `tr.com.yallapp.community`, SKU `yallapp-community`, User access **Full Access** › Create.
3. App Information:
   - Category: Primary **Education**, Secondary **Social Networking** (the workflow sends these too).
   - Content Rights: members post their own content; answer that the app contains
     third-party content and that Yallapp has the rights to show it (the terms grant them).
   - Age Rating › Edit: the workflow sends `community/store/ios/age_rating.json`
     (messaging and chat, user-generated content, social media: yes; everything else none).
     Check the result reads **12+** or the rating Apple offers, then Save.
4. Pricing and Availability › Price **Free (0.00)**, all countries › Save.
5. App Privacy:
   - Privacy Policy URL `https://community.yallapp.com.tr/privacy`.
   - Data Types › Get Started: answer as in `docs/community/privacy-answers.md`
     (contact info, user content, identifiers; linked to the member; no tracking) › Publish.
6. The version page (iOS App › 1.0 Prepare for Submission) is filled by the workflow:
   name, subtitle, promotional text, description, keywords, support URL
   `https://community.yallapp.com.tr/contact`, marketing URL
   `https://community.yallapp.com.tr`, screenshots (6.9", 6.5" and iPad 13"),
   App Review's notes and the build.

The App Store Connect key, the distribution certificate and the team are the
ones Yallapp Business and Courier already use (`YB_ASC_KEY_ID`,
`YB_ASC_ISSUER_ID`, `YB_ASC_PRIVATE_KEY`, `YB_IOS_DISTRIBUTION_P12`): nothing new
for Apple.

## 3. Google Play Console: the app

1. play.google.com/console › All apps › **Create app**.
2. App name `Yallapp Community`, Default language **English (United States) – en-US**,
   **App**, **Free**, tick both declarations › Create app.
3. Users and permissions › the Play service account already used by Courier
   (`YB_PLAY_SERVICE_ACCOUNT`) › App permissions › Add app › **Yallapp Community** ›
   tick **Release apps to testing tracks**, **Manage testing tracks and edit tester lists**
   and **Manage store presence** (and **Release to production** only if the
   workflow should ever run with submit) › Apply › Save changes.
4. **The first App Bundle goes by hand** (Google needs one before the API can upload):
   - Run the workflow with stores `android` (see step 7). The run's summary links the
     **yallapp-community.aab** on the "Yallapp Community test build" pre-release.
   - Test and release › Testing › Internal testing › **Create new release**.
   - App integrity: accept **Play App Signing** (Google holds the app signing key;
     the workflow's key is only the upload key).
   - Upload `yallapp-community.aab` › Next › Save and publish.
5. App content (Policy › App content), each › Start:
   - **Privacy policy**: `https://community.yallapp.com.tr/privacy`.
   - **Ads**: No, my app does not contain ads.
   - **App access**: All or some functionality is restricted › Add instructions:
     the demo account's email and password (the same as `YCM_APP_REVIEW_DEMO_USER`
     and `_PASSWORD`, see step 6).
   - **Content rating**: category **Social or communication**; answers: users can
     interact and share content: yes; no violence, no gambling, no purchases.
   - **Target audience**: 13-15, 16-17 and 18 and over (not under 13);
     the app is not designed for children.
   - **Data safety**: as in `docs/community/privacy-answers.md`: collects name, email,
     user content (posts, messages, photos) and app activity; encrypted in transit;
     the member can ask for deletion (account deletion inside the app and at
     `https://community.yallapp.com.tr/delete-account`); not shared with third parties.
   - **Government apps**: No. **Financial features**: none. **Health**: none.
6. Store presence › Main store listing: filled by the workflow (title, short and
   full description, icon, feature graphic, phone screenshots) in en-US, ar and tr-TR.

## 4. The Android upload key (one new secret, no JSON key)

As for Courier, the first run makes the upload key itself and saves it as the
four `YCM_ANDROID_*` secrets. It needs a token that can save repository secrets:

- Either reuse **`YB_SECRETS_TOKEN`** (already in the repository for Yallapp Business):
  nothing to add.
- Or add **`YCM_SECRETS_TOKEN`**: github.com › Settings › Developer settings ›
  Personal access tokens › Fine-grained tokens › Generate new token ›
  Repository access **Only select repositories** › `app-lms` ›
  Permissions › Repository › **Secrets: Read and write** › Generate.
  Then the repository › Settings › Secrets and variables › Actions ›
  New repository secret › Name `YCM_SECRETS_TOKEN` › paste › Add secret.

After the first run, the repository has `YCM_ANDROID_UPLOAD_KEYSTORE`,
`YCM_ANDROID_KEYSTORE_PASSWORD`, `YCM_ANDROID_KEY_ALIAS` and
`YCM_ANDROID_KEY_PASSWORD`. Keep them: Play only accepts App Bundles signed
with this upload key (a lost key is reset in Play Console › Test and release ›
App integrity › Request upload key reset).

## 5. Sign-in with Google and Apple (website and app)

### Google

1. console.cloud.google.com › the project that holds Yallapp's OAuth clients ›
   APIs & Services › OAuth consent screen: app name `Yallapp Community`, support email,
   authorised domain `yallapp.com.tr` › Save.
2. APIs & Services › Credentials › **Create credentials › OAuth client ID**, three times:
   - **Web application**, name `Yallapp Community web`, Authorised JavaScript origins
     `https://community.yallapp.com.tr` › Create. This is the **web client id**.
   - **iOS**, name `Yallapp Community iOS`, Bundle ID `tr.com.yallapp.community` › Create.
     This is the **iOS client id** (`…apps.googleusercontent.com`).
   - **Android**, name `Yallapp Community Android`, Package name `tr.com.yallapp.community`,
     SHA-1 certificate fingerprint: from Play Console › Test and release › App integrity ›
     App signing › **App signing key certificate › SHA-1** (Google's key, not the upload key;
     add the upload key's SHA-1 too in a second Android client if test builds should sign in) › Create.
3. GitHub repository › Settings › Secrets and variables › Actions › **Variables** › New repository variable:
   - `YCM_GOOGLE_CLIENT_ID` = the **web client id** (the app sends it as the server
     client id, so the server can check the token).
   - `YCM_GOOGLE_IOS_CLIENT_ID` = the **iOS client id**. The workflow writes it into
     Info.plist as `GIDClientID` and adds its reversed form
     (`com.googleusercontent.apps.…`) as a URL scheme, at build time. Nothing is
     hard-coded in the project; without the variable the app shows no Google button.
4. Netlify › the platform site › Site configuration › Environment variables › Add a variable:
   - `COMMUNITY_GOOGLE_WEB_CLIENT_ID` = the web client id.
   - `COMMUNITY_GOOGLE_CLIENT_IDS` = the iOS, Android and web client ids, comma-separated.

### Apple

1. developer.apple.com › Identifiers › **+** › **Services IDs** › Continue:
   description `Yallapp Community web`, identifier `tr.com.yallapp.community.web` › Register.
2. Open it › tick **Sign In with Apple** › Configure: Primary App ID
   `tr.com.yallapp.community`, Domains `community.yallapp.com.tr`, Return URL
   `https://community.yallapp.com.tr/sign-in` › Save › Continue › Save.
3. Netlify › Environment variables:
   - `COMMUNITY_APPLE_WEB_SERVICE_ID` = `tr.com.yallapp.community.web`.
   - `COMMUNITY_APPLE_AUDIENCES` = `tr.com.yallapp.community,tr.com.yallapp.community.web`.

The app itself needs nothing more for Apple: the capability from step 1 and
the entitlement in the project are enough.

## 6. App Review's demo account

Made at submission time as `docs/community/review-notes.md` describes (no
credentials are kept in the repository). Then, in the repository › Settings ›
Secrets and variables › Actions › **Secrets**:

- `YCM_APP_REVIEW_DEMO_USER`: the demo account's email.
- `YCM_APP_REVIEW_DEMO_PASSWORD`: its password.

App Review's contact (first name, last name, phone, email) falls back to
Yallapp Business's `YB_APP_REVIEW_*` variables; set `YCM_APP_REVIEW_FIRST_NAME`,
`_LAST_NAME`, `_PHONE` and `_EMAIL` only to use someone else.

## 7. Notifications (Firebase, no JSON key)

1. console.firebase.google.com › **Add project** (or use an existing one) ›
   name `Yallapp Community` › Analytics off › Create.
2. Project settings › General › Your apps:
   - **Add app › Android**, package `tr.com.yallapp.community` › Register app ›
     skip the google-services.json download (it is not used) › Continue to console.
   - **Add app › Apple**, bundle id `tr.com.yallapp.community` › Register app ›
     skip the GoogleService-Info.plist download › Continue to console.
3. Project settings › Cloud Messaging › Apple app configuration › APNs Authentication Key ›
   Upload: a key from developer.apple.com › Keys › **+** › Apple Push Notifications service
   (APNs), with its Key ID and the Team ID.
4. Google Cloud console › the same project › IAM & Admin › IAM › **Grant access**:
   principal = the push service account (Netlify's `GOOGLE_PUSH_SERVICE_ACCOUNT`),
   role **Firebase Cloud Messaging API Admin** › Save. This lets Yallapp's keyless
   sender push to this project.
5. Netlify › Environment variables: `COMMUNITY_FIREBASE_PROJECT_ID` = the project ID.
6. GitHub repository › Settings › Secrets and variables › Actions › **Variables**,
   from Project settings › General (these are the app's public settings):

   | Variable | Where it is in Firebase |
   |---|---|
   | `YCM_FIREBASE_PROJECT_ID` | Project ID |
   | `YCM_FIREBASE_SENDER_ID` | Project number (Cloud Messaging › Sender ID) |
   | `YCM_FIREBASE_API_KEY_ANDROID` | Web API key, or the Android app's API key |
   | `YCM_FIREBASE_APP_ID_ANDROID` | Your apps › Android › App ID (`1:…:android:…`) |
   | `YCM_FIREBASE_API_KEY_IOS` | the Apple app's API key (or the Web API key) |
   | `YCM_FIREBASE_APP_ID_IOS` | Your apps › Apple › App ID (`1:…:ios:…`) |

Any of these left empty: the app is built without notifications, and
everything else works. The run's summary lists what was left out.

Optional: `YCM_API_BASE_URL` (variable) when the app should talk to another
server than its default.

## 8. Running the release

GitHub repository › Actions › **Yallapp Community release** › Run workflow:

- **stores**: `both`, `android` or `ios`.
- **track**: `internal` (default).
- **version**: empty takes `community/pubspec.yaml`'s version.
- **submit**: off (default). Off, the build lands on TestFlight and Play's internal
  track with the full listing, and submitting stays a click in each console. On, the
  App Store version is sent to App Review and Play's release goes to **production**:
  only once the owner has checked both consoles.
- **play_check**: only checks the Google Play sign-in.

The run's summary lists every secret or variable it found missing. The
**yallapp-community-store-assets** artifact is the zip of the icons, feature
graphic and every store screenshot.

## Summary: what the owner adds

| Kind | Name | Needed for |
|---|---|---|
| Secret (or reuse `YB_SECRETS_TOKEN`) | `YCM_SECRETS_TOKEN` | the first run to make the Android upload key |
| Secret | `YCM_APP_REVIEW_DEMO_USER`, `YCM_APP_REVIEW_DEMO_PASSWORD` | App Review's demo account |
| Variable | `YCM_GOOGLE_CLIENT_ID`, `YCM_GOOGLE_IOS_CLIENT_ID` | Google sign-in in the app |
| Variable | `YCM_FIREBASE_PROJECT_ID`, `_SENDER_ID`, `_API_KEY_ANDROID`, `_APP_ID_ANDROID`, `_API_KEY_IOS`, `_APP_ID_IOS` | notifications |
| Netlify | `COMMUNITY_GOOGLE_WEB_CLIENT_ID`, `COMMUNITY_GOOGLE_CLIENT_IDS`, `COMMUNITY_APPLE_WEB_SERVICE_ID`, `COMMUNITY_APPLE_AUDIENCES`, `COMMUNITY_FIREBASE_PROJECT_ID` | sign-in and push on the server |

Already in the repository and reused: `YB_ASC_KEY_ID`, `YB_ASC_ISSUER_ID`,
`YB_ASC_PRIVATE_KEY`, `YB_IOS_DISTRIBUTION_P12` (and its password),
`YB_GCP_WORKLOAD_IDENTITY_PROVIDER`, `YB_PLAY_SERVICE_ACCOUNT`.
