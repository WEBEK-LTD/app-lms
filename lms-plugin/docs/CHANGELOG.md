# Yalla LMS changelog

## 1.3.3

- Fixed for good: the dark screen in Yalla Admin settings. The Yalla Admin frame is no longer scrolled by the browser when an option is clicked, whatever version of the style file a server or browser cache still serves. The fix for hidden inputs is also printed in the page itself.
- Checked: every option on all 22 settings tabs was clicked and typed in at desktop and phone width (1,438 actions, no issues). The main tabs were also checked in Arabic with Elementor active, and on a site updated from 1.3.0 with the zip.

## 1.3.2

- Fixed: in Yalla Admin settings, clicking a choice made of chips or segments (for example Settings › Course › Preferred Video Source) could scroll the screen to an empty dark area. The cause was that the hidden inputs sat outside their labels. The same fix applies to the course builder, the exam builder, exam and course ratings.
- New: Settings › Login & Registration › **Sign-in Page Look**:
  - an image from the media library;
  - layout: image beside the form, image behind the form, or the form alone;
  - which side the image sits on, and how dark the layer over the image is (a solid layer, no gradient);
  - the headline and the text under it;
  - the image on phones;
  - light, dark or the design colours.
- Checked: every option on all 22 settings tabs was clicked and saved at desktop and phone width (577 actions, no issues).

## 1.3.1

Owner's decisions:
- **Withdrawals need a code.** Instructors confirm every withdrawal with a code (WhatsApp, or email when they have no number). This is on by default, and switched on once on existing sites; an administrator can still turn it off in Settings › Login & Registration › Also Ask for a Code Before.
- **Course Content Access.** Administrators open every lesson without enrolling. An instructor opens only the lessons of the courses they teach (author or co-instructor), never another instructor's.
- **SEO widget.** A missing featured image is flagged for courses only; lessons don't show one.

Also:
- A CodeQL-style DOM-sink check (`bin/check-dom-sinks.py`) runs on every build.
- Hardened the sound field in settings and the access-code and custom-field rows in the exam builder.
- Zips are byte-reproducible.

## 1.3.0

Every option removed in 1.2.0 is back and works, and the product was reviewed end to end as visitor, student, instructor and admin.

**Sign-in and security**
- Sign in with Google, Facebook and Apple. Students link or unlink providers from their account.
- reCAPTCHA (v2 checkbox or v3 score) and Cloudflare Turnstile on sign-in, codes, sign-up, password reset and guest exams.
- "Who Must Sign In: Nobody", password reset by link, and a branded wp-login.php.
- Pages for sign-in, student registration, instructor registration and privacy policy.
- A list of consents with versions, logged per student. Students can opt out of marketing messages.
- WhatsApp codes are offered only after a Waabek key is saved.

**Selling**
- Marketplace: instructor commissions, co-instructor shares, an earnings ledger, a holding period, and withdrawals (bank transfer, Vodafone Cash, InstaPay, PayPal or a custom method) approved in Yalla Admin.
- Memberships: plans sold through WooCommerce, with access by period, renewal orders and reminders, and support for WooCommerce Subscriptions.
- Currency settings are synced with WooCommerce.
- Admin "new order" notice.
- The licence's "Included in your plan": the features list when Yallapp sends one, else one line ("Included in your Yallapp plan" or "Bought as an add-on") with everything available while the licence is active.
- "Connect with Yallapp" in one click, off until Yallapp's connect page is live (filter `yalla_lms_show_connect`); paste the activation code meanwhile.
- Cash-on-delivery orders with courses open access only when the order is completed.

**Notifications and integrations**
- A notification bell on the site and in Yalla Admin, browser push notifications, and an app push hook (`yalla_lms_app_push`). The app push choices (announcements, live reminders, content drip) are off by default and say they need the Yallapp app update that receives them.
- Mailchimp, ActiveCampaign, Slack and Google Sheets, each with "Test the connection".
- Compatibility options for WPML, Polylang, Yoast, Rank Math, LiteSpeed, WP Rocket, BuddyPress, H5P, Google Classroom, GamiPress, myCred, PMPro, Elementor and blocks.
- Google Meet meetings are created automatically.
- The Yallapp "content the app can read" switches.

