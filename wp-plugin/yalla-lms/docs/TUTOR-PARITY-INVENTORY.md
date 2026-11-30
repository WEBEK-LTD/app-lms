# Tutor LMS Free v4.2.3: feature and settings inventory

This is built from the source at /tmp/tutor (`tutor.php` reports Version 4.2.3, PHP 7.4+, WP 5.3+). I only read files; nothing was run. Memory had no notes to use.

Labels below are the exact source strings. "(Pro)" means the free plugin only shows the item as a locked teaser, or it only works when Tutor Pro or a Pro addon is active.

---

## 1. Settings page (Tutor LMS › Settings, slug `tutor_settings`)

**How the page works**
- Every setting is saved in one option, `tutor_option`. Saving goes through AJAX `tutor_option_save`.
- Each changed key fires `tutor_option_{key}_changed`.
- The last 10 saves are kept in `tutor_settings_log`.
- Other page features:
  - field search (`tutor_option_search`)
  - "reset this tab to defaults" (`reset_settings_data`)
  - export and import as JSON (`schema_version` 1.0.0)
  - re-apply or delete a log entry
- One validation rule: if revenue sharing is on, admin % + instructor % must be 100 or less ("Total share percentage must be 100% or less").
- The structure is tab › block (section) › field. The filters `tutor/options/attr` and then `tutor/options/extend/attr` can extend it; ecommerce uses the second.
- Field types available in `views/options/field-types/`: checkbox (several variants), checkgroup, color, color_field, color_preset, double_input, editor_full, email, group_fields, group_radio, group_radio_full_3, image_upload_list, info_col, info_row, label, media, number, password, radio, radio_horizontal, radio_horizontal_full, radio_horizontal_image, radio_thumbs_grid, radio_vertical, select, select_number, slider, text, textarea, toggle_matrix, toggle_switch, toggle_switch_button, toggle_switch_button_thumb, upload_full, upload_half, webhook_url.

### Tab: General (`general`)
- **(page block, no label)**
  - **Dashboard Page** (`tutor_dashboard_page_id`) — searchable page select, default 0. Page used for the student and instructor dashboard.
  - **Terms and Conditions Page** (`tutor_toc_page_id`) — page select, default 0. Page used as the Terms and Conditions page.
  - **Privacy Policy** (`ecommerce_privacy_policy`) — page select, default 0. Choose the page for the privacy policy.
- **Others**
  - **Enable Marketplace** (`enable_course_marketplace`) — toggle, default off. Lets multiple instructors sell their courses. It also controls whether the Instructors and Withdraw Requests admin menus appear.
  - **Pagination** (`pagination_per_page`) — integer, default 20. Rows per page in admin lists.
- **Instructor**
  - **Become an Instructor Button** (`enable_become_instructor_btn`) — toggle, default off. Shows the button on the student dashboard.
  - **Allow Instructors to Publish Courses** (`instructor_can_publish_course`) — toggle, default off. Instructors publish directly; when off, admins review first.
  - **Allow Instructors to Trash Courses** (`instructor_can_delete_course`) — toggle, default on. Lets instructors delete their courses.

### Tab: Course (`course`)
- **(course block, no label)**
  - **Course Visibility** (`student_must_login_to_view_course`) — toggle, off. Students must log in to view a course.
  - **Course Content Access** (`course_content_access_for_ia`) — toggle, off. Instructors and admins can view content without enrolling.
  - **Content Summary** (`course_content_summary`) — toggle, on. Shows a content summary on the course details page.
  - **Auto Complete Course on All Lesson Completion** (`auto_course_complete_on_all_lesson_completion`) — toggle, off. Completes the course automatically once all lessons, quizzes and assignments are done.
  - **Course Completion Process** (`course_completion_process`) — vertical radio, default `flexible`. Decides when the "Complete Course" button can be clicked.
    - Flexible: students can complete the course anytime.
    - Strict: all lessons, quizzes and assignments must be completed first.
  - **Course Retake** (`course_retake_feature`) — toggle, off. Students can reset progress and start over.
  - **Course Reset Progress** (`course_reset_progress`) — toggle, off. Students can reset progress before completing the course.
  - **Publish Course Review on Admin's Approval** (`enable_course_review_moderation`) — toggle, off. Reviews are published only after admin approval.
- **Lesson**
  - **WP Editor for Lesson** (`enable_lesson_classic_editor`) — toggle, off. Edit lessons in the classic editor.
  - **Automatically Load Next Course Content.** (`autoload_next_course_content`) — toggle, off. Loads the next item automatically when one finishes. (The label really ends with a period.)
  - **Enable Lesson Comment** (`enable_comment_for_lesson`) — toggle, off. Students can comment on lessons.
- **Quiz**
  - **When time expires** (`quiz_when_time_expires`) — vertical radio, default `auto_abandon`. Action taken when quiz time runs out.
    - Auto Submit (`auto_submit`): current answers are submitted automatically.
    - Auto Abandon (`auto_abandon`): attempts not submitted before time expires are not counted.
  - **Correct Answer Display Time (When Reveal Mode is enabled)** (`quiz_answer_display_time`) — number, default 2. Seconds the correct answer is shown.
  - **Show Quiz Previous Button** (`quiz_previous_button_enabled`) — toggle, on. Shows or hides the previous button on each question.
  - **Final Grade Calculation** (`quiz_grade_method`) — full-width horizontal radio, default `highest_grade`. How the final grade is chosen when several attempts are allowed. Options: Highest Grade, Average Grade, First Attempt, Last Attempt.
- **Video**
  - **Preferred Video Source** (`supported_video_sources`) — vertical checkboxes, field default youtube + vimeo. Which video hosting platforms are enabled. Options: HTML 5 (mp4) `html5`, External URL `external_url`, YouTube `youtube`, Vimeo `vimeo`, Embedded `embedded`, Shortcode `shortcode`.
  - **Use Tutor Player for YouTube** (`disable_default_player_youtube`) — toggle, off. Play YouTube videos in the Tutor player.
  - **Use Tutor Player for Vimeo** (`disable_default_player_vimeo`) — toggle, off. Play Vimeo videos in the Tutor player.

### Tab: Monetization (`monetization`)
Block order after the ecommerce filter runs: Options, Currency, WooCommerce, Revenue Sharing, Fees, Withdraw.

- **Options**
  - **Select eCommerce Engine** (`monetize_by`) — select, field default `free`; activation default is `tutor`. Choose how courses are sold. Changing it forces a page reload.
    - Native `tutor`
    - WooCommerce `wc` (only if WooCommerce is active)
    - Easy Digital Downloads `edd` (only if EDD is active)
    - Disable Monetization `free`
  - **Cart Page** (`tutor_cart_page_id`) — page select. Page used as the cart page.
  - **Checkout Page** (`tutor_checkout_page_id`) — page select. Page used as the checkout page.
