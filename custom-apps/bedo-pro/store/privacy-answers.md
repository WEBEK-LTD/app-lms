# Privacy answers (drafts)

Drafts for the two stores' privacy forms, from what the app does today
(`lib/core/data/live_repository.dart`). The owner checks them against the
academy's website and privacy policy before submitting: data the website
collects outside the app (payments, analytics on the site) is the site's,
but say so in the privacy policy.

What the app sends to australiandentalacademy.com (the academy's own
WordPress site, through the Yallapp plugin, over HTTPS):

| Data | Why | When |
| --- | --- | --- |
| Name, email | The student's account | Sign in, create account, edit profile |
| Password | Sign in (never stored on the phone) | Sign in, change password |
| Account id, sign-in tokens | Keep the student signed in (tokens in the phone's secure storage) | Every request |
| Lesson progress, free course enrolment | Show and keep the student's progress | Mark a lesson done, join a free course |
| An install id made by the app (random, not a hardware id) and the platform | The signed-in devices list, signing out other devices | Sign in, create account |

Nothing is collected for advertising or tracking. No analytics or crash
reporting SDKs. No location, contacts, photos, camera, microphone or files.

## Google Play: Data safety

- Does your app collect or share any of the required user data types? **Yes**
- Is all of the user data collected by your app encrypted in transit? **Yes**
- Do you provide a way for users to request that their data is deleted? **Yes** (in the app, and https://australiandentalacademy.com/account/delete/)

| Data type | Collected | Shared | Optional | Purposes |
| --- | --- | --- | --- | --- |
| Personal info: Name | Yes | No | No (account) | App functionality, Account management |
| Personal info: Email address | Yes | No | No (account) | App functionality, Account management |
| Personal info: User IDs | Yes | No | No | App functionality, Account management |
| App activity: Other user-generated content? | No | | | |
| App activity: App interactions (lesson progress) | Yes | No | No | App functionality |
| Device or other IDs (the app's own install id) | Yes | No | No | App functionality, Account management |

Processed ephemerally: no. Collected data is not shared with third parties.

Other Play Console declarations:
- Ads: **No ads**.
- App access: **Some functionality is restricted**: give the demo account (email and password) in "App access" (never in this repository).
- Content rating (IARC questionnaire): category **Reference, News, or Educational**; no violence, sexuality, language, controlled substances, gambling; no user interaction or sharing between users; no location sharing; no purchases of digital goods. Expected rating: Everyone / PEGI 3.
- Target audience: **18 and over** (qualified dentists). Not designed for children.
- News app: No. Government app: No. Financial features: None. Health apps: **No** (education for dentists, not a health or medical service).
- Account deletion URL: https://australiandentalacademy.com/account/delete/

## App Store: App Privacy

- Do you or your third-party partners collect data from this app? **Yes**
- Tracking: **No** (no data is used to track, no tracking domains; `ios/Runner/PrivacyInfo.xcprivacy`).

| Category | Type | Linked to the user | Used for tracking | Purpose |
| --- | --- | --- | --- | --- |
| Contact Info | Name | Yes | No | App Functionality |
| Contact Info | Email Address | Yes | No | App Functionality |
| Identifiers | User ID | Yes | No | App Functionality |
| Identifiers | Device ID (the app's own install id) | Yes | No | App Functionality |
| Usage Data | Product Interaction (lesson progress) | Yes | No | App Functionality |

These match `ios/Runner/PrivacyInfo.xcprivacy`; change both together.

## Age rating

- App Store: `ios/age_rating.json`. Medical or treatment information:
  **infrequent/mild** (dental clinical teaching content), everything else none,
  no unrestricted web access (the in-app pages stay on the academy's sites;
  other links open in the browser), no user-generated content, no chat.
  Expected rating: 4+ (Apple may show 9+ for the medical answer).
- Google Play: see Content rating above.
