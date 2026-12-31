# Build pipeline

Builds, signs and delivers each client's apps. Runs on GitHub Actions
([`.github/workflows/build-apps.yml`](../.github/workflows/build-apps.yml)) and
talks to the platform through [`docs/api/pipeline.yaml`](../docs/api/pipeline.yaml).

## How a build runs

1. The client finishes the setup wizard or clicks "Start new build". The
   platform saves a snapshot of the build config and queues the build.
2. The platform starts the workflow at once (with `GITHUB_DISPATCH_TOKEN`), and
   its schedule checks again every hour. Each run takes up to 5 queued
   builds and marks them `building`, with a link to the run. Runs go one at
   a time (asks made while one runs are folded into one waiting run), so 140
   the frequent job asks again when a build has waited 10 minutes and no run
   is going (`lib/builds/ask-again.ts`): a build left over from a full run
   never waits for GitHub's schedule, which often doesn't run.
   142 Each job's matrix holds the builds that make its app (`android`,
   `ios` and `only` in the queue): a build started for the iPhone only runs
   no Android job, and one for Android alone, or without the iPhone app (no
   iOS on its plan, no App Store Connect key), takes no Mac. The report
   (`report.py`) reads the jobs that ran.
   **Custom apps:** a build whose app was given a custom app in Admin ›
   Custom apps carries its slug (`custom_app` in the queue). The jobs then
   build `custom-apps/<slug>/` instead of `mobile/`, with the Flutter version
   in its `custom-app.json` (`scripts/app_code.py`), and every step below is
   the same: the client's identity, icon, signing keys, version and stores.
   Without one (every other build) they build `mobile/` exactly as before.