- **Currency**
  - **Currency** (`currency_code`) — searchable select, default USD. Shown as "CODE (symbol)", from `ecommerce/currency.php`. Currency for transactions.
  - **Currency Position** (`currency_position`) — select Left/Right, default left. Where the currency symbol goes.
  - **Thousand Separator** (`thousand_separator`) — text, default ",".
  - **Decimal Separator** (`decimal_separator`) — text, default ".".
  - **Number of Decimals** (`number_of_decimals`) — number, default 2.
- **WooCommerce**
  - **Automatically Complete WooCommerce Orders** (`tutor_woocommerce_order_auto_complete`) — toggle, off. Course orders get the "Completed" status automatically.
  - **Auto Redirect to Courses** (`wc_automatic_order_complete_redirect_to_courses`) — toggle, off. After an auto-completed order, the buyer is redirected to their enrolled courses.
  - **Enable Guest Mode** (`enable_guest_course_cart`) — toggle, off. Customers can order without an account.
- **Revenue Sharing**
  - **Enable Revenue Sharing** (`enable_revenue_sharing`) — toggle, off. Shares course sales revenue with course creators. Turning it on reveals the Sharing Percentage field and the Fees and Withdraw blocks.
  - **Sharing Percentage** (`sharing_percentage`) — two ratio inputs. Splits sales revenue between admins and instructors.
    - Instructor Takes (`earning_instructor_commission`), field default 20
    - Admin Takes (`earning_admin_commission`), field default 80
    - Note: the activation defaults in `Tutor::default_options` are the reverse (admin 20, instructor 80).
- **Fees**
  - **Deduct Fees** (`enable_fees_deducting`) — toggle, off. Fees come off the whole sale before the admin/instructor split.
  - **Fee Description** (`fees_name`) — textarea, max 200 characters, default "Maintenance Fees". Explains the deducted fee to instructors.
  - **Fee Amount & Type** (`fee_amount_type`) — grouped fields: `fees_type` select (Percent / Fixed, default fixed) and `fees_amount` number (default 0).
- **Withdraw**
  - **Minimum Withdrawal Amount** (`min_withdraw_amount`) — number, default 80. Instructors must earn at least this to request a withdrawal.
  - **Minimum Days Before Balance is Available** (`minimum_days_for_balance_to_be_available`) — integer, default 7, minimum 1. How long income stays on the platform before it can be withdrawn.
  - **Enable Withdraw Method** (`tutor_withdrawal_methods`) — horizontal checkboxes, default bank transfer. Options: Bank Transfer, E-Check, PayPal.
  - **Bank Instructions** (`tutor_bank_transfer_withdraw_instruction`) — textarea. Bank instructions shown to instructors for withdrawals.

**Monetization sub-tabs** (built by `ecommerce/Settings.php`)
- **Payment Methods** (`ecommerce_payment`) — a React app that stores JSON in `payment_settings`. Details in section 6.
- **Taxes** (`ecommerce_tax`) — a React app that stores JSON in `ecommerce_tax`. Details in section 6.
- **Checkout** (`ecommerce_checkout`), block **Checkout Configuration** ("Customize your checkout process to suit your preferences."):
  - **Enable Coupon Code** (`is_coupon_applicable`) — toggle, on. Users can apply coupon codes at checkout.
  - **Enable "Buy Now" Button** (`is_enable_buy_now`) — toggle, off. Buy a course directly without adding it to the cart.

### Tab: Design (`design`)
- **Appearance**
  - **Learning Mode** (`learning_mode`) — image radio, default `modern`. Options: Modern, Kids, Legacy. Decides how students experience your courses.
  - **Default Theme** (`default_theme`) — image radio, default `system`. Options: Light, Dark, Auto. Default look for learners, who can switch if allowed.
  - **Brand Color** (`brand_color`) — color field, default #3e64de. Main accent color across the platform.
  - **Brand Logo** (`brand_logo`) — two image uploads: Light Mode (`brand_logo_light`) and Dark Mode (`brand_logo_dark`). Logo shown in the Course Builder and frontend dashboard.
- **Course**
  - **Column Per Row** (`courses_col_per_row`) — radio One/Two/Three/Four, default 3. Columns in the course grid.
  - **Courses Per Page** (`courses_per_page`) — integer, default 12. Courses shown per page on the course list.
  - **Course Filter** (`course_archive_filter`) — toggle, off. Shows sorting and filters on the archive; reveals the next field.
  - **Preferred Course Filters** (`supported_course_filters`) — checkboxes, default search + category. Options: Keyword Search, Category, Tag, Difficulty Level, Price Type.
  - **Course Sorting** (`course_archive_filter_sorting`) — toggle, on. Sort by name or creation date, ascending or descending.
- **Layout**
  - **Instructor List Layout** (`instructor_list_layout`) — grouped image radio, default `portrait`. Layout of instructors on the course page.
    - Vertical: Portrait, Cover, Minimal
    - Horizontal: Portrait Horizontal, Minimal Horizontal
  - **Instructor Public Profile Layout** (`public_profile_layout`) — image radio, default `pp-rectangle`. Options: Private `private`, Modern `pp-circle`, Minimal `no-cp`, Classic `pp-rectangle`.
  - **Student Public Profile Layout** (`student_public_profile_layout`) — same options, default `pp-rectangle`.
- **Page Elements**
  - **Header & Footer** (`page_elements`) — toggle matrix. Controls whether the site header and footer appear on the Dashboard and in the Learning Area.
    - Dashboard: `show_dashboard_site_header`, `show_dashboard_site_footer`, both default off.
    - Learning Area: `show_learning_site_header`, `show_learning_site_footer`. Their default is the inverse of the legacy `enable_spotlight_mode` setting.
- **Course Details** — **Page Features** (`course_details_adjustments`) is a group of single toggles. They switch sections of the course details page on or off:

  | Label | Key | Default |
  |---|---|---|
  | Instructor Info | `display_course_instructors` | on |
  | Wishlist | `enable_wishlist` | on |
  | Q&A | `enable_q_and_a_on_course` | on |
  | Author | `enable_course_author` | off |
  | Level | `enable_course_level` | on |
  | Social Share | `enable_course_share` | on |
  | Duration | `enable_course_duration` | on |
  | Total Enrolled | `enable_course_total_enrolled` | on |
  | Update Date | `enable_course_update_date` | on |
  | Progress Bar | `enable_course_progress_bar` | on |
  | Material | `enable_course_material` | on |
  | About | `enable_course_about` | on |
  | Description | `enable_course_description` | on |
  | Benefits | `enable_course_benefits` | on |
  | Requirements | `enable_course_requirements` | on |
  | Target Audience | `enable_course_target_audience` | on |
  | Announcements | `enable_course_announcements` | on |
  | Review | `enable_course_review` | on |

