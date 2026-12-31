# Yalla LMS changelog

## 1.4.19

- **Sample content for the Fluent template** (Yalla theme 1.6.0), in English and Arabic: a language school with seven courses, six teachers, a check at the end of the B1 course, a marked essay, a learning path, three articles, and the About and Questions pages. Its photos are downloaded from Yallapp during the import, as for the other templates.
- The letter in the logo mark, the tick on finished lessons and the certificate page's main buttons take the ink that reads on the site's brand colour (white on a dark blue, for example) instead of always black.

## 1.4.18

- **Activation screen fits laptop screens.** The activation code field was pushed above the top of the screen when the purchase offers were shown under it (at 1366×768 and on phones), so it could only be seen by zooming out. The right side now starts at the top and scrolls when it is taller than the screen, and is centred only when it fits. Shorter screens get tighter spacing, and on phones the code field shows the whole format.

## 1.4.17

- **Import from Tutor LMS.** Yalla Admin › Import courses (administrators) moves courses from Tutor LMS on the same site, whether Tutor LMS is on or off. Tutor LMS's data is only read, never changed or deleted:
  - courses with their description, image, categories, tags, level, what students learn, requirements, audience, materials, duration, intro video, settings and price (copied as they are; a course sold through a WooCommerce product keeps that product). A paid course with no price is saved as a draft, and the report asks for its price;
  - sections, lessons (videos, files, preview, drip), quizzes as exams with their settings and questions (single and multiple choice, true/false, fill in the blanks, short answer and open ended as written answers, matching, image matching and ordering; drawn questions as a question pool), and assignments, in the same order. Questions go to the Question Bank under Tutor LMS › course › quiz;
  - students: enrolments with their date and access period, finished lessons, quiz results (the score, without each answer; a result still waiting for review moves with the marks it had then), assignment answers (Tutor LMS Pro) and finished courses. Enrolments waiting for payment are left out;
  - reviews (those waiting for approval stay waiting), Q&A with replies, announcements, co-instructors (given the Yalla instructor role) and prerequisites;
  - the old course, lesson and quiz addresses send visitors to the new pages (301).
  - One course at a time, students in batches of 50, with a report per course: what moved, what needs a look (a live meeting or a question type Yalla LMS doesn't have), and a link to the course builder. Running it again skips what was moved and adds new students and posts; no email or notification is sent. Orders and payments stay where they are. The filter yalla_lms_can_import decides who may use the screen.

## 1.4.16

- **Enrol many students at once.** Yalla Admin › Students › Enrol students (administrators):
  - choose one or more courses, then the students: find them by name, email or phone, paste a list (one per line: an email or phone, and a name after a comma), or upload a CSV file; the three can be mixed, and a student is in the list once;
  - an email with no account gets one (a switch, on by default): the student receives WordPress's email with a link to set a password; a phone number alone can't make an account;
  - "Tell the students" (on by default) sends the enrolment email, WhatsApp message and app notification turned on in Settings › Notifications; off, nothing is sent. Instructors aren't emailed for each student of a bulk change;
  - "Remove" ends the access to the chosen courses, after a confirmation; the progress is kept, so enrolling the student again brings it back;
  - the list is sent in batches of 50, with a report (enrolled, already enrolled, new account, removed, no account, not an email or phone number) that can be downloaded as CSV. If the site stops answering, the people done so far stay done and the rest stay in the list;
  - "Add to courses" on a student's page opens the screen with that student in the list.
  - Enrolments made here are recorded with the source "manual". The filter yalla_lms_can_bulk_enrol decides who may use the screen.

## 1.4.15

- **Works with Site Kit by Google.** With Site Kit on the site, Yalla SEO reads the Google Analytics and Tag Manager IDs Site Kit is set up with (it never changes Site Kit's settings):
  - a tag Site Kit already adds is not added again, so visits aren't counted twice (an ID of your own that is different is still added, as a second property);
  - when Site Kit has an ID but its "place code" switch is off, Yalla SEO adds that ID, on a production site only, and not Google Analytics when Tag Manager runs (it most likely loads Analytics);
  - Yalla Admin › SEO › Analytics says where each Google tag comes from and shows Site Kit's ID in the empty field; the Overview counts visits as measured, and Google as connected when Site Kit has linked Search Console.
  - Without Site Kit nothing changes: Yalla SEO's own fields work as before.

## 1.4.14

- **Security: certificate codes can't be guessed.** Every certificate code now ends with a random part of 12 characters (for example `YL-2026-00001-7KQ4M9X2B8TZ`), whatever the ID format in Settings › Certificate says; `{random}` in the format is no longer needed. Certificates issued before are given such a code once, on update; their old code is kept on the row (`legacy_code`) but no longer opens the certificate page, its PDF or the verify form. A notice in Yalla Admin › Certificates says how many certificates changed and offers "Let old codes keep working for now": while that is on, an old code sends the visitor to the certificate's new address, and the notice keeps a "Turn off old codes" button.
- **Security: lookups are limited.** The certificate page, its PDF and the verify form answer at most 120 lookups and 20 unknown codes per visitor address in 10 minutes (filter `yalla_cert_lookup_limits`). Past the limit, and for codes that don't exist, the answer is the same "not found".
- **Security:** a certificate page no longer shows the title of a course or exam that isn't published.
- **Security:** certificate pictures are read only from this site's own uploads; addresses on other hosts and encoded `..` are refused.
- **Security: designer API.** Template requests over 1 MB are refused (413), every field is checked against its type and length (at most 200 elements), and all saved templates together are limited to 4 MB.
- **Faster PDFs.** A certificate's PDF is made once and kept in `uploads/yalla-cert-cache/` (closed to the web) until its template or data change; files unused for 30 days are removed.
- Uninstall keeps the tables and options Yalla Exams uses while Yalla Exams is still installed.
- The certificate editor keeps what you copy in the page only, not in the browser's storage. Copying between templates still works; copying between two browser tabs no longer does.
- Arabic and Turkish translations for the new texts.

## 1.4.13

- **Certificate designer.** Yalla Admin › Certificates › Designer replaces the old builder: a gallery of your templates and 12 ready designs (Classic, Noir, Modern, Academy, Minimal, Elegant, Achievement, Arabic Naskh, Scholar, Exam Result, Statement, Participation), each in English and in a mirrored Arabic version, and a drag-and-drop editor: move, resize, rotate, snap guides, multi-select, align and distribute, copy and paste, undo and redo, inline text editing with certificate data ({student_name}, {title}, {date}, {code}, {grade}, {score} and more), the logo, pictures, 257 icons, shapes, lines, QR code, signatures and seals, background colour, picture and patterns, frames, sizes A4 and Letter, layers with hide and lock, and a preview with sample data in Arabic and English. Templates made with the old builder are copied in and keep working; the three classic templates are unchanged.
- **Certificates are drawn the same everywhere.** A designed certificate looks the same in the editor, on its public page and in its PDF. The PDF is made on the site (no outside service) with the certificate's own fonts (Arabic shaped correctly), pictures, icons and a real QR code that opens the certificate's page.
- Courses and exams pick any template or ready design (course builder › Certificate, exam settings › Certificate).
- **App:** the certificates the app reads have `kind` (course or exam), `title` and `code` beside `course_id` and `course_title`.
- The designer is shared with Yalla Exams: with both plugins active one copy runs and both use the same designs.

## 1.4.12

- **Course description in Yalla Editor.** The course builder's Description has a third choice beside Classic and Elementor, "Yalla Editor" (theme 1.5.4), with a link that opens the editor in a new tab. Choosing Classic or Elementor again stops showing the Yalla Editor design (it is kept).
- **Yalla Exams.** When the separate Yalla Exams plugin is active, it runs the exams: Yalla LMS's own exam engine is not loaded, and Yalla Admin shows the Exams screens Yalla Exams draws (new filters `yalla_lms_admin_views`, `yalla_lms_admin_nav`, `yalla_lms_admin_can_open` and the action `yalla_lms_admin_view_{view}`). Without Yalla Exams nothing changes.
- Fixed: a link with `?lang=` now keeps the rest of its query string when it goes to the language's address (for example `/ar/?yalla_paid=1`).
- **Activation.** The activation page says where the code is: yallapp.com.tr › Your account › Downloads and codes, and that a code that comes with an app plan is shown there too. The offer card lists Yalla Exams and says that some app plans include these, some give a discount.

## 1.4.11

- **Security:** the protected-file shortcodes (`[yalla_video id]`, `[yalla_pdf]`, `[yalla_image]`, `[yalla_file]`) show a library file in a draft or pending post only when the person viewing may edit that file, the post's author may, or the file was uploaded to that post. A Contributor can no longer collect signed links to course files by typing their numbers into a preview (or into Yalla Editor). Published posts, and course videos set in the course builder, are unchanged.
- Tests against a real site for Yalla Editor (theme 1.5.1): a Contributor gets no address for a file they may not see; a layout written outside the editor is shown cleaned.
- Development (not in the plugin zip): `bin/check-dom-sinks.py` also reports HTML parsers (`DOMParser.parseFromString`, `createContextualFragment`), DOM text passed into a function as an argument and used in a sink there, and tags stripped with one regular expression that can leave `<` or `>` behind.

## 1.4.10

- Settings › Theme › Page builders lists **Yalla Editor**, the Yalla theme's own page builder (theme 1.5.0), on by default beside Gutenberg and Elementor.

## 1.4.9

- **Security:** Translations › Content no longer stores an Elementor page's translation as posted. It is always built from its texts on the original's elements, so links, attributes, styles and template ids stay the original's. For someone who may not post unfiltered HTML, each text is cleaned before it is saved.

## 1.4.8

- **The other language comes with the site.** Importing a starter template or the demo content, or making the theme's starter pages, now brings the site's other language with it, fully worded: Arabic for an English site, English for an Arabic one. When the site's languages were never chosen, that language is turned on by itself (with its `/ar/` or `/en/` addresses); a site whose languages were chosen keeps its choice.
- What is filled: the demo's courses (title, description, text, what you'll learn, requirements, audience, materials, section titles and summaries, the course product's title), lessons, assignments, exams' titles and text, the learning path (with its note, facts and outcomes), journal posts, categories, instructors (name, headline and bio), the theme's starter pages and menus, the Yalla Academy pages (title, excerpt, search title and description, blocks and Elementor layout) and their menus, the starter template's front page texts, and the titles of Yalla LMS's and WooCommerce's own pages (Sign in, Dashboard, Shop, Cart…) with the cart and checkout blocks' words. Other languages the theme speaks (Turkish) get the starter pages and menus.
- Nothing someone wrote is overwritten: a field is filled only while it is empty or still holds what Yalla filled in last time, and only while the original still says Yalla's own words. Fill again any time from Translations › Content › "Fill in Yalla's own texts", or by saving the languages.
- **Elementor pages in every language.** A translated Elementor page keeps the original's design and element ids (so its styles apply), and Elementor's caches are never mixed between languages. Translations › Content shows an Elementor page's texts one by one, beside the original, to translate by hand.
- Links inside a translated page to the site's own pages lead to the same language.
- The translation screen also shows a course's lists (what you'll learn, requirements, audience, materials), section summaries and a learning path's note, facts and outcomes. Saving it keeps the fields it doesn't show.
- Exam questions keep the language they were written in.

## 1.4.7

- **The site in several languages, with no other plugin.** Yalla Admin › Translations › Languages (administrators): turn on content in several languages and choose the languages and the code each has in addresses (`/ar/`, `/tr/`…). The site's own language (Settings › General) keeps addresses without a code.
- Translations › Content: translate pages, posts, courses (with their section titles), lessons, exams, products, categories and tags, menu items, the site name and tagline, the theme's texts and the home page's search title and description. Each item is shown beside its original; an empty field shows the original. Block content opens in the block editor in translation mode: saving there keeps the translation and leaves the original as it is.
- One item for every language: enrolments, progress, orders, prices and reviews stay shared; only the wording changes. Translated address words (`/ar/courses/بيع-اونلاين/`), with the original word still working.
- Visitors switch language from the Yalla theme's header (or the `[yalla_languages]` shortcode). Every link on the page keeps the language; search, categories, menus and breadcrumbs follow it. A learner's language is kept on their account for emails.
- Search engines: `hreflang` links (with `x-default`) only for the languages a page is translated into; a page not yet translated points its canonical address to the original; translated search title and description; untranslated pages don't show the original language's search texts.
- Translations is now an area in Team & Permissions: a translator can translate content and interface texts; choosing the languages stays with administrators.
- Licences, updates, webhooks and the offer card always use the site's own address, never one with a language code.
- Not translated (shown in the original): page-builder content (Elementor from 1.4.8), lesson and quiz settings other than titles, the XML sitemap (it lists the main language).

## 1.4.6

- Yalla Admin › Translations (administrators only): change any text of Yalla LMS and the Yalla theme, in any language, without another plugin. Search in any language, show only what you changed or what is not translated yet, edit plural texts per form (with example numbers for each form), and go back to the original with one click.
- The site's wording replaces the shipped translation at once (PHP and JavaScript texts), only in that language, and is kept through updates (stored in the site's options, not in the language files).
- Add a language by its code (for example fr_FR); its texts start from English.
- Export a language's changes as a file, import it on another site, or remove every change of a language.

