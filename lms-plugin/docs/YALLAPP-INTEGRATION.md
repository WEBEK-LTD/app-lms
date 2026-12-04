# Yalla LMS ⇄ Yallapp — integration contract v1

> **ملخص بالعربي:** Yalla LMS هيوفر "Integration API" ثابت وبإصدار (PHP + REST) بيرجّع البيانات **بنفس أشكال
> `docs/api/openapi.yaml` بتاعة Yallapp**. يعني الـ adapter في بلاجين Yallapp هيبقى مجرد تمرير (pass-through) من غير
> أي تحويل. بالإضافة لكده: إعدادات حماية المحتوى (العلامة المائية ومنع الإسكرين شوت في التطبيق)، وطرق تسجيل الدخول الأربعة
> مع أكواد واتساب عن طريق Waabek، وكل أنواع الأسئلة الـ16، وأحداث الإشعارات. آخر الملف فيه الإعدادات المطلوبة في بلاجين Yallapp.

Status: draft for review · Owner: Webek LTD · Applies to Yalla LMS ≥ 1.0 and Yallapp plugin ≥ the release that ships `Lms\YallaLms_Adapter`.

---

## Shipped: the Yalla LMS adapter (drop 5)

The Yallapp plugin reads Yalla LMS through `includes/integrations/class-yallapp-adapter.php`:
`YallaLMS\Integrations\Yallapp_Adapter extends \Yallapp\Lms\Base_Adapter implements Store_Enrolment`.
`Yallapp_Bridge` offers it on the `yallapp_lms_adapter` filter once `\Yallapp\Lms\Base_Adapter` exists
(provisional name; the bridge's `ADAPTER_FILTER` constant changes in one place).

| Contract | Yalla LMS |
|---|---|
| courses, course, curriculum, categories | `yl_course`, its curriculum table and `yl_course_category`. Locked items carry `locked_reason` and `available_at` (drip) |
| lesson, can_view_lesson, complete_lesson, progress | Lessons, `Learning::can_open` (enrolment, preview, drip), `Enrolments::complete_item` |
| enroll_free, grant_course, revoke_course, my_courses | `Enrolments` (`access_ends_at` from the course's access days) |
| quiz, start_attempt, submit_attempt, attempts | The exam engine. Choice, true/false and short or long text questions are native; any other type, a password, full screen or proctoring opens the exam's own page (`render_mode: webview`) |
| certificates, reviews, Q&A, wishlist, reset_progress | Native |
| listen() | `yalla_lms_enrolled` → on_enrolled; a team reply (`yalla_lms_qa_posted`) → on_answered |

**Protected media in the app.** Uploaded videos and exercise files live in the Vault and have no public address.
The adapter gives the app `?yalla-media=` links signed for the student (`app-` variant): they work without a website
cookie, for 4 hours (`expires_at`), answer range requests, and Media_Server still checks the student's enrolment and
stamps PDFs and images with their details. Website links stay bound to the signed-in browser.
For uploaded videos the adapter also gives `attachment_id`, so the Yallapp lesson renderer signs them with its own
per-student, expiring link (`content/class-media.php`), exactly as for other LMSs.

**Without the Yallapp plugin** nothing is hooked and the adapter class is never loaded.

**Contract tests.** `tests/contract/` checks every shape the app gets against the required fields and JSON types
of `docs/api/openapi.yaml` (`tests/contract/schemas.php`, generated from it), on a real site, with fixtures it
creates and removes itself:

    YALLA_LMS_WP_LOAD=/path/to/wp-load.php vendor/bin/phpunit -c phpunit-contract.xml.dist

Without `YALLA_LMS_WP_LOAD` (CI without a site) the suite is skipped; `vendor/bin/phpunit` runs the unit suite.

---

## 0. Activation — Yalla LMS runs only with a Yallapp code

> **بالعربي:** البلاجين مش هيشتغل غير بكود تفعيل بيطلع من داشبورد Yallapp. الكود بيتربط بموقع واحد، والبلاجين بيتأكد منه كل 12 ساعة،
> ولو السيرفر مش بيرد بيستنى 72 ساعة قبل ما يقفل. ده نفس نظام اللايسنس اللي Yallapp شغال بيه دلوقتي، فمش محتاجين نظام جديد.

Reuses the Yallapp platform licence system (`docs/api/platform.yaml`, `/licenses/*`, base `https://yallapp.com.tr/api/v1`).

**Code.** `YLMS-XXXX-XXXX-XXXX`, shown in the Yallapp dashboard under *Your app › Yalla LMS* with a Copy button.
**Both ways, depending on the plan** (decided by the owner, 2026-11-30):
- **Included in the plan:** plans that include Yalla LMS carry feature `yalla_lms`; the code works at no extra cost.
- **Paid add-on:** on plans that don't include it, the owner buys Yalla LMS separately (its own price) and the code
  becomes active for that app.

Either way the plugin sees the same thing: `POST /licenses/{activate,check}` with `product: "yalla_lms"` answers
`LicenseStatus` with `status: active` when the app has Yalla LMS through its plan **or** through the add-on, plus
`source: "plan" | "addon"` (shown in Yalla Admin as "Included in plan" / "Add-on"). If neither applies, answer
`403 license_not_for_site` (the plugin tells the admin to add Yalla LMS from the Yallapp dashboard).
Downgrading to a plan without it and without an add-on → `expired` (read-only rules below).

**Calls Yalla LMS makes** (same shapes as the Yallapp plugin's `License_Client`):

| When | Call | Body |
|---|---|---|
| Admin pastes code | `POST /licenses/activate` | `SiteInfo` + `product: "yalla_lms"`, `product_version` |
| Every 12 h (cron) and on `POST /license/refresh` | `POST /licenses/check` | `SiteInfo` + product fields |
| Admin moves the site | `POST /licenses/deactivate` | `SiteInfo` |
| WordPress update check | `GET /plugin/yalla-lms/info` | signed with the licence key |

**"Connect with my Yallapp account"** (one click): Yalla LMS opens
`https://yallapp.com.tr/connect/yalla-lms?site=<url>&return=<admin url>&state=<nonce>`; the owner approves the site;
Yallapp redirects back with a one-time `grant`, which Yalla LMS exchanges for the code with `POST /licenses/claim`.
New endpoint for Yallapp to add. If the Yallapp plugin is already active and licensed on the site, Yalla LMS can call
`yallapp()->license()->claim_product( 'yalla_lms' )` instead and skip the browser step.
**Off in 1.3.0:** the connect page and `POST /licenses/claim` don't exist yet, so `apply_filters( 'yalla_lms_show_connect', false )`
hides the button on the activation screen and in Settings › License (which says "One-click connect arrives with a Yallapp
update. For now, paste your activation code above."). The code path is kept: once Yallapp ships both, a site (or the next
release) returns `true` from that filter and the button appears; the return with `yallapp_grant` is always handled.

**Included in Your Plan** (Settings › License), read-only.
- **Today** `/licenses/check` answers `status` and `source: plan | addon` for `yalla_lms`, and **no `features` list**. Yalla LMS
  then shows one line from `source`, "Included in your Yallapp plan" or "Bought as an add-on", with no feature list and no
  "not included" tags, and **everything is available while the licence is active** (`License_Client::feature_in()` treats a
  missing or empty list as "all included"; nothing in Yalla LMS 1.3.0 turns a feature off on its own).
- **When Yallapp sends `features`** (an array of the names below), the tab lists each row as Included or Not included, and
  `License_Client::has_feature()` follows the list.

Feature names Yalla LMS reads — **proposed, pending owner approval** (any one name of a row turns that row on):

| Name | What it covers |
|---|---|
| `yalla_lms` | Yalla LMS (the theme is its own product, `yalla_theme`, see §0) |
| `updates` (or `auto_updates`) | Automatic plugin updates |
| `whatsapp` (or `waabek`, `whatsapp_otp`) | WhatsApp codes through Waabek |
| `protected_video` (or `signed_media`) | Protected video links |
| `app` (or `mobile_app`, `push`) | Mobile app connection |

**States and what still works**

| Status | Admin (Yalla Admin) | Students on the site | App (Yallapp) |
|---|---|---|---|
| Never activated | Activation screen only | Theme shows a "Coming soon" page; no LMS pages | — |
| `active` | Everything | Everything | Everything |
| Check fails (network) | Everything, banner "can't reach Yallapp" | Everything | Everything — 72 h grace |
| `expired` / `suspended` | Read-only + renew banner; no new courses, exams, sales or settings changes | Enrolled students keep learning; new purchases and enrolments closed | Paused (Yallapp's own rule) |
| `invalid` (deleted / moved) | Activation screen | Same as expired | Paused |

Students who already paid are never locked out of content they bought — only the business side stops.

**Server-side dependencies that make the licence matter** (PHP source can be edited, so enforcement lives where
editing the plugin doesn't help): plugin updates, WhatsApp codes relayed through the licence, signed media links for
protected video, the Yallapp app connection and push, and certificate verification pages all
require a valid licence answer from Yallapp.

**Yallapp side — to add:** feature `yalla_lms` on the plans that include it, the Yalla LMS add-on (price) for the others, the code card in the dashboard, `POST /licenses/claim`,
`GET /plugin/yalla-lms/info` + zip delivery, the starter template photo zips (§11), and the `yalla_lms` row in the admin client page next to "Website runs".

### 0.1 Products, prices and the theme (owner's decision, 2026-12-02)

> **بالعربي:** منتجين: Yalla LMS (`yalla_lms`) وقالب Yalla (`yalla_theme`). باقة Business فيها الاتنين. أي حد يقدر يشتري
> من غير باقة: الإضافة 300 دولار سنويًا، القالب 300، الاتنين 400. أصحاب الباقات التانية ليهم خصم من 10% لـ40% حسب الباقة
> على أي اختيار. كود واحد لكل عميل، وYallapp بيقول الكود ده بيفتح أنهي منتجات.

- **Entitlements:** `yalla_lms` (this plugin) and `yalla_theme` (the Yalla theme). The bundle grants both. The Business plan
  includes both; other plans include neither.
- **Prices, yearly:** Yalla LMS 300 USD, Yalla theme 300 USD, both 400 USD. Holders of other Yallapp plans get a discount
  of 10–40% set per plan on Yallapp (40% at most, enforced there), on any of the three. Buying without a plan is allowed,
  at list price. Prices and discounts live on Yallapp only.
- **Codes:** one `YLMS-…` code per customer (derived from the app's licence for plan holders, standalone for buyers
  without a plan). The plugin and the theme treat it as opaque: no deriving or converting.
- **Check:** `POST /licenses/{activate,check}` with `product: "yalla_lms" | "yalla_theme"` answers `status`, `source:
  plan | addon | purchase`, `products: [...]` (what the code owns) and `expires_at`; `403 license_not_for_site` when the
  code doesn't own that product (or is bound to another site).
- **Release:** `POST /licenses/deactivate` with `product` releases the site for standalone codes (204 no-op for plan
  codes). Yalla LMS calls it when it is deactivated, unless the Yalla theme is active (same code); the theme calls it when
  another theme is activated, unless Yalla LMS uses the same code.
- **One code, one website (owner, 2026-12-02).** A code is bound to one site address for both products together; Yallapp
  refuses activation elsewhere (`license_in_use`) and answers checks from any other address with `license_in_use` /
  `license_not_for_site`. Plan-derived codes too. The plugin and the theme never move a code by themselves: a copy of the
  site on another address closes at once (the stored address differs) and stays closed until Yallapp says that address
  holds the code; a real move goes through releasing the old site (or the Yallapp dashboard) and activating on the new one.
  The development override works only on a local address (localhost, 127.0.0.1, *.test, *.local, *.localhost).
- **Theme:** with Yalla LMS active and activated, the theme follows that code (licensed when `products` has
  `yalla_theme`); otherwise its own code in Appearance › Theme licence (`inc/license.php`). Not activated, or a code
  without the theme: visitors see "Coming soon" (503); administrators see the site and a notice. Ended licence: the site
  keeps running, updates and the template gallery pause. Only an explicit answer closes the theme (404,
  `license_not_for_site`, `license_in_use`, or an answer without `yalla_theme`); timeouts, DNS/TLS errors, 5xx and bad or
  empty JSON keep the last good state indefinitely (no grace cut-off), and a code saved during an outage keeps the site
  open (`pending`) until the next check activates it. The plugin also treats empty or malformed answers as an outage.
- **Theme updates:** `GET /theme/yalla/info?license_key&site_url&version` (same shape as the plugin's info, 204 when
  nothing is newer); the download is licence-gated for `yalla_theme`.
- **Offer card:** `GET /plugin/yalla-lms/offer?license_key=` (key optional) → `{ currency, items: [{ product:
  "yalla_lms" | "yalla_theme" | "bundle", owned, included, price{amount, currency, billing}, discount{percent} | null,
  final{amount, currency}, buy_url }] }`. Shown as sent (`License\Offer`, the theme's licence screen): amounts must be
  decimal strings, `buy_url` must be https on Yallapp's own host, anything else is dropped.

## 1. Detection

```php
defined( 'YALLA_LMS_VERSION' )                 // plugin loaded, e.g. "1.0.0"
function_exists( 'yalla_lms' )                 // service container
yalla_lms()->integration()                     // YallaLMS\Integration\Api instance
yalla_lms()->integration()->version()          // contract version, e.g. "1.0"
yalla_lms()->integration()->supports( 'exams.question_types.v2' ) // feature probe
```

Yalla LMS **does not** register itself through `yallapp_lms_adapter`. Yallapp ships the adapter
(`Lms\YallaLms_Adapter`) so it stays under Yallapp's versioning (`ADAPTER_VERSION`, CI e2e job), and
`Detector` finds Yalla LMS with the constant above. If Yallapp prefers, Yalla LMS can also register a
ready adapter through the filter — both paths call the same `Integration\Api`.

## 2. Principle: contract-shaped data

Every read method of `Integration\Api` returns arrays **already shaped like Yallapp's OpenAPI schemas**
(the same shapes `Lms_Adapter` methods return). Yallapp's adapter forwards them unchanged:

```php
final class YallaLms_Adapter extends Base_Adapter {
    const ADAPTER_VERSION = '1.0.0';
    private function api() { return yalla_lms()->integration(); }
    public function id() { return 'yalla-lms'; }
    public function courses( array $args, $user_id ) { return $this->api()->courses( $args, $user_id ); }
    public function curriculum( $course_id, $user_id ) { return $this->api()->curriculum( $course_id, $user_id ); }
    // …one line per Lms_Adapter method
}
```

`WP_Error` codes match Yallapp's helpers: `disabled`, `not_enrolled`, `not_found`, `locked` (content drip,
with `data.unlocks_at`), `limit_reached` (attempts / devices), `requires_purchase`.

## 3. Methods (1:1 with `Lms_Adapter`)

| Lms_Adapter method | Integration\Api method | Notes |
|---|---|---|
| id / version / is_pro | `version()`, `edition()` | `edition()` always `pro` (no paid split) |
| features | `features()` | adds `assignments`, `live_classes`, `bundles`, `subscriptions`, `gradebook`, `content_protection`, `otp_login` |
| listen | `listen( $on_enrolled, $on_answered )` | plus extra events in §7 |
| post_types | `post_types()` | `yalla_course`, `yalla_lesson`, `yalla_quiz`, `yalla_assignment`, `yalla_live` |
| categories / courses / course | same names | `course()` includes `protection` block (§5) |
| curriculum | `curriculum()` | items carry `type`: lesson, quiz, assignment, live; `locked` + `unlocks_at` for drip |
| course_visible / is_enrolled / is_free / enroll_free | same | |
| my_courses / wishlist / set_wishlist | same | |
| lesson / can_view_lesson / complete_lesson | same | `lesson()` returns signed, expiring media URLs and the watermark text for this user |
| progress / can_reset_progress / reset_progress | same | |
| quiz / start_attempt / submit_attempt / attempts | same | full exam engine; see §4 |
| certificates | `certificates()` | course_id, course_title (kept for older apps), kind (`course` or `exam`), title, code, url (the certificate page: design, QR, PDF), issued_at |
| checkout_url / sells_courses / orders | same | checkout opens the website (native gateways: Stripe, Paymob, Fawaterak, Kashier, Payoneer) |
| course_of / student_ids / enrolled_course_ids | same | |
| reviews / my_review / save_review | same | |
| qna_enabled / questions / question / ask / answer | same | |

Additional reads Yallapp can add when ready: `assignments()`, `submit_assignment()`, `live_classes()`,
`announcements()`, `bundles()`, `subscriptions()`, `gradebook()`, `brand()`.

## 4. Exams

Yalla LMS has 16 question types. Mapping to Yallapp's `QuizQuestion.type` and `render_mode`:

| Yalla LMS type | Yallapp type | render_mode |
|---|---|---|
| single choice, dropdown | single_choice | native |
| multiple choice | multiple_choice | native |
| true / false | true_false | native |
| image choice | image_answer | native |
| short text, number | short_answer | native |
| long text, essay | open_ended | native |
| fill in the blanks | fill_in_blank | native |
| ranking | ordering | native |
| matching | matching | native |
| dropdown fill in the blanks, date, file upload, rating scale, info banner | other | webview (`webview_url` signed, single attempt) |

Proposed contract additions (contract v1.1, backwards compatible): types `number`, `date`, `file_upload`,
`rating`, `info`, `dropdown_blanks`, so the app can render them natively later; `render_mode` stays the switch.

Attempt rules the app must respect (sent in `quiz()`):
`time_limit_seconds`, `per_question_seconds`, `attempts_left`, `navigation` (free | forward_only),
`shuffle`, `full_screen_required`, `max_violations`, `negative_marking`, `show_answers` (never | after_submit | after_close).
The app reports violations with `report_violation( attempt_id, kind )` (`app_background`, `screenshot`,
`screen_recording`); the server auto-submits after `max_violations`.

## 5. Content protection

`course()` and `lesson()` include:

```json
"protection": {
  "watermark": { "enabled": true, "text": "Ahmed Mostafa · ahmed.m@example.com · ID 4821",
                 "style": "moving_tiled", "opacity": 0.18, "move_every_seconds": 8, "size": "medium" },
  "block_screenshots": true,
  "block_screen_recording": true,
  "media_urls_expire_at": "2026-11-30T15:02:00Z",
  "allow_downloads": false
}
```

The app draws the watermark over video, PDF and image views, applies `FLAG_SECURE` on Android and
hides content during capture on iOS when the flags are true. PDFs and images served to the app are
already stamped server-side per user.

## 6. Sign-in (four methods + Waabek codes)

The app signs users in **through Yalla LMS**, so the website and the app share one account system:

```php
$api->auth_methods();  // ["email_password","email_code","phone_password","phone_code"], default, country code
$api->auth_request_code( 'phone', '+201012345678', 'login' );  // → { challenge_id, channel: "whatsapp", resend_in: 60 }
$api->auth_verify( $challenge_id, '482913' );                  // → WP_User | WP_Error
$api->auth_password( 'email', 'a@b.com', 'secret' );           // → WP_User | WP_Error
$api->auth_register( $fields, $challenge_id_or_null );         // follows the site's required fields and verification
```

Codes go out through Waabek (`/api/v1/otp`, `/api/v1/otp-verify`) with the site's key; the key never
leaves the server. Yallapp issues its own JWT after `WP_User` is returned (existing `otp\Sign_In` flow),
and `yallapp_user_registered` still fires.

## 7. Events for push notifications

Yalla LMS fires WordPress actions; Yallapp hooks them:

| Action | Args |
|---|---|
| `yalla_lms_enrolled` | course_id, user_id |
| `yalla_lms_qna_answered` | question_id, asker_id, course_id, replier_id |
| `yalla_lms_announcement` | announcement_id, course_id |
| `yalla_lms_exam_graded` | attempt_id, user_id, quiz_id, passed |
| `yalla_lms_assignment_graded` | submission_id, user_id |
| `yalla_lms_live_starting` | live_id, course_id, starts_at (fires N minutes before) |
| `yalla_lms_content_unlocked` | item_id, course_id, user_id |
| `yalla_lms_certificate_issued` | certificate_id, user_id, course_id |

**Push to phones: `yalla_lms_app_push`** (Yalla LMS ≥ 1.2). The Yallapp plugin holds the device tokens, so Yalla LMS
cannot push by itself: it fires this action and **the Yallapp plugin must listen to it** and send the push
(`License_Client::send_push()` / its Push_Service):

```php
do_action( 'yalla_lms_app_push', int[] $user_ids, array $notification, array $data );
// $notification = [ 'title' => string, 'body' => string ]            plain text, in the student's language
// $data         = [ 'type' => 'announcement'|'live_reminder'|'drip'|'enrolled'|'completed'|'exam_result'|'graded'
//                   |'assignment_graded'|'certificate'|'qa_answer'|'order_paid'|'renewal'|'access_ended',
//                   'url' => string, 'course_id' => int, 'item_id' => int, 'site' => string ]
```

When it fires: only while Settings › Mobile App › Allow Yallapp to Connect and "Announcements and notifications"
(Content the App Can Read) are on. Announcements also need "Send Announcements as App Push Notifications";
live-class reminders and content-drip notices need "Push (app)" ticked in their channel lists. Other student
notifications go with the student's on-site notifications.

**Not received yet (1.3.0).** Yallapp's push service doesn't listen to `yalla_lms_app_push` yet. So those three choices
are kept but **off by default** (not ticked), and each says "Needs the Yallapp app update that receives these. Until
then nothing is sent to phones." The action still fires whenever they are on, so pushes start the day the Yallapp
plugin listens; the next release can then turn the defaults back on and drop the note (`app_pending` in schema.json). Also fired: `yalla_lms_live_starting` (live_id,
course_id, starts_at) when reminders go out, and `yalla_lms_content_unlocked` (item_id, course_id, user_id, items).

**What the app may read** (Settings › Mobile App › Content the App Can Read). Each part that is off is left out by
the adapter: catalog (courses/categories empty; course detail 403 unless enrolled), curriculum and lessons (403),
video (null), exams (left out of the curriculum; quiz/attempt 403; attempts empty), assignments and live classes
(left out of the curriculum), progress and certificates (403 / empty), wishlist, reviews and Q&A (features off),
orders (empty), sign-in methods (`sign_in_methods()` 403) and brand (`brand()` 403). "Exams With Question Types the
App Can't Show Yet" = "Hide in the app" leaves such exams (other question types, full screen, violation counting,
password, WhatsApp identity check) out of the curriculum and answers 403; "Open in the browser" keeps `render_mode: webview`.

## 8. REST mirror (for hosted connectors)

Everything above is also available at `/wp-json/yalla-lms/v1/integration/*`, authenticated with a site
key generated in Yalla LMS › Settings › Mobile App, for cases where Yallapp reads the site from its
platform instead of the WordPress plugin.

## 9. Settings the Yallapp plugin should add for Yalla LMS

Shown only when Yalla LMS is detected:

1. **Source**: "Yalla LMS (detected)" with contract version and adapter version.
2. **Sign-in**: "Use Yalla LMS sign-in methods and WhatsApp codes" (on). When on, Yallapp's own OTP adapter is skipped for this site.
3. **Content protection**: "Apply Yalla LMS protection in the app" (on): watermark + block screenshots and recording.
4. **Exams**: "Question types the app can't show": open in web view / hide. "Lock the app during exams" (on).
5. **Brand**: "Use Yalla LMS brand colors, logo and fonts" (on).
6. **Notifications**: one toggle per event in §7.
7. **Purchases**: "Open the website checkout for paid courses" (on).

## 10. Versioning

`Integration\Api::version()` follows major.minor. Minor adds fields or methods; major changes shapes.
Yalla LMS keeps the previous major working for at least two releases and exposes `supports( $feature )`
so Yallapp never has to compare version strings.

## 11. Starter template photos (downloads)

> **بالعربي:** صور القوالب الجاهزة (غير القالب الافتراضي) مش جوه zip البلاجين عشان حجمه يفضل أقل من 8 ميجا. Yallapp
> لازم يستضيف zip لكل قالب على العنوان اللي تحت، والبلاجين بيتأكد من الـ sha256 قبل ما يستخدمه.

The plugin zip (`yalla-lms-1.3.0.zip`) holds only the default template's photos (`includes/demo/photos/`). Every other
starter template's photos are a separate zip that Yalla LMS downloads while it imports that template (from Appearance ›
Yalla Templates, Yalla Admin › Demo content, or `wp yalla demo import --template=<slug>`).

**What Yallapp must host.** Each file of `dist/template-photos/` (built by `bin/build-template-photos.sh`, also run by
`bin/build-zip.sh`) at:

    GET {platform}/plugin/yalla-lms/template-photos/{slug}.zip?license_key=…&site_url=…&version=1.3.0

`{platform}` is the same base as the licence and update calls (`https://yallapp.com.tr/api/v1`, or `YALLA_LMS_PLATFORM_URL`);
`license_key` and `site_url` are sent the way the updater sends them (left out on a site with no code). Answer `200` with the
zip bytes (`application/zip`); a site may also point elsewhere with the filter `yalla_lms_template_photos_url`. The zip is
`yalla-lms-template-photos-{slug}.zip` served under the name `{slug}.zip`; `manifest.json` lists slug, file, sha256 and size.

**Integrity.** The plugin ships its own copy of the hashes (`includes/demo/templates/photos-manifest.php`) and refuses a
download whose size or sha256 differs, so a hosted file can't be swapped. The zips are reproducible (sorted names, fixed
dates): rebuilding from the same photos gives the same hashes. Host the files from the same build as the plugin zip.

| Slug | File | Size (bytes) | sha256 |
|---|---|---|---|
| `business` | yalla-lms-template-photos-business.zip | 2124459 | `ea194769c55fdfcb92c420827c1e99779e21ed11dbb05e294719c8d7f9c8f288` |
| `code` | yalla-lms-template-photos-code.zip | 2634203 | `977cc81c5524a6e15c5b492db48ec21c45568e6bac16644eb2f9ca3542e93f7b` |
| `exams` | yalla-lms-template-photos-exams.zip | 2465270 | `a0d3a76467def7937a31b1dd74660df6c9771b0e06161ffaada6297c627cfc81` |
| `languages` | yalla-lms-template-photos-languages.zip | 2939369 | `fdaf4eebe014f707761dc7606f209f6ee6ad6d3cd8610d060c56ee8c450f1f5a` |
| `photo` | yalla-lms-template-photos-photo.zip | 2528994 | `4efa9eadf5d29f0fbcc5e5180febff95d0c3a0e7bf50b5bec8397cb919a95aa6` |

**On the site.** The zip is unzipped into `wp-content/uploads/yalla-lms/template-photos/<slug>/` (never the plugin folder,
which updates replace), keeping only `.jpg`, `.webp` and `.md` files (photos up to 2 MB, text up to 64 KB, real images
only). Demo remove and uninstall (with erase on) delete that folder. If the download fails (no network, 404, wrong hash),
the import still completes with drawn covers, and "Download photos again" (gallery, Demo content page, or
`wp yalla demo photos`) puts the photos on that template's demo posts later.