### Tab: Advanced (`advanced`)
- **Course**
  - **Gutenberg Editor** (`enable_gutenberg_course_edit`) — toggle, off. Create courses with the Gutenberg editor.
  - **Hide Course Products on Shop Page** (`hide_course_from_shop_page`) — toggle, off. Hides course products from the WooCommerce shop page.
  - **Course Archive Page** (`course_archive_page`) — page select, defaults to a page titled "Courses". Page that lists all published courses.
  - **Instructor Registration Page** (`instructor_register_page`) — page select.
  - **Student Registration Page** (`student_register_page`) — page select.
  - **YouTube API Key** (`lesson_video_duration_youtube_api_key`) — text. Unlocks extra YouTube features (fetching video duration).
- **Base Permalink** (the description shows a live sample URL)
  - **Course Permalink** (`course_permalink_base`) — default `courses`.
  - **Lesson Permalink** (`lesson_permalink_base`) — default `lessons`.
  - **Quiz Permalink** (`quiz_permalink_base`) — default `quizzes`.
- **Options**
  - **Profile Completion** (`enable_profile_completion`) — toggle, off. Shows a notification bar asking users to complete their profile.
  - **Enable Tutor LMS Login** (`enable_tutor_native_login`) — toggle, on. Uses the Tutor login instead of the WordPress login page.
  - **Erase upon uninstallation** (`delete_on_uninstall`) — toggle, off. Deletes all data when the plugin is uninstalled.
  - **Maintenance Mode** (`enable_tutor_maintenance_mode`) — toggle, off. Visitors see a custom message on the frontend; wp-admin stays available.

### Tab: Legal Consents (`legal_consents`)
- A repeatable list of consent cards stored in `legal_consents` plus the `tutor_legal_consents` table.
- Fields on each card:
  - Enabled toggle
  - **Consent Title** — visible to admins only
  - **Display on** — where it appears: Login, Student Registration, Instructor Registration, Checkout, Subscription, Enrollment
  - **Consent Message** — default "By continuing, you agree to our Terms of Service and Privacy Policy."
  - **Consent Method** — Mandatory Checkbox, Optional Checkbox, or Display Text Only
  - `content_map` — links words in the message to WordPress pages
- Actions: New Consent, Save Changes, Delete Consent.
- Every change is logged to `tutor_legal_consent_logs`. Each user's acceptance is stored in `tutor_user_consents`, and the WP Users list gets a "Consent Logs" column with a View Logs modal.

### Option keys that exist but have no field in the free UI
`course_allow_upload_private_files`, `enable_public_profile`, `email_to_students` (quiz_completed, completed_course), `email_to_instructors` (a_student_enrolled_in_course, a_student_completed_course, a_student_completed_lesson, a_student_placed_question), `email_from_name`, `email_from_address`, `email_footer_text`, `enrollment_expiry_enabled`, `instructor_list_show_filter`, `quiz_negative_mark_type`, `quiz_negative_mark_value`, `membership_only_mode`. The Pro add-ons fill these in.

---

## 2. Course builder (React app, `assets/src/js/v3/entries/course-builder`)

**Basics**
- Entry points: admin `admin.php?page=create-course` and the dashboard `create-course` page.
- Three steps: **Basic**, **Curriculum**, **Additional**.
- Header buttons:
  - Back to Courses, Preview, Course Builder title, Legacy Mode link
  - Save as Draft, Publish / Update / Submit (instructors without publish rights get "Course submitted for review"), Publish Immediately, Schedule, Switch to Draft, Move to Trash
  - Exit with an unsaved-changes prompt
  - Create with AI / Generate with AI (Pro teaser)

### Basic step
**Main column**
- **Title** (`post_title`) — placeholder "ex. Learn Photoshop CS6 from scratch".
- **Course URL** (`post_name`).
- **Description** (`post_content`) — rich text, plus a choice of editor: Classic Editor, Gutenberg, Droip, or Elementor (Divi support also exists in code).

**Course settings tabs**
- **General**
  - **Difficulty Level** (`_tutor_course_level`): All Levels / Beginner / Intermediate / Expert (default beginner).
  - **Public Course** (`_tutor_is_public_course`): "Make This Course Public. No Enrollment Required." Cannot be combined with a paid course.
  - **Q&A** (`_tutor_enable_qa`): "Enable Q&A section for your course".
- **Content Drip** (Pro, Content Drip addon) — `content_drip_type`:
  - Schedule course content by date (`unlock_by_date`)
  - Content available after X days from enrollment (`specific_days`)
  - Course content available sequentially (`unlock_sequentially`)
  - Course content unlocked after finishing prerequisites (`after_finishing_prerequisites`)
  - None
- **Enrollment**
  - Free: **Maximum Student** (`maximum_students`, 0 means unlimited).
  - Pro (Enrollment addon):
    - **Enrollment Expiration** (days, 0 = lifetime)
    - **Course Enrollment Period** with Start Date/Time and an optional End Date/Time (`enrollment_starts_at` / `enrollment_ends_at`)
    - **Pause Enrollment**
- **BuddyPress** (addon) — Enable BuddyPress group activity feeds; BuddyPress Groups multi-select.

**Pricing**
- **Pricing Model** (`_tutor_course_price_type`): Free / Paid. Public courses cannot be paid.
- **Purchase Options** (`tutor_course_selling_option`, needs the Subscription addon): One-time purchase only, Subscription only, Subscription & one-time purchase, Membership only, All.
- Native engine:
  - **Regular Price** (`tutor_course_price`) — must be greater than 0.
  - **Sale Price** (`tutor_course_sale_price`) — must be lower than the regular price.
- WooCommerce engine: **Select product** (an existing WooCommerce product, or create one; `_tutor_course_product_id`).
- EDD engine: **Select product** ("Sell your product, process by EDD").
- **Tax Collection** (shown when per-course tax control is on): Charge tax on one-time purchase (`tutor_tax_on_single`), Charge tax on subscription (`tutor_tax_on_subscription`).

**Sidebar**
- **Visibility**: Public / Password Protected (plus **Password**) / Private. Also shows "Last updated on".
- **Schedule**: date and time, which must be in the future and before enrollment opens.
  - Show coming soon in course list & details page (Pro), with **Coming Soon Thumbnail** and **Preview Course Curriculum**.
  - Saved as "Scheduled for…" or "Scheduled with coming soon".
- **Featured Image** — JPEG, PNG, GIF or WebP.
- **Intro Video** (`_video`):
  - Source: html5 (upload, MP4/WebM), external_url, youtube, vimeo, embedded, shortcode.
  - Stored as `source_video_id`, `source_external_url`, `source_youtube`, `source_vimeo`, `source_embedded`, `source_shortcode`, plus `poster`.
- **Categories** (`course-category` taxonomy).
- **Tags** (`course-tag` taxonomy).
- **Author** (`post_author`, changing it asks for confirmation).
- **Instructors** (co-instructors; Pro, Multi Instructors addon).