**Exams and certificates**
- A drag-and-drop certificate builder (Arabic fonts, QR code) and certificates for standalone exams.
- Answer sounds, result page order, button texts, an exam rating, a code for each attempt, and access codes.
- Custom information-form fields, real .xlsx export, question reports, and the student's time zone.
- Quiz defaults for exams created inside courses. A certificate verification page.

**Size**
- The plugin zip is under 8 MB: only the default starter template's photos are inside. The other templates' photos are downloaded from Yallapp during their import (checked against hashes shipped in the plugin, kept in the uploads folder); if that fails, drawn covers are used and "Download photos again" puts the photos in later.

**Design and courses**
- Learning modes: Modern, Kids and Classic.
- Logos for light and dark, corner style, and course page header styles.
- Public profiles for instructors and students.
- Lesson comments, the block editor for lessons and courses, and a course list page.
- Staff preview as a student, the order of menu groups, hiding other plugins' notices, and an SEO widget.

**Theme (Yalla 1.2.0)**
- Yalla Templates: 6 complete starter templates (Atelier, Terminal, Ledger, Lisan, Aperture, Revision), in Arabic and English, with CC0 photos, preview, import, switching and removal.
- The Theme & Store settings tab synced with the Customizer. Header styles, and a built-in language switcher (Arabic, English, Turkish).
- A mini cart, "Better together" offers, a separate checkout for courses and products, checkout fields, cash on delivery for physical products, and a second currency.

**Fixes from the end-to-end review**
- Memory: the admin dashboard and reports no longer load every order at once, the settings schema is cached, and there are fewer database queries.
- Plain permalinks: REST calls with query strings, WooCommerce endpoints after switching link style, menu links, and GET forms.
- Messages, emails and notifications are sent in each recipient's own language.
- Instructors see only their own data in Yalla Admin.
- Upgrades from 1.1 map old settings. Uninstall removes all new data when erase is on.
- Mobile layouts for admin tables, the course builder and the header. RTL text order, and Arabic line height.

## 1.2.0

A review of every setting and every page. Each option in Yalla LMS › Settings now does what it says and was tested. Options with nothing behind them were removed.

**Sign-in and accounts**
- Phone numbers from any country: the phone field has a country list, and numbers typed with + or 00 keep their own country.
- Sending Number lists the WhatsApp numbers on your Waabek account. Codes, messages and notifications are sent from the chosen one.
- Sign-up form: country, city, date of birth and job title fields. Verification by WhatsApp and email. Your own code message.
- wp-login.php protection with a code. Two-step sign-in for admins and instructors. A code before checkout and before changing phone or email.
- Student account: change phone or email with a code, devices and recent sign-ins, download my data, and delete account with a waiting period. A public delete-account page for app stores.
- Students can turn off email or WhatsApp messages.

**Courses and selling**
- Lesson, exam, assignment, live, dashboard and certificate links work with Plain permalinks. A Yalla Admin notice switches to Post name links in one click.
- "Complete the course" when automatic completion is off. Reset progress. Flexible or strict completion.
- Gradebook: a grade scale, weights, final grades per course, and the grade on certificates.
- Certificate signature image. Drip "content unlocked" messages. Webhooks for Zapier and similar services.
- Course permalink words can be changed. Old links redirect.
- Fixes:
  - instructors can open Yalla Admin;
  - new assignments save;
  - duplicated courses get their own exams, product and file access;
  - co-instructors can't trash courses they don't own.

**Exams**
- Copy, paste and right-click blocking. One open attempt per student. WhatsApp identity check before proctored exams.
- Personality results with keywords. Leaderboard. Export columns. Deleting old results. Grace period.
- Fixes:
  - the per-question timer;
  - "Show score as: Both";
  - the minimum number of choices;
  - time-out with no score;
  - partly correct answers.

**Yalla Admin and design**
- Correct revenue, orders, active students and students figures. Reports refresh when data changes.
- Settings search across all tabs, value limits, and "Reset to defaults" for each tab.
- Brand and secondary colours, fonts, light and dark, the course list and every course page section work on any theme.
- Watermark on exams and live classes. Device list follows password changes. Maintenance mode. Erase data on uninstall.

**Messages**
- Every email and WhatsApp switch was tested. WhatsApp is sent before email. The email footer is added to every email.

**Demo content**
- Real photographs (CC0) for courses, the learning path, articles, the home hero, "why us" and the About page.
