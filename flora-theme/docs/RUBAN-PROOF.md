# Ruban — proof

Each stage adds its section here: what was checked, the side-by-side
pictures in `docs/screens/ruban/` (the approved picture on the left, the
build on the right), and what still differs from the pictures.

## Stage 1: the send sentence, its trays, the count and the rail

Local site, Herbier demo content, Ruban active, 21 December 2026 (same-day
cutoff 15:00). Intent for the pictures: Nadia · I love you · Guéliz · today
13:00–16:00.

### Pictures

- `screens/ruban/stage1-hero-en.jpg`: the strip, the header with the send
  chip, the sentence with the day tray open, the seal and the stage.
- `screens/ruban/stage1-ribbon-en.jpg`: the same with the page ribbon drawn
  from the stage's bow to the rail.
- `screens/ruban/stage1-today-en.jpg`: "122 can reach Nadia today", the
  countdown, and the leaf cards with the first one in its hover state.
- `screens/ruban/stage1-phones.jpg`: the phone top of page (EN), the time
  sheet (EN) and the Arabic sentence, beside the approved phones.

### `YFRibbon.check()` on the home page

| Width | Language | Answers | Result |
|---|---|---|---|
| 1440 | EN | Nadia · I love you · Guéliz · today 13–16 | `[]` |
| 1440 | FR | the same | `[]` |
| 1440 | AR | نادية · أحبك · جليز · اليوم 13–16 | `[]` |
| 1024 | EN | Nadia · I love you · Guéliz · today 13–16 | `[]` |
| 1024 | FR | the same | `[]` |
| 1024 | AR | نادية · أحبك · جليز · اليوم 13–16 | `[]` |
| 1440, 1024 | EN, AR | none (empty sentence) | `[]` |

The route leaves the stage's bow, drops through the gap between the gift
card and the label (its own anchors at 1024), sweeps across to the left
gutter, and runs down it past the "Arrives today" kicker, the title and the
rail (anchors `main:1`–`main:8`).

### Other checks

- The sentence filled by clicking, in EN (desktop) and AR (phone): each
  answer opens the next blank. The count, the seal's words, the button, the
  rail's title and kicker, the send chip and the send bar follow. Esc
  returns focus to the ribbon.
- The checkout is pre-filled from the answers: the recipient's first name,
  the area (country, city and area), the day and the slot. The moment's
  card lines are open. Order #3362 was placed from the sentence and
  carries `_yf_zone`, `_yallapp_delivery_date`, the slot and the recipient.
- The send dialog on the shop page opens from the header chip and from the
  phone send bar. The tray works inside it.
- Adding from a card: the cut-out flies to the bag and the count bumps.
- No PHP notices while sweeping 13 page types in EN, FR and AR.
- No horizontal overflow at 360, 390 or 1440 (EN, AR).
- `php -l`, `node --check`, the DOM-sink check (on `assets/js` and
  `assets/ruban/js`) and `bin/build-zip.sh` pass.

### What differs from the pictures

- **The hero product is the shop's own:** the best seller that matches the
  answers and arrives soonest. For "I love you" in the demo, that is the
  chocolate tower, not the pink-rose hatbox of the mock-up. The satin band
  and its bow are drawn across any product's lower third. They are not
  fitted to one hatbox.
