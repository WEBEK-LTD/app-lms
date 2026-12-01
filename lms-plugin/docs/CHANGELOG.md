# Yalla LMS changelog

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