## 1.4.5

- The Yalla LMS adapter names itself to the Yallapp plugin (`ADAPTER_ID` = `yalla_lms`, `ADAPTER_NAME` = Yalla LMS, with `ADAPTER_VERSION`), so the Yallapp plugin's screen and Yallapp's records show "Yalla LMS" (with Yallapp plugin 0.4.55 or later).

## 1.4.4

- The Yallapp plugin finds Yalla LMS however the plugins load: the LMS adapter is offered as soon as Yalla LMS starts, before the Yallapp plugin looks for an LMS (it was offered too late when both started at the same moment).

## 1.4.3

- Yalla Admin's side menu also lists the other WordPress menus under "WordPress", with other plugins such as Yallapp (phone icon), as it already did on WordPress screens. Their screens open without switching to classic WordPress.

## 1.4.2

- A 404 page without Yallapp's own error code (a proxy or CDN page, a wrong address) no longer counts as "unknown code": it is treated like Yallapp being away, so an active licence stays active. A 404 naming `license_not_found` still closes the site.

## 1.4.1

- **Selling Yalla LMS and the Yalla theme from Yallapp.** Two products, one code: Yallapp tells which products a code owns (`yalla_lms`, `yalla_theme`; the bundle owns both), and how the site has it (included in the Business plan, an add-on, or bought on its own).
- **A "Get it from Yallapp" card** on the activation screen and in Settings › License: Yalla LMS, the Yalla theme, or both together, each with the yearly price, the discount the owner's Yallapp plan gives and the price to pay, and a button to buy on Yallapp. Prices and discounts come from Yallapp as they are; nothing is calculated in the plugin, and a buy link is only shown when it leads to Yallapp itself.
- A code that doesn't include Yalla LMS says so and shows the card with that code's discount.
- Codes are taken as Yallapp makes them: an app licence key (`YALL-…`) is no longer turned into a Yalla LMS code.
- **One code, one website.** A copy of the site on another address closes at once and is never moved over by itself; Yallapp's "active on another website" or "not for this site" answer closes the site too. Deactivating Yalla LMS releases the site on Yallapp (kept while the Yalla theme uses the same code); activating it again binds the site again.
- The development switch (`YALLA_LMS_DEV_LICENSE`) works only on a local address (localhost, 127.0.0.1, *.test, *.local).

