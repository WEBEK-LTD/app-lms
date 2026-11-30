# Live classes

A live class is a curriculum item of type `live`: a scheduled session on Zoom,
Google Meet or any other link, placed in a course topic next to lessons,
exams and assignments.

## Data

- Post type `yl_live` (not shown in the WordPress menus). Title = class title,
  content = "What the class covers", author = who made it.
- `_yl_live_start` (post meta): start time, UTC timestamp (sorting and queries).
- `_yl_course_id` (post meta): the course. The curriculum row wins when the
  class is in a course's content (`Live::course_of()`).
- `_yl_live` (post meta array): `timezone` (IANA name the time was typed in),
  `duration` (minutes), `provider` (`zoom` | `meet` | `custom`), `join_url`,
  `recording_url`, `zoom_id`, `zoom_password`, `zoom_auto` (meeting made by
  Yalla LMS), `reminder` (bool).
- `_yl_live_reminded` (post meta array): reminder state for the current start
  time: `for`, `done`, `whatsapp`, `email`, `failed`, `last` (user id).

No new tables; the database version is unchanged.

URL: `/courses/{course}/live/{slug}/`, rendered by the learning page
(`templates/learn/page.php` + `templates/learn/live-item.php`).

## Time zones

The instructor types a date and time in a chosen time zone; it is stored as
UTC (`Schedule::to_utc()`, daylight saving included). Students see the time in
their own time zone (`assets/js/live.js`, `Intl.DateTimeFormat` with
`-u-nu-latn`, so digits are always 0-9). The Yallapp app gets `starts_at`
(ISO 8601 UTC) on curriculum items of type `live`.

## Join window and completion

- "Join" opens `live.join_opens_before_class` minutes before the start
  (default 10; filter `yalla_lms_live_join_window`) and closes at the end.
- The join link is never in the page: the button asks
  `POST /yalla-lms/v1/live/{id}/join`, which checks sign-in, `can_learn` and
  the window, marks the class complete for enrolled students and returns the
  link (opened in a new tab, https only).
- After the class, `POST /yalla-lms/v1/live/{id}/recording` returns the
  recording link and marks the class complete.

## Zoom (Server-to-Server OAuth)

Settings › Zoom & Meet: `live.account_id`, `live.client_id`,
`live.client_secret`, and the meeting defaults
(`live.meeting_defaults_*`). With all three set, "Create the Zoom meeting for
me" is offered.

- Token: `POST https://zoom.us/oauth/token?grant_type=account_credentials&account_id={id}`
  with `Authorization: Basic base64(client_id:client_secret)`; the response
  `{access_token, token_type, expires_in, scope, api_url}` is cached in a
  transient until two minutes before `expires_in`, keyed to the credentials.
- Create: `POST https://api.zoom.us/v2/users/me/meetings` with
  `{topic, type: 2, start_time (UTC, Z), duration, timezone, agenda, settings}`;
  `id`, `join_url` and `password` are kept, `start_url` is not.
- Update: `PATCH /v2/meetings/{id}` when the title or time changes.
- Delete: `DELETE /v2/meetings/{id}` when the class is deleted or stops being a
  Zoom meeting made here.
- Recording: `GET /v2/meetings/{id}/recordings` (`share_url`, else the MP4
  `play_url`). With cloud recording on, `yalla_lms_live_recording` checks 30
  minutes after the end, then hourly, six tries; "Get the recording from Zoom"
  does it on demand.

Required Zoom app scopes: create, update and delete meetings
(`meeting:write:meeting:admin` and the update/delete meeting scopes) and, for
recordings, `cloud_recording:read:list_recording_files:admin`.

The client secret and the access token stay on the server. Zoom's error text
(never a secret) is shown to administrators only.

## Google Meet

Manual link (`https://meet.google.com/...`). The settings hold only an OAuth
credentials upload and a status line, which is not enough to create calendar
events, so Meet links are pasted.

## Reminders (WP-Cron)

`yalla_lms_live_reminder( $session_id, $after_user_id )` fires
`live.remind_students_before_class` minutes before the start (now, when the
class is created later than that). It is rescheduled on every save and
cleared on delete. Each enrolled student gets one message:

1. WhatsApp through Waabek, when `live.reminder_channels` has WhatsApp,
   `notifications.whatsapp_notifications_waabek` and
   `notifications.send_on_whatsapp_live_class_reminder` are on, Waabek has a
   key and the student has a phone;
2. email otherwise (or when WhatsApp fails), when the channels have Email.

Batches of 100 students, one cron event after another. Fires
`yalla_lms_live_reminders_sent( $id, $state )` at the end. "On-site" and
"Push (app)" channels are not sent by this module.

## Course Builder

The Live class button in a topic opens a dialog: a new class (title, date,
time, time zone, length, provider, link or Zoom automatic) or an existing one.
API (teach_yalla_lms; per class: its author, the course team or admins):

- `GET  /yalla-lms/v1/builder/live?s=` list
- `POST /yalla-lms/v1/builder/live` create
- `GET|POST /yalla-lms/v1/builder/live/{id}` read / update
- `GET  /yalla-lms/v1/builder/live-config` Zoom connected, time zones, window

Removing a live item from a topic keeps the class (Yalla Admin › Live Classes).

## Hooks

- `yalla_lms_live_saved( $id )`
- `yalla_lms_live_join_window` (filter, minutes)
- `yalla_lms_live_reminders_sent( $id, $state )`
