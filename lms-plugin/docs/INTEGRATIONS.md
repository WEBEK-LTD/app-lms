# Masar LMS — external integrations (WEBEK-LTD products)

## Waabek — WhatsApp OTP (waabek.com)
Source: github.com/WEBEK-LTD/my-wabek, `content/docs/en/api/send-otp.md`, `verify-otp.md`.

- Auth: `X-API-Key: <key>` (or `Authorization: Bearer <key>`). Key needs the `otp` permission.
- Send: `POST https://waabek.com/api/v1/otp` body `{ "phone": "201001234567", "purpose": "verification|login|transaction" }`
  → `200 { "success": true, "otpId": "<uuid>" }`
- Verify: `POST https://waabek.com/api/v1/otp-verify` body `{ "otp_id": "<uuid>", "otp": "482913" }`
  → always `200 { "valid": true }` or `{ "valid": false, "reason": "Invalid OTP|OTP expired|OTP already used|Too many attempts|OTP not found" }`
- Code: 6 digits, ~10 min validity, single use, 5 wrong attempts max. Text not customisable via this endpoint
  (branded text → generate code ourselves and use send-message with `code`).
- Errors: 400 phone required, 401 invalid key, 403 opted_out / plan_no_api / permission_denied, 429 + Retry-After.
- Masar rules: keep `otpId` server-side (transient keyed by session/user), rate-limit per phone and per IP,
  phone digits only in international format, never expose the API key to the browser.
- Uses in Masar: registration verification, passwordless login, password reset, checkout phone check,
  identity check before proctored exams, admin/instructor 2-step login, WhatsApp notifications (send-message).

## Yallapp — mobile apps (yallapp.com.tr)
Source: github.com/WEBEK-LTD/app-lms, `docs/CONNECTORS.md`, `wp-plugin/yallapp/includes/lms/`.

- Yallapp's WordPress plugin reads the site's LMS through an adapter and serves the app API (`docs/api/openapi.yaml`).
- Third-party LMS plugins register their own adapter: `add_filter( 'yallapp_lms_adapter', fn( $adapter, $lms ) => new Masar_Yallapp_Adapter(), 10, 2 )`
  (`includes/class-plugin.php:207`). Must declare `ADAPTER_VERSION` so it is reported with the license check.
- Extend `Yallapp\Lms\Base_Adapter` (implements `Lms_Adapter`). Required methods include: id, version, is_pro, features, listen,
  post_types, categories, courses, course, curriculum, course_visible, is_enrolled, is_free, enroll_free, my_courses,
  wishlist/set_wishlist, lesson, can_view_lesson, complete_lesson, progress, can/reset_progress, quiz, start_attempt,
  submit_attempt, attempts, certificates, checkout_url, course_of, student_ids, enrolled_course_ids, sells_courses, orders,
  reviews/my_review/save_review, qna_enabled/questions/question/ask/answer, and protected `summary()`.
- Reference implementation: `class-tutor-adapter.php` (~2,000 lines). Optional interfaces: `Store_Enrolment`, `Woo_Course_Products`.
- Only load our adapter class when Yallapp is active (`class_exists( 'Yallapp\\Lms\\Base_Adapter' )`).
- Yallapp app sign-in codes are configured inside Yallapp (it can use Waabek or Digits); Masar's Waabek settings cover the website.
- Repo licence: viewable, not reusable without Webek LTD permission — we are Webek LTD, so internal reuse is fine.