## 1.4.0

- **Email campaigns** (Yalla Admin › People › Email Campaigns). Promotional emails made in Yalla's own editor or written as HTML code:
  - **11 ready-made designs** to start from: new course, limited offer with coupon, weekly digest, welcome, course bundle, live class invitation, announcement, "we miss you", certificate congratulations, student stories and a personal letter. Each takes the site's brand colour and logo, reads right-to-left in Arabic, stacks on phones and holds up in Gmail, Outlook and Apple Mail.
  - **The editor**: hero, heading, text, list, button, image, course cards, coupon, numbers, date, quote, signature, social links, divider and spacer blocks, with a live desktop and phone preview. **HTML mode** with a code editor; scripts, frames, forms and event handlers are always removed, and only people allowed unfiltered HTML keep everything else as written.
  - **Who gets it**: everyone, students of chosen courses (any or all), not in a course, finished a course, buyers or non-buyers, instructors, new or inactive accounts, by language, with a live count. People who refused news and offers, or unsubscribed, are always left out.
  - Merge tags (`{first_name}`, `{unsubscribe_url}`…), a test email, send now or schedule, sending in batches every minute (speed set on the screen), pause, resume and cancel, never twice to the same person.
  - A one-click unsubscribe link and `List-Unsubscribe` headers in every email; signed open and click tracking that only leads to links in that email; a report with opens, clicks, top links and unsubscribes.