### Curriculum step
- **Topic** (post type `topics`): Title and summary. Actions: Edit, Duplicate, Delete. Topics and their items can be dragged to reorder.
- **Add to a topic**:
  - Lesson
  - Quiz
  - Interactive Quiz (H5P, Pro)
  - Assignment (Pro)
  - Content Bank (Pro)
  - Import Quiz (Pro)
  - Meet live lesson (Pro)
  - Zoom live lesson (Pro)
- Content items can also be duplicated.

### Additional step
- **Overview** ("Provide essential course information to attract and inform potential students"):
  - **What Will I Learn?** (`_tutor_course_benefits`)
  - **Target Audience** (`_tutor_course_target_audience`, one per line)
  - **Total Course Duration** in hour(s) and min(s) (`_course_duration`)
  - **Materials Included** (`_tutor_course_material_includes`, one per line)
  - **Requirements/Instructions** (`_tutor_course_requirements`, one per line)
- **Course Prerequisites** (Pro, Prerequisites addon) — pick courses (`_tutor_course_prerequisites_ids`).
- **Attachments** (Pro, Course Attachments addon) — downloadable files (`_tutor_attachments`).
- **Certificate** (Pro) — pick a template (`tutor_course_certificate_template`).
- **Schedule Live Class** (Pro) — Create a Zoom Meeting / Create a Google Meet Link.

### Course meta and storage
- Most course options live in the meta key `_tutor_course_settings`, as an array:
  - `maximum_students`, `enrollment_expiry`
  - `enable_content_drip`, `content_drip_type`
  - `enable_tutor_bp`
  - `course_enrollment_period`, `enrollment_starts_at`, `enrollment_ends_at`, `pause_enrollment`
- Other meta: `enable_coming_soon`, `coming_soon_thumbnail_id`, `enable_curriculum_preview`, `bp_attached_group_ids`, `_tutor_gutenberg_block_data`.
- Post types:
  - `courses`, `lesson`, `topics`, `tutor_quiz`, `tutor_assignments`
  - `tutor_enrolled` (enrollments)
  - `tutor_announcements`
  - `tutor_zoom_meeting`, `tutor-google-meet`

---

## 3. Lesson, quiz, assignment, topic and live classes

### Lesson modal
- **Name** (required).
- **Content** — with a WP Editor button (save the lesson first) and Add H5P Content (Pro).
- **Featured Image**.
- **Video** — same sources as the course intro video.
- **Video Playback Time** — hour / min / sec, stored as `video[runtime]`.
- **Exercise Files** (`tutor_attachments`).
- **Lesson Preview** (Pro, Course Preview addon, `_is_preview`) — guests can view the lesson without enrolling.
- Content Drip (Pro): **Available after days**, **Unlock Date**, or **Prerequisites**, depending on the course's drip type.

### Quiz
**Modal**
- Quiz title, summary, Question Details, and Settings.

**Settings: Quiz scope**
- **Question Order** (`questions_order`): Random `rand` (default), Sorting, Ascending, Descending.
- **Allow multiple attempts** (`limit_attempts_allowed`, plus `attempts_allowed`; 0 = unlimited).
- **Set maximum questions per quiz** (`max_questions_for_answer`, default 10 when on).
- **Pass is required** (`pass_is_required`).

**Settings: Grading**
- **Passing Grade** (%, default 80).
- **Partial marking** (`enable_partial_marking`) — award points for correct sub-answers.
- **Negative marking** (`enable_negative_marking`, with `negative_mark_type` percent/fixed and `negative_mark_value`). The UI field is **Penalty per question** (pts), 0–100.

**Settings: Timing**
- **Set time limit** (`time_limit.time_value` with `time_type`: Sec / Min / Hour / Days / Weeks).
- **Hide countdown timer** (`hide_quiz_time_display`).
- **Auto start quiz** (`quiz_auto_start`), after 2, 5, 7 or 10 seconds (`auto_start_delay`, default 5).

**Settings: Navigation & Display**
- **Layout** (`question_layout_view`): Single Question (default) or Full Page (`question_below_each_other`). The old value `question_pagination` is mapped to Single Question.
- **Show pagination** (`enable_pagination`) with style (`pagination_type`): Shapes (default), Numbers, Radio. Not available in Legacy learning mode.
- **Reveal answers after submission** (`enable_answer_reveal`) for 2, 5, 7 or 10 seconds (`answers_reveal_duration`).
- **Hide "Previous" button**.
- **Hide question number**.

**Settings: Character Limits**
- **Open-Ended/Essay Answer** (default 500).
- **Short Answer** (default 200).

**Other quiz settings**
- Content Drip (Pro): Unlock Date, Prerequisites, Available after days.
- A summary panel: Total questions in pool, Available to answer, Time limit, Passing grade.

**Question-level options**
- Question title, Description (optional), **Answer Explanation**.
- Conditions:
  - **Multiple Correct Answer**
  - **Image Matching** (for matching questions)
  - **Answer Required**
  - **Randomize Choice**
  - **Point For This Question**
  - **Display Points**
- Preview (Option/Alt + P).
- Extra settings for interactive types: `draw_image_threshold_percent`, `puzzle_grid_size`, `enable_puzzle_answer_background`, `coordinates_axis_range`.

**Question types**
- Free:
  - True/False
  - Multiple Choice (single-choice is a variant of it)
  - Open Ended/Essay
  - Fill in the Blanks
  - H5P (needs the Pro H5P addon)
- Pro:
  - Short Answer
  - Matching (image matching is a variant)
  - Image Answering
  - Ordering
  - Image Marking (`draw_image`)
  - Range (`scale`)
  - Pin
  - Graph (`coordinates`)
  - Puzzle
- Image Marking, Range, Pin, Graph and Puzzle are disabled in Legacy mode.
- AI question generation is a Pro teaser.

**Quiz data storage**
- Tables: `tutor_quiz_questions`, `tutor_quiz_question_answers`, `tutor_quiz_attempts`, `tutor_quiz_attempt_answers`.
- Attempt actions include timeout, abandon, instructor feedback, and manual review of answers.

### Assignment (Pro, Assignments addon)
- **Title**, **Content**, **Attachments**.
- **Time Limit** (value plus Weeks / Days / Hours).
- **Set Deadline From Assignment Start Time**.
- **Total Points**, **Minimum Pass Points** (cannot exceed total).
- **File Upload Limit** (0 disables uploads).
- **Maximum File Size Limit** (MB).
- **Allow Assignment Resubmission**, with **Maximum Resubmission Attempts** (1–20).
- Content drip fields, the same as for lessons.

### Topic
- Title (required) and summary. Can be duplicated, deleted and reordered.

### Zoom (Pro)
- **Meeting Name**, **Meeting Summary**
- **Meeting Date** and time
- **Meeting Duration** (min / hr)
- **Timezone**
- **Auto Recording**: none / local / cloud
- **Meeting Password**
- **Meeting Host**

### Google Meet (Pro)
- **Meeting Name**, **Meeting Summary**
- Start date/time and end date/time
- **Timezone**
- **Add enrolled students as attendees**

