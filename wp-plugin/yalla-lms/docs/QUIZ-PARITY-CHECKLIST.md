# Exam engine — parity checklist (Quiz Maker Pro feature set)

Behavioural reference only; implementation is our own. Tick items as they ship.

## Question types
- [ ] Single choice (radio) — per answer: text, image, correct, points/weight, keyword, order; HTML answers
- [ ] Multiple choice (checkbox) — min/max selections; all-or-nothing vs partial scoring
- [ ] Dropdown
- [ ] Long text (textarea) — accepted answers list, max length (chars/words), counter, case-sensitive
- [ ] Short text (input) — same options
- [ ] Number — correct value, min/max, non-number error message
- [ ] Date
- [ ] Info banner (no answer; excluded from numbering; info icon in nav)
- [ ] True / False
- [ ] Fill in the blanks — {blank_n} slugs, per-blank answer/placeholder/points, case-sensitivity
- [ ] Dropdown fill in the blanks — per-blank wrong options
- [ ] Matching — pairs with images + distractors
- [ ] Ranking / sorting — "average position" stats
- [ ] File upload — allowed types, max size, manual grading
- [ ] (extra) Essay with manual grading, Rating/scale (survey), Image-choice display

## Question settings
- [ ] Image, rich content (media/audio), admin title, status, category (+create inline), tags
- [ ] Question weight × answer weight; "no influence to score" (survey)
- [ ] Hide question text; background image; hint; explanation; right/wrong messages; admin note text
- [ ] User answer explanation (student comment)
- [ ] Save / Save & close / Save & new; prev/next navigation
- [ ] Question categories (title, desc, status, duplicate, count) and tags

## Quiz tabs
### General
- [ ] Title, image, description; insert questions popup (filter by category/tag/type, drag order, reverse, bulk delete, create inline)
### Styles (live preview)
- [ ] Themes: Elegant Dark/Light, Classic Dark/Light, Rect Dark/Light, Modern Dark/Light
- [ ] Width/mobile max-width/content max-width/min-height; quiz color, bg color, text color, button text color
- [ ] Radius, box shadow, bg image + position + hide on start/quiz/result, bg gradient, border
- [ ] Image height, progress bar styles (result & live), title transform/size/shadow, custom class
- [ ] Question: animation (fade/shake/swing/none), font size, alignment, nav bar style
- [ ] Question image width/height/object-fit/radius
- [ ] Answers: font size, list/grid (2/3/4/adaptive) per device, hover, object-fit, padding, gap, border, shadow, image height, captions, right/wrong icons
- [ ] Buttons: size, position, font, width, padding, radius
- [ ] Note/explanation/right/wrong message typography; Custom CSS
### Settings
- [ ] Status, category, auto-create post
- [ ] Timer: quiz timer (auto-submit) or per-question timer; messages before/after; timer in tab title; 90% warning color
- [ ] Randomize questions / answers
- [ ] Question bank: N random (general) or N per category
- [ ] Group by category; numbering per category
- [ ] Show correct answer immediately (duration, finish after first wrong, only wrong, wait countdown)
- [ ] All on one page / N per page / custom pattern "3,5,4"
- [ ] Manual grading (emails, pending message, holds score/emails/certs/leaderboard)
- [ ] Navigation bar (inside/outside, top/left/right/bottom, scroll, bookmarks, info icon)
- [ ] Schedule (start/end, countdown, timezone, hide when inactive, pre-start & expired messages)
- [ ] Required questions; explanation timing; numbering formats; copy protection
- [ ] Show question category/description/tags/max points
- [ ] Text-to-speech; payment prepay/postpay; display page URL; full-screen; hint icon style
- [ ] Answers numbering; right/wrong messages timing; disable input focus
- [ ] Start page: title/description, passed count, category, rating avg, author, date, autostart
- [ ] Buttons: next, previous, finish early (+confirm), clear answer, Enter to go next, arrows, custom texts, keyboard nav
- [ ] Advanced: audio autoplay, live progress (percent), RTL, change author, counter "3/10", image zoom, leave-page confirm, see-result confirm, right/wrong sounds, background music, question reporting, export quiz PDF, embed iframe
### Results settings
- [ ] Scoring by correctness % or by points; result message; pass score (% or points); pass/fail messages
- [ ] Display score as %/count/points; hide score; redirect after submit (delay, message)
- [ ] Loader icon; restart button (on fail only); answer review (hide correct, wrong first, only wrong, toggle, default hidden, based on pass); hide info text
- [ ] Result PDF download; question points display; score progress bar
- [ ] Quiz rating (1–5 + comment, last 5, anonymous, required, texts, show average)
- [ ] Exit button; statistical average; social share + social links
- [ ] Negative mark; disable storing; strong calculation
- [ ] Intervals by % / points / keywords: message, image, redirect, Woo product, points, email attachment, tags; personality keyword messages; equal-keywords text
- [ ] Coupons (import CSV, `%%quiz_coupon%%`)
### Limitation users
- [ ] Max attempts (by IP/user/cookie/IP+cookie), only-under-score attempts, per-role counts, message, redirect, multi-tab protection
- [ ] Logged-in only (+login form); selected roles; selected users; takers cap
- [ ] Password: single or generated single-use list (import CSV/TXT/clipboard), visibility toggle, message
### User data
- [ ] Info form before/after/disabled; for logged-in; autofill; labels; drag available→active fields with required flag; custom fields (text, textarea, email, number, tel, url, select, checkbox, date, file)
### E-mail & certificate
- [ ] User email (only if passed, message vars, PDF attachment, report table, without images, interval message, test send)
- [ ] Certificate (send / generate only, preview, pass score, title, body vars, orientation, bg image, frame)
- [ ] Admin email (only if passed, extra emails, report, interval, certificate, subject, message)
- [ ] From/subject/reply-to config
### Integrations
- [ ] Stripe / PayPal paywall (we use our gateways: Stripe, WooCommerce, Paymob, Fawaterak, Kashier, Payoneer)
- [ ] Mailchimp, Zapier/webhooks, Google Sheets, Slack, ActiveCampaign, ConvertKit, GetResponse, Campaign Monitor, reCAPTCHA

