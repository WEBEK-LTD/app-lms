# Content protection

Settings: **Yalla Admin › Settings › Content protection**.

## What students see

| Content | Watermark | Other protection |
|---|---|---|
| Uploaded video | Moving and tiled overlay, kept in full screen | Yalla player (no download, no right-click, no picture-in-picture). Expiring link tied to the student; it renews by itself mid-lesson. |
| YouTube / Vimeo | Overlay on top of the frame | The address is sealed and not in the page source. Title, share and logo links are covered. Full screen keeps the mark. |
| Bunny Stream | Overlay | Token-signed embed that expires with the link lifetime. |
| PDF | Stamped on every page on the server, plus a footer line, plus a moving label in the viewer | Protected viewer that draws pages only: nothing to select or copy. Download only if allowed, and the downloaded file is stamped too. |
| Image | Burned into the image on the server, plus a moving label | Expiring link, no dragging or saving. |
| Lesson text | Overlay (when "Lesson text" is ticked) | No copy, no selection. |

Every mark includes a trace code such as `ID 5-2B1IK0`. It is signed, so it can't be made up, and it maps back to the student. When **Hide the student's ID in file data** is on, the same code is also written into the PDF information and into the image metadata.

## Browser guards

These guards can't block screenshots completely, but they make capture harder, and anything captured still carries the student's mark.

- **Window loses focus:** the content is blurred and videos pause.
- **Screenshot shortcuts:** content is hidden for about 2 seconds, and the clipboard is cleared after Print Screen. This covers Print Screen, ⌘⇧3/4/5 on Mac and Win+Shift+S on Windows.
- **Printing:** blocked, and the printed page shows only a notice.
- **Copying:** copying and right-click are blocked.
- **Developer tools:** videos pause and the content is hidden while docked developer tools are open.
- **Tampering:** if a mark is removed or hidden, it comes straight back. After three attempts the block locks and the attempt is logged.

Admins and Yalla LMS managers don't get the guards (they still see the mark).

## Devices

- **Active devices per student** (default 2).
- When the limit is reached, either sign out the oldest device or block the new sign-in.
- A signed-out device is told why on the sign-in page.
- Signing in again from the same browser does not count twice.
- **Shared-account alert:** the admin is emailed (at most once a day per student) when a student signs in from 4 or more networks in 24 hours, or hits the device limit 3 times. The alert is also logged.

## Protected storage

Use **Media › Protect with Yalla LMS** (a bulk action, or the checkbox on a file) to move a file to `uploads/yalla-protected/<random>/`. After that, the file's links only work through signed links.

- **Apache / LiteSpeed:** protected by the generated `.htaccess` file.
- **IIS:** protected by `web.config`.
- **Nginx:** add this rule to the server block:

  ```nginx
  location ^~ /wp-content/uploads/yalla-protected/ { deny all; return 403; }
  ```

- **Big video libraries:** add this line to `wp-config.php` so Apache serves the files directly, or use `'nginx'` together with an internal location:

  ```php
  define( 'YALLA_LMS_SENDFILE', 'apache' );
  ```

## For templates and developers

- Shortcodes:
  - `[yalla_video id|url|bunny]`
  - `[yalla_pdf id]`
  - `[yalla_image id size]`
  - `[yalla_file id]`
  - `[yalla_protect]…[/yalla_protect]`
- PHP: `yalla_lms()->protection()->render_video( $args )`, plus the matching render functions for the other blocks.
- Filters:
  - `yalla_lms_can_open_file` (enrolment checks)
  - `yalla_lms_can_sign_in`
  - `yalla_lms_watermark_parts`
  - `yalla_lms_device_limit_applies`
- Actions:
  - `yalla_lms_protection_event`
  - `yalla_lms_shared_account_suspected`
  - `yalla_lms_device_signed_out`