---

## 4. Frontend dashboard (v4 redesign)

The dashboard lives on the Dashboard page with rewrite slugs. Filters that change the menus: `tutor_dashboard/nav_items`, `tutor_dashboard/instructor_nav_items`, `tutor_student_dashboard_nav`, `tutor_instructor_dashboard_nav`, `tutor_after_instructor_menu_my_courses`, `tutor_dashboard/permalinks`, `tutor_dashboard_account_pages`. Users with both roles get a student/instructor view switch (`tutor_switch_profile`).

### Student menu
- **Home** (`index`)
  - Welcome message, stats cards, Continue Learning, Time Spent modal, Quick Tips.
  - Shown when there are no courses: "Explore Courses".
- **Courses** (`courses`), with tabs:
  - Enrolled Courses
  - Active Courses (`courses/active-courses`)
  - Completed Courses (`courses/completed-courses`)
  - Wishlist (`courses/wishlist`)
  - Quiz Attempts (`courses/my-quiz-attempts`), with an isolated details page per attempt (`attempt_id`)
- **Discussions** (`discussions`) — tabs Q&A and Lesson Comments. Only shown when Q&A or lesson comments are enabled.
- Hidden pages:
  - **Retrieve Password** (`retrieve-password`)
  - **Account** (`account`)

### Instructor menu
- **Home** — sections can be reordered and hidden (`tutor_save_instructor_home_sections_*`):
  - Current Stats: Total Earnings, Total Courses, Total Students, Avg. Rating
  - Earnings Over Time (Revenue / Student chart)
  - Course Completion Rate (Enrolled, Completed, In Progress, Inactive, Cancelled)
  - Top Performing Courses
  - Upcoming Tasks
  - Recent Student Reviews
- **Courses** (`my-courses`)
  - Tabs: Published, Pending, Draft, Schedule.
  - Card actions: Edit, Duplicate, Move to Draft, Publish, Delete, View Course.
  - **New Course** button.
- Hidden pages: **Create Course** and **Create Bundle** (Pro).
- **Announcements** — New Announcement: Select Course, Title, Description. Edit, delete and search.
- **Quiz Attempts** — list plus an isolated review page with instructor feedback.
- **Discussions**.

### Account area (`/account/...`)
- **Profile**
  - Upload Photo / Remove Photo, Edit Cover Photo (profile 200x200, cover 700x430)
  - First Name, Last Name, Username, Phone Number, Skill/Occupation, Display Name, Timezone, Bio
- **Reviews** — the user's own reviews, with edit and delete.
- **Billing** (student view) — Billing Address form and Order History. There are history cards for native, WooCommerce and EDD orders; the invoice button is only a Pro hook.
- **Withdrawals** (instructor view)
  - Available for Withdrawal, Pending Withdrawals, Withdrawal Total, Withdrawal History (with filters)
  - Request Withdrawal modal; the minimum amount is enforced
- **Settings**, with sub-tabs:
  - **Account** ("Name, email, phone number, profiles") — account email, public profile
  - **Security** ("Password, 2FA") — Current, New and Confirm Password; Reset Password modal
  - **Social Accounts** — Facebook, X, Linkedin, Github, Website (`_tutor_profile_*`)
  - **Withdraw** (instructor) — choose a Withdrawal Method and fill its fields
  - **Preferences** ("Sound effects, animations, theme"), stored in user meta `tutor_user_preferences`:
    - Learning Mode: Modern or Kids
    - Theme: Light / Dark / Auto (System Default)
    - Font Size: 60–200%
    - Vision: Normal / Protanopia / Deuteranopia / Deuteranomaly
    - High Contrast
    - Motion Effects: Reduced / Standard / Auto
    - Auto-play next lesson
    - Confetti
    - Reset to Default
- Old v3 URLs are redirected to the new ones (my-profile, reviews, settings, question-answer, purchase_history, wishlist, my-quiz-attempts, enrolled-courses, logout).
- Profile completion bar items: profile photo, social links, bio, and withdraw method (instructors).

### Learning area (`templates/learning-area`)
- Sidebar with the curriculum; lesson content, overview, exercise files and comments; previous/next footer.
- Quiz: attempt view, progress bar, auto-start modal, result modal, attempt details.
- Sub-pages: Course Info, Q&A, Announcements, Reviews (create review modal).

---

## 5. Admin menu (Tutor LMS, capability `manage_tutor_instructor`, position 2)

Group 1
- **Courses** (`tutor`)
  - Tabs: All, Mine, Published, Draft, Pending, Scheduled, Private, Trash.
  - Columns: Title (with Topic/Lesson/Quiz/Assignment counts), Categories, Author, Price/Plan, Date/Publish Date, Status (inline status change).
  - Filters: Category, date, search.
  - Bulk actions: Publish, Pending, Draft, Trash (or Delete Permanently when in Trash).
- **Create Course** (`create-course`) — the React builder.
- **Categories** and **Tags** — taxonomy screens.

Group 2 (only admins see the separator)
- **Orders** — capability `manage_options`; menu badge counts unpaid, incomplete orders.
- **Coupons** — `manage_options`.
- **Students** (`manage_tutor`)
  - Columns: Name, Email, Registration Date, Course Taken, Details.
  - Filters: course, date, search. Bulk: Delete.
- **Announcements**
  - Columns: Date, Announcement, Courses.
  - Create form: course, title, summary, and "Notify all students of your course".
  - Bulk: Delete.
- **Quiz Attempts**
  - Tabs: All, Pass, Fail, Pending.
  - Row actions: Details, Retry, Delete. Bulk: Delete.
  - Filters: course, date.
- **Q&A** — badge shows unanswered questions.
  - Tabs: All, Read, Unread, Important, Archived.
  - Bulk: Delete.
- **Instructors** (only when the marketplace is on)
  - Tabs: All, Approve, Pending, Block.
  - Columns: Name, Email, Total Courses, Commission Rate, Status, Date.
  - Bulk: Approved, Pending, Blocked. Applications can be approved or rejected (the applicant is emailed).
  - **Add New Instructor** form: First Name, Last Name, Username, Email, Phone Number, Password, Retype Password, Bio.
- **Withdraw Requests** (only when the marketplace is on)
  - Tabs: All, Approved, Pending, Rejected.
  - Columns: Request By, Withdraw Method (with details such as Name, A/C Number, Bank Name, IBAN, BIC/SWIFT), Request Date, Amount, Status.
  - Approve or Reject. Rejection reasons: Invalid Payment Details, Invalid Request, Other (with a comment).
- Pro-only empty slots: Content Bank, Subscriptions, Assignments, Enrollments, Reports, Gradebook.