## Results & statistics
- [ ] Per-quiz summary list (avg rate, avg score, passed, unread, in review)
- [ ] All results (filters quiz/user/status/read; search; bulk read/unread/delete/resend certificate)
- [ ] Global statistics (completes/day, most/least popular), global leaderboard
- [ ] Per-quiz: results, not finished, in progress, statistics (per day, correct answers, passed, by score, by interval, keywords), per-question stats, category stats, leaderboard, reviews
- [ ] Detailed report (configurable fields), admin note, PDF/XLSX export, manual grading (edit points, finalize & send)
- [ ] Export CSV / XLSX / JSON with filters & configurable columns

## Global settings
- [ ] Permissions (roles access / manage all), defaults for new questions, GDPR no-IP, sounds, excerpt lengths, lazy images, store unfinished, info form once per email, erase old results
- [ ] Message variables (full list), text customizations, field texts, detailed report options, export columns, result-page component ordering, button order

## Front-end shortcodes
- [ ] Quiz, leaderboards (quiz/global/category) + user position, user page (history, PDF, certificate), all results, single quiz results, question bank display, quiz categories, flashcards, recent/popular quizzes, points sum, paid quizzes, intervals chart, counters

## Add-on features to fold in
- [ ] Save & resume, chained quizzes, category-selective quiz, trainings (retake wrong only), conditional-logic results
- [ ] Popup quiz, chat-style quiz, flashcards, frontend statistics, frontend quiz creation, advanced user dashboard
- [ ] AI question generation, import/export quizzes, summary emails, URL parameters, WooCommerce selling, points (GamiPress/myCred hooks), automation hooks

## Security notes (do NOT replicate)
- Admin AJAX endpoints must never be registered for unauthenticated users; every handler checks capability + nonce.
