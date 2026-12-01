# Yalla LMS 1.3.0: staging checklist

Run this on a staging WordPress site (WordPress 6.0+, PHP 7.4+, HTTPS) with real keys, before the first academy goes live.
Each step lists what to do and what you should see. If a step doesn't match, note the step number and what you saw.

Menus below are in **Yalla Admin** (WordPress admin › Yalla LMS) unless they say WordPress.

## 0. Prepare

- [ ] A staging site with HTTPS and outgoing internet access (the site calls yallapp.com.tr, waabek.com, zoom.us and the payment gateway).
- [ ] WordPress › Settings › General: the site's time zone is set (live classes and reminders use it).
- [ ] WP-Cron runs (or a real cron calls `wp-cron.php` every few minutes): reminders depend on it.
- [ ] One test student account with a real email and a WhatsApp number you can read.

## 1. Install and activate

1. Install the **Yallapp** plugin, then upload **yalla-lms-1.3.0.zip** (WordPress › Plugins › Add New › Upload) and activate it.
   - Expected: Yalla LMS asks for an activation code; the rest of Yalla Admin is locked.
2. In the Yallapp dashboard, open **Dashboard › License** and copy the `YLMS-` code. In Yalla Admin › Settings › **License**, paste it and activate.
   - Expected: status **Active**, with "Included in plan" or "Add-on" as its source. Yalla Admin opens fully.
3. Optional: upload **yalla-theme-1.2.0.zip** (WordPress › Appearance › Themes › Add New › Upload) and activate it.
   - Expected: the home page shows the Academy style; Appearance › Customize › *Yalla theme* switches Academy/Noir and light/dark.

## 1b. Links

1. WordPress › Settings › Permalinks: if it is on **Plain**, Yalla Admin shows a notice with *Use Post name links*.
   - Expected: lessons, exams and the student dashboard open with either setting; after the button, course links look like `/courses/your-course/`.

## 2. Updates

1. WordPress › Dashboard › Updates › *Check again*.
   - Expected: no newer Yalla LMS listed (1.3.0 is the latest). No PHP errors.
2. Later, when Yallapp publishes a newer version: the same screen offers it, and *View version details* shows the changelog.

## 3. A course with a protected video and an exam, in the app

1. Settings › **Content Protection**: watermark on, with name and phone.
2. Courses › New course: title, paid or free, one topic.
   - Add a **lesson** with an uploaded MP4 video (not YouTube) and a PDF exercise file.
   - Add an **exam** (Add item › Exam › Add and build) with at least one single-choice and one true/false question. Publish.
3. Enrol the test student (free course: open the course page and enrol; paid: step 5).
4. On the website, as the student, open the lesson.
   - Expected: the video plays with the moving watermark (name and phone); the PDF opens in the viewer with the student's details stamped on the pages; a copied video link doesn't play in another browser (403).
5. In the **Yallapp app**, sign in as the student.
   - Expected: the course is in My courses; the lesson's video plays; the PDF opens; the exam opens in the app (choice questions) and the result shows after submitting; progress on the website matches the app.

## 4. WhatsApp through Waabek

1. Settings › **Login & Registration**: paste the Waabek API key, turn on the phone (WhatsApp code) method, then *Send test code* to your number.
   - Expected: the code arrives on WhatsApp within a minute.
2. Settings › **Login & Registration** › *Sending Number*: pick the WhatsApp number that should send the codes, and save.
   - Expected: the list shows your Waabek numbers with their state (connected or not); the next code comes from the chosen number.
3. Sign out, then sign in at `/sign-in/` with the phone number and the WhatsApp code.
   - Expected: you're signed in; a wrong code is refused with a clear message.
4. On the sign-in page, choose another country in the list (for example Türkiye) and enter a number from that country, or type a number starting with +.
   - Expected: the code goes to that number with its own country code, not the default one.
5. Settings › **Notifications**: WhatsApp on, "Exam result" on. Take the exam as the student.
   - Expected: a WhatsApp message with the score and a link to the result, then the email.

## 5. A real purchase (WooCommerce)

1. Install **WooCommerce** and the **Paymob** or **Kashier** WooCommerce plugin, in its test mode, with its test keys (the keys stay in that plugin, not in Yalla LMS).
2. Make the course paid (price 100, sale 80) and save.
   - Expected: WooCommerce › Products has a matching virtual product at 80.