3. **Android** (Ubuntu), per build:
   - Applies the build config to `mobile/` (`tool/apply_config.dart`) and
     writes the client's launcher icons (`scripts/make_icons.py`). With the
     client's `agconnect-services.json` in the config (36), the build adds
     Huawei's push SDK for phones without Google Play; without it the build
     has nothing from Huawei.
   - Creates the app's upload key on its first build and saves it on the
     platform before building. Every later build reuses that key, and the
     platform never replaces a saved key.
   - 46 Reports the upload key's SHA-256 fingerprint (`scripts/fingerprint.py`,
     `signing` in the status report) for the link files; with the build
     config's `links`, release builds get a verified App Links intent filter
     per link host (`tool/apply_config.dart`).
   - Builds the APK and App Bundle and uploads them, plus the upload key
     (zip) and the store assets (zip: store icons, a feature graphic, the
     client's screenshots and the listing texts), to `files.yallapp.com.tr`.
   - **Pro:** uploads the App Bundle to the Google Play internal track.
   - **Pro, 35:** with the client's Galaxy Store keys, uploads the APK to
     Samsung Galaxy Store and submits it for review
     (`scripts/galaxy_store.py`, Galaxy Store Developer API).
   - **Pro, 36:** with the client's AppGallery Connect API client, uploads
     the APK to Huawei AppGallery and submits it for review
     (`scripts/appgallery.py`, AppGallery Connect Publishing API).
   - **Pro, 42:** with the client's Xiaomi keys, checks the app on Xiaomi
     GetApps and uploads the APK with the 512 px icon and what's new, which
     submits it for review (`scripts/xiaomi_getapps.py`, the Xiaomi developer
     platform's automatic publishing API). A push whose answer is lost isn't
     sent again.
   - These stores get the APK, signed with the app's upload key: an App
     Bundle would need the store to manage the signing key (Xiaomi's API has
     no field for one). A failed upload to any of them leaves the build
     `ready` with a message for the client.
4. **iOS** (macOS), per build, only when the client added an App Store Connect
   key:
   - Registers the App ID (with push when the app has Firebase, and 46
     Associated Domains with the `applinks:` hosts of the build config's
     `links`), and reports the profile's Team ID for the link files.
   - Creates an Apple Distribution certificate once and saves it on the
     platform.
   - Gets an App Store profile, signs and exports the IPA, and uploads it.
   - **Pro:** uploads to TestFlight.
5. A last job sends the final status, the files and a message for the
   client, in plain words. The build is `ready` when the Android app was
   built, also when the iOS app couldn't be (its stage then shows as failed
   and the message says so), and `failed` when the Android app couldn't be
   built. The platform emails the client, and the team when something
   failed (with the run's log, which clients never see).
   151 An iOS job GitHub had no Mac for (cancelled in the queue before any
   step ran) can't report itself: the report job reads the run's jobs
   (`actions: read`) and sends `ios_no_mac_runner`. The client is told it's a
   temporary problem on our side. 314 The platform puts the iPhone app back
   in the queue by itself until a Mac takes it, asking for GitHub's two kinds
   (`xcode-27`, `macos-26`) in turn; the team gets one alert after half a day
   of it. Only taking the builds is one run at a time, so a run that waits
   for a Mac holds no other app's build.
6. A run that's cancelled or crashes before reporting leaves the build
   `building`: after 6 hours without a report the platform treats it as
   stopped, closes it when the client starts a new build, and the team can
   close it from the admin's build queue.

Download links are signed by the platform when it shows them and expire after
15 minutes. `files-host/index.php` checks the signature on `files.yallapp.com.tr`.

## One-time setup

### 1. `files.yallapp.com.tr` on cPanel (host.webek.org)

1. **Domains:** create the subdomain `files.yallapp.com.tr` with its own
   document root, for example `/home/USER/files.yallapp.com.tr`.
2. Create a storage folder **outside** `public_html` and the document root,
   for example `/home/USER/yallapp-files`.
3. **FTP:** enable Pure-FTPd (WHM › FTP Server Selection) with TLS required. Create
   the account with UAPI so its home is the storage folder, not a folder in public_html:
   `uapi --user=CPANEL_USER Ftp add_ftp user=pipeline domain=yallapp.com.tr pass=... homedir=yallapp-files quota=0`
4. Upload `files-host/index.php` and `files-host/.htaccess` to the document
   root.
5. Copy `config.sample.php` to `config.php` there. Fill in:
   - `signing_secret`: the same value as `FILES_SIGNING_SECRET` in Netlify.
     Generate it with `openssl rand -hex 32`.
   - `storage_dir`: the storage folder.
6. **SSL/TLS Status:** run AutoSSL for the subdomain.

### 2. GitHub repository settings

In **Settings › Secrets and variables › Actions**, add these.

**Variables:**

| Name | Value |
|---|---|
| `PLATFORM_API_URL` | `https://yallapp.com.tr/api/v1` |
| `FILES_BASE_URL` | `https://files.yallapp.com.tr` |

**Secrets:**

| Name | Value |
|---|---|
| `BUILD_PIPELINE_TOKEN` | The same value as in Netlify |
| `FILES_FTP_URL` | `ftp://host.webek.org/` (port 21; the upload requires TLS, so nothing travels unencrypted) |
| `FILES_FTP_USER` | The FTP account from step 1 |
| `FILES_FTP_PASSWORD` | Its password |

Until `PLATFORM_API_URL` is set, the scheduled run does nothing. Scheduled
workflows only run on the default branch, so the pipeline starts once this
work is merged.

### 3. Netlify

Set these alongside the platform's other variables (`platform/web/README.md`):

- `FILES_BASE_URL`
- `FILES_SIGNING_SECRET`
- `BUILD_PIPELINE_TOKEN`
- `GITHUB_DISPATCH_TOKEN` (optional): starts builds at once instead of on the
  next 10-minute schedule. Create it in GitHub › Settings › Developer settings ›
  Fine-grained tokens: repository `WEBEK-LTD/app-lms` only, permission
  **Actions: Read and write**, nothing else.

## Store screenshots made from the app (139)

"Make them for me" in App setup › Store listing (on for new apps): Yallapp
takes the store screenshots from the client's app itself, so clients don't
make them.

- **Where:** [`.github/workflows/store-screenshots.yml`](../.github/workflows/store-screenshots.yml),
  a separate Linux workflow (never the macOS minutes, no store keys). The
  platform starts it when a run is queued (`GITHUB_DISPATCH_TOKEN`, the same
  token as builds); its hourly schedule takes the runs otherwise. Its first
  step (`store_screenshots.py pending`, plain Python) asks whether a run is
  waiting; with none, nothing is installed and the job ends in seconds. Netlify
  can't run a browser, and a separate workflow keeps a slow or failed run
  from holding a build, and needs no Flutter, Java or signing.
- **How:** `scripts/store_screenshots.py run` takes the runs waiting
  (`GET /screenshots/queue`), claims each one (the app preview's signed,
  read-only link, published pages, guest mode), and
  `scripts/capture_screens.mjs` opens the app preview (its own web build,
  `/preview-app/`) in Chromium at each store size: Google Play phone
  1080 × 1920, Google Play tablets 1600 × 2560 (sent for 7" and 10"),
  iPhone 6.9" 1320 × 2868 and iPad 13" 2064 × 2752, in each listing
  language, Android's look for Google Play and iOS's for the App Store. The
  screens are the app's main ones for its kind (`lib/app/auto-screenshots.ts`
  `SCREENS`: home, a list, an item, the cart; not the account, which a guest
  sees as the sign-in screen and the preview draws with a note of its own); an item opens the
  first one of its list, read from the app's own request. Each picture is
  made exactly the store size with no alpha and sent back
  (`PUT /screenshots/{id}/shots/{key}`), then the run ends
  (`POST /screenshots/{id}/status`).
- **The listing:** the set is the listing's screenshots, each translation
  its own (`GET /builds/{id}/store`); `store_listing.py` frames them at build
  time only when the owner asked, as it does uploads. The owner can replace
  any one (never overwritten) or remove one.
- **Made again:** a few minutes after a change that shows on them (the look,
  the pages, the languages), only when what shows changed; once a month for
  the content; or with Make again.

## Publishing our plugins and theme (324)

`.github/workflows/plugin-release.yml` (Actions › Publish plugins) builds the
Yallapp plugin, Yalla LMS, the Yalla theme or Yalla Exams from main and sends
it to the platform, where it becomes a release in Admin › App & plugin
versions, as if its zip had been uploaded there. Name the products in the
order they should come out (`yalla_lms,yalla_theme`: the theme's sample
content is in Yalla LMS). Run it only once the owner has said to release:
published, customers' websites are offered the new version on their next
check. "Draft" leaves the last step to the team in the admin.

- The version, what it needs and its change notes come from the product's own
  files (`python3 build/scripts/plugin_release.py check` lists them); a version
  without notes isn't sent.
- What the version needs from the site (a new file it downloads, a new
  address) must be live first: publish the site, then the plugin.
- A version sent again with the same file changes nothing; with another file
  it's refused: raise the version.
- No password: GitHub signs a token for each run, and the platform takes it
  only from this file on main, run by hand on GitHub's own machines
  (`platform/web/src/lib/releases/workflow.ts`). Each release is in the audit
  log with who ran it.

The products whose code isn't public (Yalla Seasons, Yalla Editor, Yalla
Store and the six templates) are published the same way from their own private
repository (326): it has the same workflow, and the platform takes from each
repository its own products only (`RELEASE_SENDERS`).