Group 3
- Pro-only slots: Google Classroom, Zoom, Google Meet, H5P, License, What's New.
- **Addons** (`tutor-addons`) — React list (see the table below).
- **Tools** (`tutor-tools`), with tabs:
  - **Status**
    - WordPress environment: Home URL, WP version, multisite, debug mode, language, Site URL, Tutor version, memory limit, WP Cron, external object cache.
    - Server environment: server info, PHP version, post max size, time limit, cURL version, MySQL version, UTC timezone, fsockopen/cURL, DOMDocument, GZip, Multibyte string.
  - **Import/Export** (React)
    - Export: Courses (with lesson / quiz / assignment sub-options), Course Bundles, Content Bank, Settings. Only Settings works in the free version; the rest is Pro.
    - Keep Media Files and Keep User Data (Pro).
    - Import a JSON file; importing settings overwrites the current ones.
    - History.
  - **Tutor Pages** — lists Dashboard, Instructor Registration, Student Registration, Cart and Checkout pages with their status, plus "Re-Generate Tutor Pages".
  - **REST API**
    - Generate an API key and secret (secret is shown once).
    - Per key: User, Permission, Description.
    - Access Token Lifetime and Refresh Token Lifetime in days (0 = never expires).
  - **Settings Log** — history of settings saves.
- **Settings**.
- **Upgrade to Pro** (`tutor-get-pro`, only when Pro is absent).
- Other screens:
  - Welcome page (`?page=tutor&welcome=1`).
  - Setup wizard (`tutor-setup`) — welcome; pick Default Learning Mode (Modern/Kids) and Default Theme (Light/Dark/Auto); optionally import sample courses from a remote JSON.
  - Course list empty state.

**Addons shown in the free plugin (all Pro)**

| Addon | Description (exact) |
|---|---|
| Course Bundle | Group multiple courses to sell together. |
| Subscription | Manage subscription |
| Content Bank (marked New) | Create content once and use it across multiple courses. |
| Social Login | Let users register & login through social networks. |
| Content Drip | Unlock lessons by schedule or when students meet a specific condition. |
| Tutor Multi Instructors | Collaborate and add multiple instructors to a course. |
| Tutor Assignments | Assess student learning with assignments. |
| Tutor Course Preview | Offer free previews of specific lessons before enrollment. |
| Tutor Course Attachments | Add unlimited attachments/ private files to any Tutor course |
| Tutor Google Meet Integration | Host live classes with Google Meet, directly from your lesson page. |
| Tutor Report | Check your course performance through Tutor Report stats. |
| Email | Send automated and customized emails for various Tutor events. |
| Calendar | Enable to let students view all your course events in one place. |
| Notifications | Keep students and instructors notified of course events on their dashboard. |
| Google Classroom Integration | Enable to integrate Tutor LMS with Google Classroom. |
| Tutor Zoom Integration | Connect Tutor LMS with Zoom to host live online classes. |
| Quiz Export/Import | Save time by exporting/importing quiz data with easy options. |
| Enrollment | Enable to manually enroll students in your courses. |
| Tutor Certificate | Enable to award certificates upon course completion. |
| Gradebook | Track student progress with a centralized gradebook. |
| Tutor Prerequisites | Set course prerequisites to guide learning paths effectively. |
| BuddyPress | Boost engagement with social features through BuddyPress for Tutor LMS. |
| WooCommerce Subscriptions | Capture Residual Revenue with Recurring Payments. |
| Paid Memberships Pro | Boost revenue by selling course memberships. |
| Restrict Content Pro | Enable to manage content access through Restrict Content Pro. |
| Weglot | Translate & manage multilingual courses for global reach. |
| WPML | Create multilingual courses, lessons, dashboard and more. |
| H5P | Integrate H5P to add interactivity and engagement to your courses. |

---

## 6. Native eCommerce (monetize_by = `tutor`)

### Orders
- Tables: `tutor_orders`, `tutor_order_items`, `tutor_order_itemmeta`, `tutor_ordermeta`.
- Order statuses: Incomplete, Completed, Cancelled, Trash, Pending.
- Payment statuses: Paid, Unpaid, Failed, Refunded, Partially Refunded, Pending.
- Order types: `single_order`, `subscription`, `renewal`. Tax type: inclusive or exclusive.

**Order list**
- Tabs: All plus each order status.
- Columns: ID, Name, Date, Payment Status, Status, Method (with Trx ID), Total, Action.
- Filters: date, payment status, search.
- Bulk actions: Trash; Mark as paid (Incomplete tab); Mark as unpaid (Completed tab); Delete (Trash tab).

**Order details (React)**
- Items with plan details, Summary (Subtotal, Discount, Coupon, Estimated tax / Incl. tax, Fees, Total Paid, Net payment).
- Payment block showing the gateway.
- **Mark as Paid** — with a note.
- **Refund** — Amount, Reason, "Remove the student from enrollment", "Cancel the subscription".
- **Add discount** — Discount Type (Percentage / Fixed), Discount Value, Discount Reason.
- **Cancel Order** — reason: Customer changed or canceled order, Payment declined, Fraudulent order, Courses unavailable, Other.
- Admin-only comments ("Notes").
- Order activities timeline.
- Student panel: contact info and Billing Address.

### Coupons
- Tables: `tutor_coupons`, `tutor_coupon_applications`, `tutor_coupon_usages`.

**Coupon form (React)**
- **Coupon Info**
  - **Method** (`coupon_type`): Code or Automatic
  - **Title**
  - **Coupon Code** — with a Generate Code button
  - **Coupon status**: Active / Inactive / Trash
- **Discount**
  - **Discount Type**: Percentage or Fixed Amount (`flat`)
  - **Discount Value**
  - **Applies to**: All courses; All bundles; All courses and bundles; All membership plans; Specific courses; Specific bundles; Specific category; Specific membership plans. "Specific" choices open a picker modal.
- **Usage Limitation**
  - "Limit number of times this coupon can be used in total" (`total_usage_limit`)
  - "Limit number of times this coupon can be used by a customer" (`per_user_usage_limit`)
- **Minimum Purchase Requirements**
  - No minimum requirements
  - Minimum purchase amount
  - Minimum quantity of courses
- **Validity**
  - Starts from (date and time)
  - **Set end date** (end date and time; leave blank for no expiry)
- A live preview card.

**Coupon list**
- Statuses: Active, Inactive, Trash, Expired, Scheduled (internal states also include reserved, consumed, cancelled).
- Columns: Name, Discount, Type, Code, Usage, Status.
- Bulk: Active, Inactive, Trash, Delete.

### Cart and checkout
- Cart: tables `tutor_carts` and `tutor_cart_items`. Shows Remove, Subtotal, Tax, Grand total, Proceed to checkout. The Buy Now option skips the cart.
- Checkout:
  - Login, or "Continue as Guest".
  - Billing Address: First Name, Last Name, Email Address, Phone, Country, State, City, Address, Postcode/ZIP (stored with a `billing_` prefix in a customers/billing table).
  - Payment Method radio buttons.
  - "Have a coupon?" box; Sale discount line; Tax line.
  - Terms of Use / Privacy Policy agreement and legal consents.
  - Pay Now / Place Order.
