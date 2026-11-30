# Brief: Yalla Theme — "Academy" style page mockups

You are producing static HTML mockups (one file per page) for a premium WordPress theme + LMS called **Yalla LMS / Yalla Theme**. Style name: **Academy**. They are design previews, not production code.

## Read first (do not modify these shared files)
- `/home/user/masar-lms-mockups/academy.css` — design tokens and components (panel, pills nav, buttons `.btn.cta/.ghost/.dark/.line`, `.h1 .h2 .eb .chip .tag .card .field .lbl .steps`, footer).
- `/home/user/masar-lms-mockups/academy.js` — renders the shared header (`<div data-hdr="Courses" data-cart="2" data-user="Ahmed"></div>`, placed inside `.panel > .wrap`) and footer (`<div data-foot></div>`).
- Reference pages that define the look, copy their structure and density: `a01-home.html`, `a02-course.html`, `a03-cart.html`, `a04-checkout.html`.

## Page skeleton
```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="academy.css"><style>/* page-specific CSS */</style></head><body>
<div class="panel top"><div class="wrap"><div data-hdr="Courses" data-cart="2"></div> … page title area … </div></div>
<div class="wrap"> … content … </div>
<div data-foot></div>
<script src="academy.js"></script><script src="icons.js"></script></body></html>
```
Pages that are app-like (learning page, exam, sign-in) may skip the footer and use a compact header, but keep the same tokens.

## Rules
- Width 1440px desktop. Use the tokens (`var(--panel)`, `--cta`, `--hi`, `--soft`, `--line`, `--mut` …); no new colours except semantic ok/warn already defined.
- Brand: fictional **Atelier Academy** — a design school (architecture, interiors, photography) in Cairo + online. Prices in EGP (e.g. "EGP 4,450", with "≈ US$91" under big prices). Instructors: Layla Nasser (interiors), Omar Nabil (architecture), Salma Khaled (photography), Mona Ramzy (design writing), Karim Saad. Student: Ahmed Mostafa, ahmed.m@example.com, +20 10 1234 5678.
- Courses: Designing Space (EGP 4,450), Form and Light (EGP 3,990), Street and Architectural Photography (EGP 2,400), Writing About Design (Free), Classical Orders (EGP 2,890), Materials and Finishes (EGP 3,200). Path: Interior Designer (4 courses, EGP 8,900). Products: Model-making Starter Kit (EGP 1,250), The Atelier Sketchbook (EGP 450), Light and Shadow Print Set (EGP 890), Gift card.
- Payments: Paymob (card, wallets), Fawaterak (Fawry/Aman), Kashier (instalments), Stripe, Payoneer, cash on delivery for physical items. Sign-in: email+password, email+code, phone+password, phone+WhatsApp code (codes sent through "Waabek").
- Images: only `img/<name>.webp` from: abstract-geometric-art, agenda-img-4, angular-roof, art-gallery, book-image, botany-flowers, building-exterior, green-staircase, hero-podcast, link-in-bio-image, location, man-in-hat, museum, nurse, parthenon-square, ruins-image, services-subscriber-photo, tourist-and-building, typewriter, windows, woman-splashing-water. Use as `class="photo" style="background-image:url(img/x.webp)"`.
- Icons: `<i data-i="name" data-s="16"></i>` with names from icons.js only (e.g. play, check, lock, clock, users, award, heart, search, chevron-right/down/left/up, arrow-right/left/up-right, video, book-open, user, star, calendar, bell, settings, log-out, shopping-bag, wallet, plus, upload, eye, timer, shield-check, monitor-play, circle-play, clipboard-check, notebook-pen, messages-square, globe, mail, phone, map-pin, smartphone, credit-card, receipt, download, file-text, lightbulb, bookmark, triangle-alert, circle-check, circle-x, key-round, at-sign, history, refresh-cw, trash-2, id-card, badge-check, hourglass, filter, layout-grid, list, store, gift, package, graduation-cap, newspaper, quote, info, x, link, copy, share-2, medal). Unknown names render nothing.
- Real, specific copy. No lorem ipsum, no emoji (a flag emoji in a phone field is OK), no mention of any other company/template name.
- Keep it premium: generous spacing, the dark rounded panel at top, eyebrow (`.eb`) + big `.h2` headings with a grey second half (`<span class="g">`), cards with 22px radius, pill buttons.
- Avoid overlapping elements and text clipping.

## Check your work
Render each page once and look at it:
```
cd /home/user/masar-lms-mockups && THEMES=light node /tmp/claude-0/-home-user/7c0eac5d-a2a2-5642-809d-a19d5d5cc1eb/scratchpad/shot5.js $PWD check <file.html>
```
Output: `check/<name>-light.png` (1440 wide, full page). To view a tall page, downscale first, e.g.
`python3 -c "from PIL import Image;im=Image.open('check/X-light.png');w=900;h=int(im.size[1]*w/1440);im.resize((w,h)).crop((0,0,900,min(h,2600))).save('/tmp/claude-0/-home-user/7c0eac5d-a2a2-5642-809d-a19d5d5cc1eb/scratchpad/X.png')"` then Read that PNG. Fix any overlap/clipping you see, at most one fix pass per page.

## Report
List the files you created with one line each on what the page shows. Nothing else.