## What clients do once

Clients who chose "Publish it for me" (dashboard › Publishing) do none of
this themselves: they invite our publishing team email to their accounts,
and the team publishes from the admin's Publishing page.

- **Google Play (Pro):** create the app in Play Console and upload the first
  App Bundle by hand. Google Play doesn't let any tool create an app or make
  its first upload. After that, every build is uploaded automatically.
- **App Store:** create the app in App Store Connect with the bundle ID from
  the setup wizard. Apple doesn't let any tool create apps. Then add an App
  Store Connect API key (App Manager role) in the dashboard. On Starter the key
  is only used to sign the IPA, which the client uploads with Transporter.
- **Samsung Galaxy Store (Pro, optional):** add the app in Seller Portal and
  upload the first APK by hand; the Content Publish API only updates apps that
  are on sale. Then create a service account (Assistance › API Service, the
  Publishing scope) and enter its ID, private key and the app's content ID in
  the dashboard (Publishing › More Android stores).
- **Huawei AppGallery (optional):** add the app in AppGallery Connect with the
  same package name, turn on Push Kit and upload `agconnect-services.json` and
  the app secret in the dashboard (every plan: push on Huawei phones). On Pro,
  submit the first APK by hand, then add a Connect API client (App
  administrator role) for the uploads.