- **The count and the slots are live:** 122 gifts, not the picture's 64. At
  night every slot of the day is still open, so the tray shows four today
  slots, tomorrow and "Another day". The next special day (Valentine's Day)
  is beyond the 45 days the shop takes orders for, so it is not offered.
- **Not built yet:**
  - the gift card under the hero shows only when there is a moment or a
    name;
  - the phone smart banner (stage 3);
  - moments, tags and the sections below the rail (stages 2–3);
  - the footer, which is still Atelier's (stage 3).
- **The festive snow of 20–31 December** runs on top, as RUBAN.md §9 asks.
  It is visible in the pictures.

## Stage 2: moments and the card, tags, flash band and offers, best sellers, all products

Local site, Herbier demo content, Ruban active, 21 December 2026. Intent for
the pictures: Nadia · I love you · Guéliz · today 13:00–16:00.

### Pictures

- `screens/ruban/stage2-moments-en.jpg`: moments with their real counts,
  and the card that types the moment's first line, beside the picture.
- `screens/ruban/stage2-tags-en.jpg`: eight collection tags hanging from the
  ribbon line. Each tag shows the category's own thumbnail when the owner
  set one. Otherwise it shows the product that best fits its collection: a
  title that holds the collection's words first, then one found in no other
  tag, then the fewest categories, then sales. This was checked on the
  193-product import and on its 80-product subset.
- `screens/ruban/stage2-flash-offers-en.jpg`: the satin band and the offer
  cards. The demo's flash sale ended on 18 December, so the band carries the
  strongest active offer, and the countdown and sale cards are hidden, as
  RUBAN.md §6.11 asks.
- `screens/ruban/stage2-flash-live-en.jpg`, `stage2-flash-live-ar.jpg` and
  `stage2-flash-live-en-1024.jpg`: the band with a running sale. For these
  captures the demo sale's end was moved to 24 December, then the stored
  campaign was put back exactly as it was (the option compares equal byte
  for byte). The band shows the sale's name, discount, designs and end, the
  countdown and the four sale cards with rosettes. No `&amp;` appears in its
  text in EN, FR or AR.
- `screens/ruban/stage2-best-en.jpg`: the hatbox podium and ranks 4–9.
- `screens/ruban/stage2-shop-en.jpg`: "All 193 gifts", the chips, the leaf
  grid and the pull tab.
- `screens/ruban/stage2-ar-moments-tags.jpg`: moments, the card and the tags
  in Arabic.
- `screens/ruban/stage2-phones-en-ar.jpg`: the five sections on a phone, in
  EN (top) and AR (bottom). The fixed send bar shows over each capture.

### `YFRibbon.check()` on the home page (all sections)

| Width | Language | Answers | Result |
|---|---|---|---|
| 1440 | EN, FR, AR | Nadia · I love you · Guéliz · today 13–16 | `[]` |
| 1440 | EN, FR, AR | Nadia · Happy birthday · Guéliz · today 13–16 | `[]` |
| 1440 | EN, FR, AR | none | `[]` |
| 1024 | EN, FR, AR | I love you, Happy birthday, none | `[]` |
| 1280, 1180, 1100, 1081, 900 | EN, FR, AR | I love you, Happy birthday | `[]` |

The route runs:

1. from the stage's bow through the gap between the card and the label
   (`main:1–4`);
2. down the left gutter of the rail (`main:5–8`);
3. in a loop above moments, then down between its two columns (`main:10–17`);
4. out to the right and back across as the tags' line (`main:20–29`);
5. behind the flash band (`main:30–39`);
6. in at the right of best sellers and down the shop's right gutter, ending
   at the pull tab (`main:40–59`).

Between 1081 and 1280 the gift card and the label are narrower, so that the
gap stays clear. Hidden screen-reader words carry `data-rb-ignore`.

#### Width sweep

The intent is Nadia · I love you · Guéliz · today 13–16. At each width the
whole page is scrolled, then `check()` runs on the home's ribbon root. The
widths are 1440 → 1024 in 20 px steps, plus 1366, 1280 and 1180, then
900 → 768 in 20 px steps, then 430 → 360 in 10 px steps (39 widths).

| Widths | EN | FR | AR | Horizontal overflow |
|---|---|---|---|---|
| 1440, 1420, 1400 … 1040, 1024, 1366, 1280, 1180 | `[]` | `[]` | `[]` | 0 |
| 900, 880, 860, 840, 820, 800, 780 | `[]` | `[]` | `[]` | 0 |
| 430, 420, 410, 400, 390, 380, 370, 360 | `[]` | `[]` | `[]` | 0 (no back ribbon below 768) |

Fixes from the first sweep:

- **1281–1439:** the ribbon crossed the product label at 1300–1400. These
  widths now use the ≤1280 two-column proportions, a 220 px card and label,
  and gap anchors that follow the middle of the stage.
- **FR, 1200–1220:** "Prompt rétablissement · 57" ran past its column into
  the ribbon. When a moment's words need two lines, its label now drops
  under them, and the arrow sits at the row's end, out of the flow.
- **EN, 860:** the tags heading crossed once in the first sweep. It did not
  happen again in the two later full sweeps, and no change touched the tags.
  It is most likely a timing artefact of the capture (fonts or the tags'
  sway mid-measure), but this is not proven.
- **Tablet widths:** four offers now sit two by two between 768 and 1140,
  instead of three and one.

### Other checks

- The card flow:
  - a moment chosen in the list ties the sentence's answer;
  - the card types the moment's line in the chosen language;
  - "Use this card" stores it in the send intent, and the checkout's card
    message, preview and counter are filled in.
- The shop:
  - the chips filter (category 117, under 400 MAD 39, pink 17), and the
    sorts work;
  - the pull tab loads 10 → 34 → 58 by click and by drag;
  - changing the area in the sentence refetches the grid;
  - the chips say the chosen slot ("Today 13–16").
- The tags hang from the ribbon on strings and sway. Without the ribbon
  (phones), they hang on CSS strings.
- No PHP notices; no horizontal overflow at 360, 390 or 1440.
- Phones (≤600): only the send bar floats. The back-to-top circle is gone,
  and the seasonal animation's pause is an item in the menu ("Pause
  animation" / "Play animation", `aria-pressed`) instead of a floating
  circle. It was tested in EN and AR.
- `php -l`, `node --check`, the DOM-sink check and `bin/build-zip.sh` pass.
- Reduced motion: every section shows its final state.

### What differs from the pictures

- **Best sellers:** WooCommerce's `total_sales` counts all time, so the title
  says "The most sent", not "this month". In the demo, only three products
  have sales, so the podium holds them (a Ferrero box, satin roses and a
  chocolate tower), and ranks 4–9 come from the best-sellers category's own
  order.
- **Flash band:** no flash sale is running (the demo's ended on 18 December),
  so by default the band shows the strongest offer (the offers-only state).
  The running-sale state is in the `stage2-flash-live-*` pictures.
- **Shop:**
  - "Arrives soonest" orders by earliest slot, then by the best-seller
    ranking (sales, the "best sellers" category, menu order), never by
    price. In the demo, the three products with sales lead (satin roses, a
    Ferrero box, a chocolate tower), then flowers. Ferrero's sales come from
    free gift lines, which the integration branch stops counting;
  - once the visitor has chosen a day and an occasion, the "today" chip
    takes the send pill's scope: "Love · Today in Guéliz · 122" beside
    "122 gifts can make it". It follows each new answer;
  - the category chips are the shop's own largest content categories;
  - the "Filters" pill isn't there, because the chips are always visible
    and scroll sideways on phones.
- **Counts and prices are live:** Birthday is "from 99 MAD" in the demo, not
  the picture's 89.
- **Not built yet:**
  - the footer is still Atelier's (stage 3);
  - the reviews and app sections (stage 3).

## Stage 3: reviews, the app, the light footer, phones and RTL

### Sample data (this local site only)

The live sections show only the shop's real data, and the demo import adds
none. For these pictures the local test site holds **samples**:

- four shop-entered reviews and one WooCommerce review from a verified buyer.
  Every sample text starts with "[Sample]", "[Exemple]" or "[مثال]";
- two test store links (App Store and Google Play) that lead nowhere real.

They are not part of the theme, the demo import or any commit.

### Pictures

- `screens/ruban/stage3-reviews-en.jpg`, `stage3-reviews-ar.jpg`: the
  summary and the deck.
  - **The summary:** the average and stars, the 5★…1★ bars computed from the
    ratings, and the source chips with their counts.
  - **The verified line:** "from verified orders" appears only when every
    rated review is a verified order. Otherwise it reads "from N reviews".
  - **The deck:** fanned note cards, the front one tied by the second run's
    bow, "Bought …" with the product's cut-out, and "Verified order" only for
    verified buyers.
- `stage3-app-en.jpg`, `stage3-app-ar.jpg`: the app panel.
  - The owner's title (default "Send flowers *from your phone*"). The lead
    and the perks are empty, so they are hidden.
  - The store buttons are text buttons (no official badge is uploaded).
  - The QR card points to the `/app` smart link.
  - The phone, tilted 7°, shows the sentence with the visitor's current
    answers and the real count, wrapped by the front ribbon, whose bow ties
    once the wrap has unspooled.
  - The notification is empty by default, so it is hidden.
- `stage3-footer-en.jpg`, `stage3-footer-ar.jpg`: the light footer.
  - The bow sits at the top centre, over the site's name in large type, with
    the second word in apricot italic. In Arabic, a Latin name keeps the Latin
    serif.
  - Then the newsletter, the menu columns (a long menu flows in two), the
    legal links, the switchers and the payment methods. The payment methods
    are WooCommerce's enabled gateways; locally that is only "Cash on
    delivery".
  - There is no dark block left on the page.
- `stage3-phones-en-ar.jpg`: reviews (the deck swipes) and the app (store
  buttons, mini phone, no QR) in EN and AR, then the footer on a phone. The
  fixed send bar shows over each capture.
- `stage3-admin-hint.jpg`: what a manager sees where a hidden section would
  be: a dashed card that only users who can manage options see, linking to
  the right screen. There is one for reviews and one for the app. Visitors
  see nothing.

### `YFRibbon.check()`, whole home page

The intent is Nadia · I love you · Guéliz · today 13–16. The same widths
are checked as in stage 2, plus 768 (40 widths).

| Widths | EN | FR | AR | Overflow |
|---|---|---|---|---|
| 1440 → 1024 (every 20 px), 1366, 1280, 1180 | `[]` | `[]` | `[]` | 0 |
| 900 → 780 (every 20 px), 768 | `[]` | `[]` | `[]` | 0 |
| 430 → 360 (every 10 px) | `[]` | `[]` | `[]` | 0 |

New runs:

- `rev`: in from the start edge above reviews, ending at the front card's
  bow (`data-rb-after="rev"`).
- `app`: down the start side of the app panel, ending at the bottom centre,
  over the footer's bow.
- `phone`: the front wrap round the phone, in its own root.

Fixed on the way:

- **768:** two crossings in the moments list. The one-column layout now
  keeps a 56 px start lane for the ribbon.
- **Phones:** the core app smart banner now sits at the top on Ruban, clear
  of the send bar.

### Other checks

- **Hidden states:** with no review and no store link, visitors see neither
  section, and managers see the two hints.
- **The smart banner:** with it on and a store link set, it shows on phones
  after the first screen, can be dismissed, and stays dismissed.
- **The deck:** arrows, dots, drag and swipe shuffle it, and the live line
  reads "Review 2 of 5" (FR "Avis 2 sur 5").
- **Checks:** `php -l`, `node --check`, the DOM-sink check (0) and
  `bin/build-zip.sh` pass. There are no PHP notices in EN, FR or AR.

### What differs from the pictures

- The review notes and the app's texts in the approved pictures are samples.
  The live sections use only the shop's own words.
- The app section has no perks until the owner adds them in Flora Admin ›
  App, and no notification until one is written in Design › Ruban.

## Stage 5: Design › Ruban, without WooCommerce, and the full proof (§14)

The builders' sections (`flora-rb-<type>`, Yalla Editor and Elementor) are
the pages session's part of stage 5 (`inc/modules/ruban/editors.php` on
`claude/flora-ruban-pages`). They override the settings below per section.

### Design › Ruban

`screens/ruban/stage5-design-ruban-admin.jpg` shows the tab
(`inc/modules/ruban/admin.php`, loaded in the admin only):

- **Colours:** mist, paper, lilac, ink, soft ink, quiet text, apricot, deep
  apricot, apricot for small text, berry and green.
- **The ribbon:** on or off, and its width.
- **The sentence:** its pattern per language, with `{name} {moment} {area}
  {when}`; the names tried in the blank; what each occasion says (rows of
  occasion and text per language).
- **The home page:** the gift on the stage, the eight tags, the satin band
  with no sale running (`ruban.flash_band`: offer or none), the podium's
  source (`ruban.podium`: auto, sales or category), and the gifts per pull.
- **The app:** heading, text and notification, per language. Empty means
  hidden.

**Save test:** gifts per pull set to 20 and the podium to "Sales only", then
saved. The tab reads "Settings saved", the home's tab reads "Pull for 20
more", the podium holds the 3 products that have sales, and every other
value is unchanged. Both were restored afterwards.

### Without WooCommerce

For this test WooCommerce was deactivated, then reactivated. The picture is
`stage5-no-woocommerce.jpg`.

- The home, `/fr/`, `/ar/`, the journal, contact and the 404 return 200,
  with no notice or error and no script error. `check()` returns `[]` in EN
  and AR, with no overflow.
- **The home:** the title (the page's only `<h1>`), then the sentence, drawn as a paragraph. The sentence reads but is
  inert, since answers can't be searched without the shop. Its button goes to
  WhatsApp when a number is set, else to the contact page. Then the moments
  (without counts), reviews, the app (no count on its phone) and the footer.
- **The header and the kicker:** the "Arriving today" link and the "same day until" promise are dropped. Product parts are
  hidden.
- **Fixed on the way:** `yf_rb_product_extra()` called `wc_get_product()`
  without WooCommerce. It is now guarded.

### Full pages (`owner-*.jpg`)

Each set is cut into parts no taller than 7000 px. The header shows only at
the top; popups, the send bar, the floating controls and the seasonal
animation are hidden; every reveal has run and the ribbon is fully out. The
intent is Nadia · I love you · Guéliz · today 13–16.

| Set | Parts |
|---|---|
| `owner-desktop-en-1…2.jpg` | desktop EN, 1440 |
| `owner-desktop-fr-1…2.jpg` | desktop FR, 1440 (the FR home) |
| `owner-desktop-ar-1…2.jpg` | desktop AR, 1440 |
| `owner-phone-en-1…5.jpg` | phone EN, 390 at 3× |
| `owner-phone-ar-1…5.jpg` | phone AR, 390 at 3× |

Together with the section stills of stages 1–3, every home section is in EN
and AR at 1440 and 390.

**Fixed while capturing:** on Arabic phones the satin band's words kept
their 44 px desktop size and were clipped. They now use 25 px with room
above.

### Side by side

`stage5-side-by-side-1.jpg` shows the approved picture (home-1 and home-2)
on the left and the built EN home on the right. Each section differs as
follows; the stage notes above give the details.

1. **Strip and header:** the same. The countdown and the free-delivery line
   are live.
2. **Sentence and trays:** the same words and ribbons. The seal counts the
   real gifts (122 for love in Guéliz today, not the picture's 64).
3. **Stage:** the gift is the owner's choice, by default Box of 36 White
   Roses, with its own tint. The gift card and the label are narrower so the
   ribbon passes between them.
4. **Can reach today:** the real rail and the countdown to the 15:00
   cut-off. The cards come in the send search's order.
5. **Moments and the card:** the same layout, with real counts. A label
   drops under its words when they need two lines (FR).
6. **Tags:** eight real collections. Their pictures are chosen by fit (see
   stage 2, round two), not the picture's.
7. **Flash band and offers:** with no sale running (the demo's ended on 18
   December), the band carries the first offer. The running sale is shown in
   `stage2-flash-live-*.jpg`.
8. **Best sellers:** "The most sent" (all-time sales), not "this month". The
   podium shows the three products that have sales.
9. **All gifts:** "All 193 gifts" and the pull tab as pictured. The order is
   "Arrives soonest", then the best-seller ranking.
10. **Reviews:** the shop's real reviews only. Locally these are samples,
    see stage 3.
11. **The app:** the owner's texts only. No perks or notification until the
    owner writes them.
12. **Footer:** light, as the owner asked, with the shop's own menus,
    newsletter, legal links and payment methods.

### Recordings (kept out of git)

These WebMs were recorded at 1280×800 and are kept on the test machine, not
committed:

- `ribbon-unspooling.webm`
- `sentence-and-cards.webm` (the occasion changes, the cards re-sort)
- `tags-swaying.webm`
- `flash-band.webm`
- `deck-shuffling.webm`
- `pull-tab.webm`

## Builders: the home's sections as widgets (stage 5)

Each home section is a section type, `rb-<type>` (`inc/modules/ruban/editors.php`).
It is a Yalla Editor widget and an Elementor widget, `flora-rb-<type>`, with
the same controls. The types are hero, today, moments, tags, flash, best,
shop, reviews and app. A widget draws the section's own part
(`template-parts/ruban/home/<type>.php`), the same one the home uses.

- **Controls are per-widget overrides.** An empty control keeps the Design ›
  Ruban setting, or the automatic choice. The widgets add no settings of
  their own. They override these keys of the settings (defaults in
  `yf_defaults`) while they draw: `ruban.hero`, `ruban.pattern`,
  `ruban.names` (per language), `ruban.tags`, `ruban.flash_band`,
  `ruban.podium`, `ruban.pull`, and `ruban.app_title`, `ruban.app_lead` and
  `ruban.app_note` (per language). Every widget also has an anchor.
- **Ribbon:** each widget is its own ribbon root, without the home's long
  run, so a widget looks complete on its own. Bows tie and tags hang.
  `YFRibbon.check()` returns `[]` for every widget.
- **Outside the Ruban template** (for example, a page under Atelier), the
  widget loads Ruban's modules, tokens, fonts and the section's stylesheet
  and script. It carries Ruban's background and ink in its own scope
  (`.rb-ed--away`). The page around it keeps its own template.
- **Without WooCommerce**, today, tags, flash, best, shop, reviews and app
  draw nothing. Hero and moments still draw. There are no errors. Reviews
  need WooCommerce for now, because the reviews part reads products through
  WooCommerce.
- **Reviews and app** draw nothing for visitors when there is no review or
  no store link. Managers see Ruban's hint card in their place.
- **In a builder's canvas** (`ctx.edit`), the ribbon and animations show
  their final state (`.rb-ed--edit`, `data-rb-motion="off"`), and nothing
  calls a failing REST route. Both canvases (Elementor's preview and the
  Yalla Editor's) load every Ruban widget's assets up front, because a
  widget dropped in or changed later is drawn over Ajax or REST. The new
  root is started with `YFRibbon.scan()` (Elementor's `element_ready`, and
  the Yalla Editor's `yallaThemeInit`, chained).
- **Two widgets of one type on a page:** the later copies get suffixed ids
  (`-2`, or in a canvas `-<element id>`) and the references that point at
  them. No id repeats.

### Pictures

| What | Pictures |
| --- | --- |
| Each widget in the Yalla Editor canvas | `builder-canvas-<type>-{en,ar}-{1440,390}.jpg` (9 types) |
| The Yalla Editor screen | `builder-yalla-editor-en-1440.jpg` |
| A page built with the widgets (Yalla Editor) | `builder-page-{en,ar}-{1440,390}.jpg` |
| Elementor 4.4.3: the editor, with the flash widget's controls | `builder-elementor-editor-en-1440.jpg` |
| A page built with the widgets (Elementor) | `builder-elementor-page-{en,ar}-{1440,390}.jpg` |

The Yalla test page has eleven widgets: the nine types, then a second hero
and a second tags widget in a boxed (1240 px) container. The Elementor page
has the nine types in full-width containers.

The reviews and the app use the stage 3 samples, on this local site only:
three shop-entered reviews whose texts start with "[Sample]", "[Exemple]"
or "[مثال]", and two test store links that lead nowhere real. They are not
in the theme, the demo import or any commit.

### Checks

| Check | Result |
| --- | --- |
| Repeated ids, at 1440 and 390, EN, FR and AR, on both pages | none |
| `YFRibbon.check()` on every widget | `[]` (0 crossings) |
| Horizontal overflow at 360, 390 and 1440 | none |
| axe-core 4.10.2 (WCAG AA) | no violations |
| PHP notices with `WP_DEBUG`, EN, FR and AR | none |
| Same pages under the Atelier template | no repeated ids, 0 crossings, no overflow |
| WooCommerce off (Ruban and Atelier, EN and AR, both builders) | hero and moments draw, the rest draw nothing, HTTP 200, no PHP errors |
| Yalla Editor canvas | every widget in edit mode, motion off, no console errors |
| Elementor canvas, plus a widget added with `$e.run('document/elements/create')` | the added widget draws, no repeated ids, 0 crossings |
| Yalla canvas, plus a widget drawn by the editor's `render` route and `yallaThemeInit` | the added widget draws and ties, no repeated ids, 0 crossings |
| `msgfmt -c` on every `.po` | passes |

### Limits

- Every copy of a section is wired by its script (each root once,
  `data-rb-init`), and a widget a canvas draws later is wired with
  `YFRb.mount()`. The send sentence and the "arriving today" rail stay one
  per page. A second hero or today widget draws in full, but only the first
  one answers. Measured on both test pages: each copy of moments, tags,
  flash, best, shop, reviews and app carries its own `data-rb-init`.
- Reviews need WooCommerce for now, because the reviews part reads
  products through WooCommerce.
- Elementor's own editor and its default kit fonts call outside hosts
  (Google Fonts, jsDelivr, elementor.com). Those calls are Elementor's,
  not Ruban's.