- **Team & Permissions** (Yalla Admin › People). Administrators make roles from what the academy needs (courses and learning, students, instructors, email campaigns, reports, orders, products and coupons, memberships, pages and media, the theme, SEO), start from ready-made ones (course manager, email marketer, designer, student support, store manager, academy manager), and give one or several to each team member. Team members see only the screens their roles open, with a "Your work" card on the dashboard. No role can reach settings, the licence, withdrawals, user editing or the team itself, and a guard removes such powers even if a role is changed elsewhere. Team members act on students and instructors only, never on administrators or each other.
- SEO, memberships, reports, students and instructors screens now follow these permissions instead of being for administrators only.
- Review fixes (22b): on the SEO area, analytics and tag manager IDs, raw head meta tags, "let search engines in" and redirects to other websites stay with administrators, and article drafts need the pages permission. Campaign sending claims each batch atomically under a database lock, stops after 45 seconds, and marks rows a crashed run left behind as failed rather than sending them twice. A "no news and offers" choice always counts, whatever the opt-out switch in Settings says. Active content is stripped until nothing is left to strip. Team members send tests to their own email only, at most 20 an hour. The campaign queue, campaigns and team roles are removed on uninstall; the sending job is cleared on deactivation. The team roles list ignores anything that is not a team role.