- **Xiaomi GetApps (Pro, optional):** add the app on the Xiaomi developer
  platform and submit the first APK by hand; the automatic publishing API only
  updates apps already there. Then enter the account's email, the API private
  key and Xiaomi's public certificate from its automatic publishing page in
  the dashboard (Publishing › More Android stores).

## Files

| Path | What it does |
|---|---|
| `scripts/platform.py` | Calls the pipeline API |
| `scripts/app_code.py` | Which project a build makes: `mobile/`, or a custom app's `custom-apps/<slug>/` and its Flutter version |
| `scripts/custom_app_preview.sh` | A custom app's live preview for Studio (its web build, into `platform/web/public/custom-apps/<slug>/preview/`); `--check` in CI |
| `scripts/android.sh`, `scripts/ios.sh` | Build, sign and upload one app |
| `scripts/upload.sh` | Uploads files over FTPS and prints their artifact list |
| `scripts/galaxy_store.py` | Uploads the APK to Samsung Galaxy Store and submits it (35) |
| `scripts/appgallery.py` | Uploads the APK to Huawei AppGallery and submits it (36) |
| `scripts/xiaomi_getapps.py` | Uploads the APK to Xiaomi GetApps, which submits it (42) |
| `scripts/report.py` | Sends the final status |
| `scripts/fingerprint.py` | The upload key's SHA-256 fingerprint for the link files (46) |
| `scripts/make_icons.py` | Writes launcher icons from the client's 1024 px icon |
| `scripts/store_assets.py` | Packs the store assets zip: icons, feature graphic, screenshots, listing |
| `scripts/store_listing.py` | 88.2 The listing for fastlane in every language: Google Play's metadata folder, App Store Connect's metadata and screenshots, framed screenshots with captions |
| `scripts/business_store.py` | 65 Yallapp Business: its Firebase options, store listings for fastlane, the listing check |
| `fastlane/Fastfile` | iOS signing, Google Play and TestFlight uploads (fastlane 2.240.1, `Gemfile.lock`); 65 the `business_*` lanes of Yallapp Business's own releases (`.github/workflows/business-release.yml`) |
| `files-host/` | The download gate on `files.yallapp.com.tr` |
| `tests/` | Unit tests: `python3 -m unittest discover build/tests` (the store uploads against a local mock of each store's API) |

Secrets never reach the logs. Passwords are masked, and keys from the
platform are only written to a private temporary folder that is deleted when
the job ends.

## Own runner on our server

The Linux jobs (CI and Android builds) can run on our own server instead of
GitHub's paid minutes; iOS still needs GitHub's macOS runners.
`runner/install.sh` sets runners up on an AlmaLinux 9 x86_64 server, with or
without cPanel and CloudLinux:

- Each runner is a Podman container, close to GitHub's `ubuntu-24.04`
  runners, run by a system service (`yallapp-runner-N`), outside cPanel's
  accounts. Jobs run as an ordinary user inside their container, with sudo
  there only. The containers run under root's Podman rather than rootless:
  CloudLinux turns user namespaces off for everyone, and turning them on
  would widen what every hosting account can reach.
- Each runner runs one job at a time and is capped (default 2 CPU cores and
  4 GB of memory) so the sites on the server keep their share.

The script is one file, so it can be pasted on the server. As root (SSH, or
WHM > Server Configuration > Terminal), save it as `/root/yallapp-runner.sh`
and run:

```sh
RUNNERS=2 CPUS=2 MEMORY=4g bash /root/yallapp-runner.sh
```

It asks for a registration token from the repository's Settings > Actions >
Runners > New self-hosted runner (it lasts an hour and is only needed while
runners register). Then set the repository variable `LINUX_RUNNER` to
`yallapp` (Settings > Secrets and variables > Actions > Variables): every
Linux job moves to our runners. Delete the variable to go back to GitHub's
runners.

Running the script again rebuilds the image and restarts the runners (press
Enter at the token question to keep the saved one). Status and logs:
`systemctl status yallapp-runner-1`, `journalctl -u yallapp-runner-1 -f`.
