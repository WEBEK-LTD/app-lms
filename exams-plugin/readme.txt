=== Yalla Exams ===
Contributors: yallapp
Tags: exams, quiz, tests, question bank, lms
Requires at least: 6.3
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.0.5
License: Proprietary

Exams, quizzes and tests for WordPress, on their own or inside Yalla LMS.

== Description ==

Yalla Exams is a complete exams system: a question bank, an exam builder,
the exam page students take, grading, results, reports, certificates, emails,
selling exams, and the pages and Yalla Editor elements that show it all on the
site.

* Building: every question type with its own settings, question categories,
  tags and custom fields, an exam builder with eight tabs, a settings search
  and a live preview of the exam's look, a quick-exam wizard, a question
  generator that uses a text-generation service the owner sets up, and import
  and export (CSV, XLSX, JSON).
* Taking: start page and access rules (sign-in, roles, users, passwords and
  one-time passwords, schedule, attempt limits, waiting time), timer, question
  map, hints, instant feedback, save and continue later, chat-style exams,
  category choice, training mode, the information form, and a bot check.
* Grading and results: points, negative marking, manual grading, score ranges
  and conditional results, coupons, answer review, ratings and reviews,
  sharing, a printable result and its PDF.
* Reports: results with filters and saved views, statistics with charts,
  leaderboards, question reports, activity during exams, exports, and
  scheduled summary emails.
* Certificates: issued by score, with a PDF made on the site and a public
  check page. With Yalla LMS, its certificate designs are used.
* On the site: exam lists, leaderboards, a student dashboard, statistics,
  flashcards, popups, chained exams, exam requests and visitor-made exams, as
  shortcodes, blocks and an "Exams" group in Yalla Editor.
* Selling: PayPal, Stripe, Razorpay, WooCommerce and Easy Digital Downloads,
  with orders. Mailing lists and automation services work once their keys are
  set.
* Works on its own, with its own admin screens. With Yalla LMS active, its
  screens open inside Yalla Admin, exams sit in course curricula, and existing
  Yalla LMS exams, questions and results keep working without any move.
* Imports exams, questions of every type, results with each answer, certificates
  and settings from Quiz Maker's tables, step by step.
* Arabic and Turkish included.
* Activated with the code from yallapp.com.tr › Your account › Downloads and
  codes. Without an active licence, published exams keep running; creating and
  editing is locked.

== Installation ==

1. Upload the yalla-exams folder to /wp-content/plugins/ or install the zip from
   Plugins › Add New › Upload.
2. Activate it.
3. Open Exams › Activation and enter your Yallapp activation code.

== Frequently Asked Questions ==

= What happens to my data if I delete the plugin? =

It is kept unless you switch off "Keep exams and results when the plugin is
deleted" in Exams › Exam settings › General. Exams, questions and results are
shared with Yalla LMS and are only erased when Yalla LMS is not on the site.

== Changelog ==

= 1.0.5 =
* Selling an exam with Stripe works on new Stripe accounts. Some have "Managed
  Payments" on by default, and Stripe then refused every exam ("the product tax
  code is missing"). The payment page now opens with it off: the site's owner is
  the seller, as before.

= 1.0.4 =
* Import from Quiz Maker brings everything over: fill in the blanks, dropdown blanks
  and matching become full questions (their blanks, wrong choices and wrong
  matches included) instead of drafts.
* Results come with each answer the student gave and its mark, as Quiz Maker
  checked it. The answer statistics include them.
* Certificates Quiz Maker gave become Yalla Exams certificates, dated as they were,
  with Quiz Maker's code kept as their old code. An option also gives one to every
  result that reached the certificate score. Guests keep their old certificate file
  linked to their result. No email or message is sent.
* The import runs step by step in batches, one quiz at a time, with a report per
  exam: pick the quizzes, the whole question bank, results, certificates and the
  general settings.
* Imported results keep their dates in the site's time zone and their attempt
  number.

= 1.0.3 =
* Security: the "Buy the exam" button opens only this site's own checkout address.

= 1.0.2 =
* Updates from Yallapp: a newer Yalla Exams shows in Plugins › Updates while the
  licence is active.
* With an active Yalla LMS code on the site, Yalla Exams uses it by itself when
  the code includes Yalla Exams (checked at most once a day; not after the code
  was released here).
* The certificate designer saves designs only while the licence allows changes.
* Activation codes are YLMS-XXXX-XXXX-XXXX: one Yallapp code per account for
  everything it owns.
* Security: certificate codes end with a random part of 12 characters, so they
  can't be guessed. Certificates issued before get such a code once, on update;
  their old codes stop opening the certificate unless "Let old codes keep
  working for now" is turned on in the notice on the Certificates screen.
* Security: certificate pages, PDFs and the verify form answer a limited number
  of lookups per visitor; an exam that isn't published shows no title.
* Security: the designer API checks the size and type of every field.
* Security: the exam builder draws a setting again only for keys it knows, and the
  payment button's label is set as text.
* The certificate editor keeps what you copy in the page only, not in the
  browser's storage.
* A certificate's PDF is made once and kept until its template or data change.

= 1.0.1 =
* Certificate designer: Exams › Certificate designs, with 12 ready designs (English
  and Arabic), a drag-and-drop editor, logo, pictures, icons, shapes, QR code,
  signatures and seals. Certificates, their page and their PDF use the design,
  with a QR code that opens the certificate's page.
* With Yalla LMS the designs are shared: they are made in Yalla Admin ›
  Certificates › Designer.

= 1.0.0 =
* First release: building, taking, grading, results and reports, certificates,
  emails, selling exams, site pages and Yalla Editor elements, integrations,
  Quiz Maker import, Arabic and Turkish.