3. As a second test student, open the course page and click **Buy now**, then pay with the gateway's test card.
   - Expected: the order becomes *Processing* or *Completed*; the student is enrolled (the course page says *Continue course*); a "Payment received" WhatsApp and the order email arrive; the order is listed in the student's Dashboard › Orders and in the Yallapp app.
4. Refund the order in WooCommerce (full refund).
   - Expected: the student loses access (lessons say *Enrol*), and the course is gone from My courses in the app. Access the student had from another order or from an admin stays.

## 6. Zoom live class

1. In the Zoom Marketplace, create a **Server-to-Server OAuth** app with the scopes to create meetings and read recordings. Copy the Account ID, Client ID and Client Secret into Settings › **Zoom & Meet**.
   - Expected: the settings save without an error. (There is no live test button for Zoom: step 2 is the test. If the keys are wrong, creating the class shows Zoom's error message.)
2. Live Classes › New: a class 20 minutes from now, provider Zoom, "Create the Zoom meeting" on, add to the course, reminder on.
   - Expected: a Zoom meeting appears in your Zoom account with the same time and passcode.
3. As the student, open the class page.
   - Expected: the start time in the student's own time zone and a countdown. *Join* turns on 10 minutes before the start (Settings › Zoom & Meet › *Join Button Opens Before Class*). A WhatsApp reminder arrives at the reminder time (or an email if there's no phone).
4. Join, hold the meeting for a few minutes with cloud recording on, then end it.
   - Expected: after Zoom finishes processing, *Get the recording from Zoom* (on the class) fills the recording link, and the student sees *Watch the recording*.

## 7. Templates (Yalla theme)

1. Appearance › **Yalla Templates**: preview two templates (screenshots and *Live on your site*), then import one in Arabic.
   - Expected: the home page, menus, courses, articles and photos match the preview. Your own pages and posts are untouched.
2. Import a second template (it asks to replace the first), then *Remove template content* with *also restore my earlier design*.
   - Expected: the site is back to how it was before the first import.

## 8. Sign in with Google, Facebook or Apple

1. Create the app in each provider's developer console, using the redirect address shown under Settings › **Login & Registration** › Social login. Paste the keys there.
   - Expected: the buttons appear on the sign-in card; signing in creates the account (or matches it by email) and opens the dashboard. Apple needs the site on HTTPS.
2. Settings › Login & Registration › Security: turn on reCAPTCHA or Turnstile with your keys.
   - Expected: sign-in, codes and sign-up work only after the check.

## 9. Marketplace and memberships

1. Settings › **General** › Marketplace: on, with the commission you choose and the withdrawal methods you accept. As an instructor, sell a course through a real test order.
   - Expected: the instructor's Dashboard › Earnings shows the earning (after the holding period); a withdrawal request appears in Yalla Admin › Withdrawals; approving and paying it sends WhatsApp and email.
2. Yalla Admin › **Memberships**: create a plan with your price. Buy it as a student.
   - Expected: the plan's courses open; a renewal order and WhatsApp reminder arrive before the end date (or WooCommerce Subscriptions renews it if installed).

## 10. Notifications and integrations

1. As a student, open the bell in the dashboard; on Dashboard › Notifications, turn on browser notifications in Chrome or Firefox.
   - Expected: enrolment, results and certificates show in the bell and as browser notifications.
2. Settings › **Integrations**: paste the keys you use (Mailchimp, ActiveCampaign, Slack, Google Sheets) and press *Test the connection* on each.
   - Expected: a success line on each card; new sign-ups or enrolments reach the service within a few minutes (it runs on WP-Cron).
3. Settings › **Zoom & Meet**: upload the Google OAuth client file, *Connect Google account*, then create a live class with "Create the Meet meeting".
   - Expected: the event and Meet link appear in your Google Calendar.

## Report

For each failed step: the step number, what you expected, what you saw, and a screenshot. Also send WordPress › Tools › Site Health › Info (copy to clipboard) and the last lines of `wp-content/debug.log` if `WP_DEBUG_LOG` is on. Never send keys or codes in the report.