- Result pages: Order Confirmed, or Payment failed with "Back to Checkout".

### Payment gateways
- Built in: **PayPal** (supports subscriptions). Fields:
  - environment (Test / Live)
  - merchant_email
  - client_id, secret_id, webhook_id (secret fields)
  - webhook_url (read-only)
- **Manual payment methods**: any number. Fields: Title (`method_name`), Icon (48x48), Payment Instructions.
- More gateways come from the `tutor_payment_gateways` filter via the "Add New Gateway" modal, which shows install/activate/update status (Pro).
- Other actions: enable/disable each method, drag to reorder, reset to default.

### Tax (Taxes tab)
- **Enable tax rates and calculations** (`enable_tax`).
- **Tax Rates** per country:
  - Either "Apply single tax rate for entire country", or a rate per state/region.
  - EU VAT: **VAT registration type** (One-Stop Shop registration or Micro-business exemption), with per-region VAT rates.
- **Tax Calculation Method** (`is_tax_included_in_price`): Prices inclusive of tax or Prices exclusive of tax.
- **Advanced Settings**:
  - Display tax-inclusive prices site-wide (`show_price_with_tax`)
  - Enable tax configuration per course & membership plan (`enable_individual_tax_control`)
- Stored fields not shown in the UI: `apply_tax_on` (product/checkout), `charge_tax_on_shipping`.

### Subscriptions
- Pro (Subscription addon), but the free plugin already ships the tables: `tutor_subscription_plans`, `tutor_subscription_plan_items`, `tutor_subscriptions`, `tutor_subscriptionmeta`.
- Order meta for plans: enrollment fee, trial fee, plan info, trial order, resubscription order.

### Invoices
- Not in free. Only the hook `tutor_dashboard_invoice_button` exists. The `invoice_from_address` option is sanitized but has no UI.

### WooCommerce and EDD modes
- Courses are linked to a product via `_tutor_course_product_id`.
- Earnings record `process_by`: tutor or woocommerce.

---

## 7. Templates, shortcodes, blocks, widgets, emails, roles, REST

**Shortcodes**
- `[tutor_student_registration_form]`
- `[tutor_instructor_registration_form]`
- `[tutor_dashboard]`
- `[tutor_course]` — attributes: id, exclude_ids, category (IDs or names), orderby, order, count, course_filter=on, column_per_row, and others.
- `[tutor_instructor_list]` — attributes: layout, column_per_row, filter, category_limit, hide_empty_category.
- `[tutor_cart]`, `[tutor_checkout]`
- `[tutor_cart_button]` — attributes: class, title, show_count (`if_has_items`), cart_icon.

