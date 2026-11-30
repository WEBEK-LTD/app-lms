# Exam engine — parity checklist (Quiz Maker Pro feature set)

Behavioural reference only; implementation is our own. Tick items as they ship.
`[x]` shipped, `[~]` partly shipped (what's missing is noted), `[ ]` not yet.

Where things live: engine and REST in `includes/exams/`; Yalla Admin screens
`exams` (list), `exam` (builder, `assets/js/exam-builder.js`), `bank` (question
bank, same script), `results` (`templates/admin/exam-results*.php`); student
pages `templates/exam/page.php` + `assets/js/exam.js`; student dashboard
"Exam attempts" (`templates/dashboard/exams.php`).

## Question types
- [x] Single choice (radio) — per answer: text, image, correct, points/weight, order; limited HTML in answers
- [x] Multiple choice (checkbox) — min/max selections; all-or-nothing vs partial scoring
- [x] Dropdown
- [x] Long text (textarea) — accepted answers list (none = graded by hand), max length (chars/words), case-sensitive
- [x] Short text (input) — same options
- [x] Number — correct value, tolerance, min/max
- [x] Date
- [x] Info banner (no answer; excluded from numbering; info icon in nav)
- [x] True / False
- [x] Fill in the blanks — {blank_n} slugs ("Blank" button in the editor), per-blank answers/placeholder/points, case-sensitivity
- [x] Dropdown fill in the blanks — per-blank wrong options
- [~] Matching — pairs + distractors (pair images are stored by the engine; the editor has no image picker for pairs yet)
- [~] Ranking / sorting — "average position" stats not shown yet (results show the share answered right)
- [x] File upload — allowed types, max size, manual grading, protected download for staff
- [x] (extra) Essay with manual grading, Rating/scale (survey), Image-choice display

## Question settings
- [x] Image, rich content, admin title ("Short title for lists"), status, category, tags
- [x] Question weight × answer weight; "no influence to score" (survey)
- [~] Hint; explanation; right/wrong messages (hide question text, background image and admin note not built)
- [x] User answer explanation (student comment)
- [x] Save / Save & close / Save & new (prev/next arrows not built; the list on the left is the navigation)
- [~] Question categories (title, description, nested tree, count, delete moves children up) and tags (no category status / duplicate)

## Quiz tabs
### General
- [x] Title, cover image, description, status; shortcode and link; insert questions from the bank (filter by category/type, search), drag to reorder, create inline
- [ ] Reverse order / bulk delete in the question list
### Styles
- [~] Accent colour, theme (site / light / dark), page width (narrow / normal / wide), progress bar on/off, with a sketch preview. Quiz Maker's long list of theme, typography, answer and button styles is intentionally not copied: the exam page follows the site design.
### Settings
- [x] Status, course link (category = the course)
- [x] Timer: whole-exam or per-question; submit or end with no score when time runs out
- [x] Randomize questions / answers
- [x] Question bank: N random from a category (with sub-categories), several pools per exam, points per pooled question
- [ ] Group by category; numbering per category
- [x] Show right/wrong immediately (instant feedback)
- [x] One per page / all on one page / N per page
- [x] Manual grading (pending status holds the final grade, course progress and the email until graded)
- [x] Question map with answered / marked markers; mark for review
- [x] Schedule (opens / closes in site time; closing submits attempts in progress)
- [x] Required questions; every-question-required option
- [x] Show points, question type, hints
- [x] Full screen; leaving-the-window limit with automatic submit
- [x] Start page with rules
- [x] Buttons: finish early, clear answer, allow going back
- [ ] Text-to-speech, paywall per exam, numbering formats, custom button texts, sounds, background music, question reporting, PDF of the exam, iframe embed
### Results settings
- [x] Pass mark (%); pass / fail messages; messages by score range (intervals, validated)
- [x] Display score as percent / points / both / hidden
- [x] Retake button; answer review (after / only when passed / after the exam closes / never), show correct answers, show explanations
- [x] Negative marking
- [ ] Redirect after submit, result PDF, quiz rating, social share, coupons, interval images/redirects, personality keywords
### Limitation users
- [x] Max attempts per user, only-until-passed, selected roles, takers cap, logged-in only, password (single)
- [ ] Attempts by IP/cookie, selected users, generated single-use passwords
### User data
- [~] Guest name / email / phone (on/off); custom fields and the before/after placement not built
### E-mail & certificate
- [~] Student result email (only if passed), admin email; the certificate comes from the course (exam counts toward it; "must pass" and "which attempt counts" are per exam). No custom templates, PDF attachments or test send yet.
### Integrations
- [ ] Not offered per exam (payments come from the course; webhooks via the plugin's actions `yalla_lms_exam_submitted` / `yalla_lms_exam_graded`)

## Results & statistics
- [x] Per-exam summary in the exams list (attempts, average, pass rate, to grade)
- [x] All results with filters (exam, course, result, status tab, date range, search by name / email / attempt number)
- [x] Per-exam overview: attempts, average + median, pass rate, average time, waiting for grading, score distribution (passed / failed), hardest questions with the most chosen wrong answer
- [x] Per-question statistics tab; leaderboard (best attempt per student, ties to the faster one); review queue; not-finished tab
- [x] Detailed attempt view (every answer, correct answer, points, student notes, uploaded files), staff note, manual grading (points + feedback; the student is emailed when the result becomes final), delete (admins)
- [x] CSV export with the screen's filters (one column per question for a single exam; formula-safe cells; nonce + capability)
- [ ] Global statistics per day, category statistics, reviews, read/unread, bulk actions, XLSX / PDF / JSON export

## Global settings (Settings › Exams)
- [x] Roles that can create exams; roles that see all results; default question type, answer count and case sensitivity for new questions
- [ ] Sounds, excerpt lengths, lazy images, store unfinished, erase old results, message variables, export columns, result-page ordering (fields exist in the schema; not wired yet)

## Front-end
- [x] Exam shortcode `[yalla_exam id]`; student dashboard "Exam attempts" with links to each result page
- [ ] Leaderboard shortcodes, user page with PDF, question bank display, flashcards, recent/popular lists

## Permissions
- [x] Admins manage every exam. Instructors manage the exams of courses they author or co-teach, and their own exams outside a course; the bank shows them their own questions plus those in their exams; editing others' questions needs a copy. Category delete and rename are admin-only.

## Add-on features to fold in
- [~] Save & resume (attempts resume where they stopped)
- [ ] Chained exams, category-selective exam, trainings (retake wrong only), conditional-logic results
- [ ] Popup exam, chat-style exam, flashcards, frontend statistics, frontend exam creation
- [ ] Question generation from text, import/export of exams and questions, summary emails, URL parameters, points (GamiPress/myCred hooks)

## Security notes (do NOT replicate)
- Admin AJAX endpoints must never be registered for unauthenticated users; every handler checks capability + nonce.
- Correct answers never reach the player; the builder's question GET checks edit rights.