## 1.3.7

- **Yalla SEO, built in** (Yalla Admin › SEO). A complete search engine toolkit for the whole site, made for courses:
  - **Titles and descriptions** for every page, with templates per content type (`%title% %sep% %sitename%`, also `%category%`, `%price%`, `%instructor%`, `%year%`), the home page's own title and description, and noindex rules for categories, tags, authors, dates, search, paged lists, empty categories and attachment pages (sent to the file).
  - **Every search engine**: verification codes for Google, Bing, Yandex, Baidu, Naver, Seznam, Pinterest and Facebook; canonical addresses; robots rules with large image previews; previous and next links; Open Graph and X cards with image sizes and alt text; product prices for paid courses.
  - **Structured data (JSON-LD)**: the organisation and its campuses, the site with its search box, the page, breadcrumbs, articles, and **courses with everything Google's course results read**: free or paid offer with the price, course instance (online, workload from the course length), rating, instructors, what it teaches, requirements, the syllabus from the curriculum, the certificate, the number of students and the introduction video. Learning paths, course lists (the course archive and categories) and instructor profiles get their own data.
  - **XML sitemaps** (`/sitemap_index.xml`) with images, course videos, instructor profiles and, with WPML or Polylang, every language of each page; private and noindexed content stays out; `/sitemap.xml` leads to it.
  - **robots.txt** that keeps crawlers out of private pages and can turn away crawlers that collect pages for model training while search assistants stay open, and **llms.txt** (a guide to the site for assistants and answer engines).
  - **Instant indexing**: IndexNow (Bing, Yandex, Seznam, Naver; Yahoo and DuckDuckGo through Bing) and Baidu, on publish, update and removal, with "Submit all".
  - **Redirects** (301, 302, 307, 308, 410, and `/old/*` for everything under an address), an automatic redirect when a page's address changes, and a **404 monitor**.
  - **Analytics**: Google Analytics 4, Google Tag Manager, Yandex Metrica and Microsoft Clarity, with each ID checked.
  - **Auto SEO** fills missing titles, descriptions, focus and secondary keywords and image alt text, and never overwrites what a person wrote; a **keyword library** (filled from your courses with one click) shows pages competing for one phrase and phrases no page targets yet, each of which can become a draft with an outline. It understands English, Arabic and Turkish text.
  - **An SEO box** on edit screens (Google preview, counts, keywords, a checklist with a score, canonical, noindex, social title, description and image), SEO fields on categories and tags, and a **Search engines card in the course builder**.
  - Values written by Yoast SEO, Rank Math or the Yalla Academy look are read when Yalla SEO has none. With another SEO plugin active, Yalla SEO steps aside for the page head, structured data, sitemaps and robots.txt.