**Gutenberg blocks** (block category "tutor")
- `tutor-gutenberg/student-registration`
- `tutor-gutenberg/instructor-registration`
- `tutor-blocks/cart-button` — attributes: showCount, customClass, iconColor, cartIcon, iconSize (20), badgeBgColor (#0c111d), badgeTextColor (#fff); supports margin and padding.

**Widget**
- "Tutor Course" (`tutor_course_widget`): title, id, exclude_ids, category, orderby (ID / title / rand / date / menu_order / post__in), order (DESC / ASC), count.

**Template areas** (theme-overridable)
- single course: entry box, benefits, requirements, target audience, materials, instructors, topics, reviews, tags, social share, enrolled nav, Q&A, announcements, add-to-cart for tutor / WooCommerce / EDD
- loop course cards: price, rating, author, progress, add to cart
- course-filter: Category, Tag, Level, Price (Free/Paid); sort by Course Title (a-z), Course Title (z-a), Release Date (newest first), Release Date (oldest first)
- single lesson, quiz, assignment; video players for each source; password-protected page
- profile, public profile, instructor layouts, login and retrieve password
- ecommerce, email, dashboard, learning-area
- maintenance page, course embed (oEmbed)

**Emails**
- Free sends only order emails, and only through Pro's email list (`tutor_pro/email/list`); there is a queue table `tutor_email_queue`.
- Six emails:
  - Student: New Order Placed ("Your order has been received! 🎉"); Order Status Updated ("Your Order Status Has Been Updated to {order_status}")
  - Instructor: New Order Placed ("A New Student Has Enrolled in Your Course! 🎉"); Order Status Updated
  - Admin: New Order Placed ("A New Order Has Been Placed on Your Platform!"); Order Status Updated
- Placeholders: {user_name}, {order_id}, {order_date}, {order_total}, {order_status}, {email_heading}.
- All other notifications are Pro (Email and Notifications addons).

**Roles and capabilities**
- Role `tutor_instructor` ("Tutor Instructor") gets:
  - `edit_posts`, `edit_published_posts`, `read`, `upload_files`
  - `manage_tutor_instructor`
  - edit / read / delete caps for `tutor_course(s)`, `tutor_lesson(s)`, `tutor_quiz(zes)`, `tutor_question(s)`
  - `publish_tutor_lessons`, `publish_tutor_quizzes`, `publish_tutor_questions`
  - `publish_tutor_courses` only when "Allow Instructors to Publish Courses" is on
- Administrator gets all of the above plus `manage_tutor` and `publish_tutor_courses`, and is also given the instructor role.
- Instructor status (`_tutor_instructor_status`): pending, approved, blocked.

**REST API** (namespace `tutor/v1`, key/secret plus access/refresh tokens)
- `POST /auth/login`, `/auth/refresh`, `/auth/logout`
- `GET /courses`, `/courses/{id}`
- `GET /topics?course_id`
- `GET /lessons?topic_id`
- `GET /course-announcement/{id}`
- `GET /quizzes?topic_id`, `/quizzes/{id}`
- `GET /quiz-question-answer/{id}`
- `GET /quiz-attempt-details/{id}`
- `GET /author-information/{id}`
- `GET /course-rating/{id}`
- `GET /course-contents/{id}`

---

## 8. Instructor features

**Registration**
- `[tutor_instructor_registration_form]` or the Instructor Registration page: First Name, Last Name, User Name, E-Mail, Password, Password confirmation, terms checkbox and legal consents ("Register as instructor").
- A logged-in student can apply with "Become an Instructor" (when enabled). New applications start as `pending`.
- Admin-added instructors start as `approved`. Admins approve or block from the Instructors list, which emails the applicant.

**Earnings**
- Stored in `tutor_earnings`: course price, admin and instructor amounts, commission type, deducted fees, order status, `process_by`.
- Calculated from the revenue-sharing percentages and fees in Monetization settings.

**Withdrawals**
- Stored in `tutor_withdraws`, statuses pending / approved / rejected.
- Methods (user meta `_tutor_withdraw_method_data`):
  - **Bank Transfer** ("Get your payment directly into your bank account"): Account Name (140), Account Number (34), Bank Name (140), IBAN (34), BIC / SWIFT (11). Bank Instructions from settings are shown with it.
  - **E-Check**: Your Physical Address (textarea, 500).
  - **PayPal**: PayPal E-Mail Address (254).
- Rules: minimum amount and a holding period in days.
- Instructors request from Account › Withdrawals; admins approve or reject.

**Instructor dashboard**
- Course management, announcements, quiz attempts with review and feedback, Q&A replies, home analytics.
- Public profile layouts as set in Design.

---

## 9. Other notable features
- **Q&A**: stored as comments, with read / unread / important / archived flags (per asker); can be turned on per course and globally. Lesson comments have replies, edit and delete.
- **Reviews**: comment type `tutor_course_rating`, place rating, admin approval when moderation is on, load more, delete.
- **Wishlist**: user meta `_tutor_course_wishlist`, works via AJAX for guests too (asks for login).
- **Announcements**: post type `tutor_announcements`; course detail section and learning-area sub-page.
- **Certificates**: Pro only. In free there is only a hidden "view certificate" button flag and the builder teaser.
- **Course completion**: flexible/strict rule, auto-complete, retake and reset progress (`tutor_reset_course_progress`). Lessons are marked complete through `_tutor_completed_lesson_id_*`.
- **Enrollment**: free courses enroll directly; enrollment statuses are pending, processing, on-hold, completed, cancelled, refunded, failed. Guest attempts redirect to login.
- **Content security**: a video stream proxy (`Video_Stream`) for HTML5 files with path whitelisting; private-course access handling; a logged-in-only course visibility option.
- **GDPR**: the Legal Consents system (consent tables, logs, user consent records, Users-list column). Delete on uninstall is optional.
- **Maintenance mode** with a custom frontend page.
- **Profile completion** prompts.
- **Course embed**: oEmbed iframe template.
- **Gutenberg / Elementor / Droip / Divi** course editing support.
- **Theme compatibility** layer.
- **Kids, Modern and Legacy** learning modes; dark mode; accessibility preferences.
- **Onboarding tours** (`tutor_complete_tour`); dismissible offer notices.
- **YouTube duration** fetching through the API key; video playback progress sync.
- **Sample course import** (setup wizard).
- **Settings import/export and log**.
- **Scheduler table** `tutor_scheduler`.
- Activation creates the Dashboard, Student Registration and Instructor Registration pages with their shortcodes.

**Mismatches in the source to keep in mind** (if you copy defaults, decide which side to follow)
- Commission defaults: the settings field says instructor 20 / admin 80; activation sets admin 20 / instructor 80.
- `quiz_when_time_expires`: activation default is `autosubmit`, while the field default is `auto_abandon` and the field's own option key is `auto_submit`.
- `monetize_by`: field default `free`, activation default `tutor`.
- `supported_video_sources`: field default youtube + vimeo, activation default all six.

---

## Files relied on
- /tmp/tutor/classes/Options_V2.php
- /tmp/tutor/ecommerce/Settings.php
- /tmp/tutor/ecommerce/OptionKeys.php
- /tmp/tutor/ecommerce/AdminMenu.php
- /tmp/tutor/ecommerce/OrderController.php
- /tmp/tutor/ecommerce/CouponController.php
- /tmp/tutor/ecommerce/EmailController.php
- /tmp/tutor/ecommerce/Ecommerce.php
- /tmp/tutor/models/OrderModel.php
- /tmp/tutor/models/CouponModel.php
- /tmp/tutor/models/WithdrawModel.php
- /tmp/tutor/models/BillingModel.php
- /tmp/tutor/classes/Admin.php
- /tmp/tutor/classes/Addons.php
- /tmp/tutor/classes/Tools_V2.php
- /tmp/tutor/classes/Tutor.php (roles, caps, default options, default pages)
- /tmp/tutor/classes/Config.php
- /tmp/tutor/classes/Utils.php (dashboard menus, video sources, course levels, social fields, tutor pages, editors, profile completion)
- /tmp/tutor/classes/Dashboard.php
- /tmp/tutor/classes/DashboardSectionManager.php
- /tmp/tutor/classes/InstructorMetricsAdapter.php
- /tmp/tutor/classes/UserPreference.php
- /tmp/tutor/classes/Course.php
- /tmp/tutor/classes/Course_List.php
- /tmp/tutor/classes/Students_List.php
- /tmp/tutor/classes/Instructors_List.php
- /tmp/tutor/classes/Withdraw_Requests_List.php
- /tmp/tutor/classes/Quiz_Attempts_List.php
- /tmp/tutor/classes/Question_Answers_List.php
- /tmp/tutor/classes/Announcements.php
- /tmp/tutor/classes/Q_And_A.php
- /tmp/tutor/classes/Reviews.php
- /tmp/tutor/classes/Withdraw.php
- /tmp/tutor/classes/Earnings.php
- /tmp/tutor/classes/Instructor.php
- /tmp/tutor/classes/Shortcode.php
- /tmp/tutor/classes/Gutenberg.php
- /tmp/tutor/classes/Course_Widget.php
- /tmp/tutor/classes/RestAPI.php
- /tmp/tutor/classes/Tutor_Setup.php
- /tmp/tutor/classes/WooCommerce.php
- /tmp/tutor/classes/TutorEDD.php
- /tmp/tutor/GDPR/Controllers/LegalConsent.php
- /tmp/tutor/GDPR/Controllers/UserConsent.php
- /tmp/tutor/views/options/template/legal_consents.php
- /tmp/tutor/views/options/template/tutor_pages.php
- /tmp/tutor/views/pages/*.php
- /tmp/tutor/views/pages/ecommerce/*.php
- /tmp/tutor/views/pages/tools/manage-tokens.php
- /tmp/tutor/views/onboarding.php
- /tmp/tutor/templates/dashboard/** (courses.php, my-courses.php, account/settings.php, registration templates)
- /tmp/tutor/templates/ecommerce/*.php
- /tmp/tutor/templates/course-filter/*.php
- /tmp/tutor/assets/src/blocks/*/block.json
- /tmp/tutor/assets/src/js/v3/entries/course-builder/** (services/course.ts, services/quiz.ts, services/curriculum.ts, components/course-basic/*, pages/CourseBasic.tsx, pages/Additional.tsx, components/curriculum/*, components/modals/LessonModal.tsx, components/modals/AssignmentModal.tsx, components/additional/meeting/*)
- /tmp/tutor/assets/src/js/v3/shared/utils/question-type-registry.ts
- /tmp/tutor/assets/src/js/v3/entries/coupon-details/**
- /tmp/tutor/assets/src/js/v3/entries/order-details/**
- /tmp/tutor/assets/src/js/v3/entries/payment-settings/**
- /tmp/tutor/assets/src/js/v3/entries/tax-settings/**
- /tmp/tutor/assets/src/js/v3/entries/import-export/**

## Not covered in depth
- The per-column markup of the Quiz Attempts and Q&A admin tables (columns are drawn inside the list classes).
- The full currency list in `ecommerce/currency.php`.
- The exact single-course entry-box strings.