- **Toolbar redesigned.** WordPress's top bar now takes the look of the site: the active Yalla theme's panel and brand colours, its fonts and corners, Yalla's icons on every item and menu entry, the site's mark, "Edit" as the main button, a store status pill, an account chip and an account card with the photo or initials, the name and the role. On the website with the Yalla theme it is a little taller.
- Security: "Classic WordPress" keeps the choice only from its own link (nonce).
- Security: a redirect target ending in `*` must give the full address before the `*` (`/new/*` or `https://example.com/new/*`), so the requested path can never choose the site a visitor is sent to.
- Security: the Baidu push goes over HTTPS only, so its token is never sent in clear text; a push that cannot connect is logged as failed.

## 1.3.6

- **WordPress screens inside Yalla Admin.** Pages, posts, media, menus, users, plugins, WooCommerce and other plugins' screens keep the Yalla Admin side menu and take its light look (buttons, fields, tables, boxes, notices), in English and Arabic. Below the Yalla items, a "WordPress" group lists every other WordPress menu, so nothing goes out of reach. The editors that fill the screen (blocks, Elementor, the Customizer) keep their own look, and phones keep WordPress's menu. Settings › Yalla Admin › **WordPress Screens in Yalla Admin** (on by default); "Classic WordPress" in the menu shows WordPress's own screens until Yalla Admin is opened again.
- **Branded toolbar.** WordPress's top bar (on the website and in WordPress screens) takes the Yalla Admin look: Yalla's fonts and icons, the site icon, a Yalla Admin link, and your name with your photo or initials instead of "Howdy" and a Gravatar. Settings › Yalla Admin › **Branded Toolbar** (on by default).
- **YouTube and Vimeo branding is now your choice.** New Settings › Course › Video › **Hide YouTube and Vimeo Branding**, off by default: videos play in their host's own player, with its logo and title, inside the Yalla frame (watermark and protection stay). Turned on, they play in the Yalla player without them, as in 1.3.4; the setting explains that YouTube's terms do not allow hiding its player and that this can get videos blocked. For video with no logo at all, upload it or use Bunny Stream.
- Importing a template in Arabic (or English) now also names the pages WooCommerce, WordPress and Yalla LMS made in the other language: Shop, Cart, Checkout, My account, Refund and Returns Policy, Privacy Policy, Dashboard, Sign in, Delete your account and the registration pages, and the empty-cart text on the cart page. Pages someone renamed or edited are left alone, and removing the template content puts the earlier names back.
- Yalla Academy template photos: the three that needed a credit line (CC BY 2.0) are replaced with public-domain (CC0) photos. The photos zip to host changes (yalla-lms-template-photos-yalla-academy.zip).
- Translations (Arabic and Turkish) cover every new text.

## 1.3.5

- New starter content: **Yalla Academy** (an academy for building and publishing apps). Its 4 courses with 18 lessons, 4 exams, 3 assignments, a learning path, 16 journal guides and 19 questions come from Yallapp's own tutorials and documentation, in English and Arabic. Lessons and guides keep their screenshots (85, imported once each). The photos are downloaded from Yallapp during the import, like the other templates.
- Lesson and post text in templates can hold screenshots, bold text, numbered steps and links to Yallapp's documentation.
- The student dashboard accepts extra sections from a theme or plugin (filter `yalla_lms_dashboard_extra_tabs`); the Yalla Academy look uses it for "Practice exams", "My past results" and "Free lessons".
- A theme can add the pages and photos it builds for a template to the template content (`Demo::adopt()`), so "Remove template content" removes them too.

## 1.3.4

- **Videos in your own player.** YouTube and Vimeo videos in lessons and the course introduction play in the Yalla player: your colours and controls (play, seek, speed, sound, full screen), with no YouTube or Vimeo logo, title, "Watch on" link, suggested videos or end screen. The video's still covers the host's play button before playing and at the end, with "Play again".
- Visitors see the course introduction in the Yalla player too (without a watermark).
- Embed code that holds a YouTube or Vimeo video plays in the Yalla player like a pasted link. "External URL" videos use the Yalla player for visitors as well.
- The player bar fits narrow places (the side box on the course page): the volume and speed controls step aside so the seek bar stays usable.
- Settings › Course › Video › Use Yalla Player for YouTube / Vimeo still turns this off per host. Bunny Stream keeps its own player, which shows no host logo.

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
