# Ruban: the approved art direction for the fourth template

**Status: approved by the owner on 21 December 2026.** Ruban is the fourth
Yalla Flora template, beside Atelier, Majorelle and Herbier. It differs from
them in its look and in how a visitor shops. Its slug is `ruban`, its CSS
prefix is `rb-`, its tokens are `--rb-*` and its PHP prefix is `yf_rb_`.

The approved pictures are the reference. Build them, then make them move:

- `art-direction/ruban/home-1.jpg`: strip and header, the send sentence,
  "can reach today", moments and the card, collection tags, the flash band
  and offers.
- `art-direction/ruban/home-2.jpg`: best sellers, all products with the pull
  tab, reviews, the app, the footer.
- `art-direction/ruban/phones.jpg`: four phone screens of the same home: top
  of the page, the time sheet, Arabic, reviews and the app.
- `art-direction/ruban/source/home-desktop.html`, `home-mobile.html` and
  `prods.json`: the mockups, with exact sizes, colours and spacing, and the
  reference ribbon and bow code. They need cut-outs and fonts that are not in
  the repo, so read them as a specification, not pages to open.

The light rail on the right of the desktop pictures explains each numbered
pin in Arabic. This file says the same in English, with the rules that make
it buildable. Groundwork that is not visual (the template's registration,
the core `reviews` and `app` modules, the `send` REST route and the send
intent) is stage 0 and comes first; this file builds on it.

How Ruban must differ from the other templates:

- Atelier is editorial: Fraunces, DM Sans, Amiri and IBM Plex Sans Arabic.
- Majorelle is a pearl-and-blush stage under a spotlight, with Bricolage
  Grotesque.
- Herbier is a sunlit greenhouse: sky, sage, glass, a poppy accent and Syne.
- Ruban is a gift being tied. It has a lilac-mist page, aubergine ink and an
  apricot satin ribbon, frames shaped like leaves, and a sentence the
  visitor completes. It never uses Herbier's glass panes, sky or Syne, or
  Majorelle's ring, bento, ranks, scene or spectrum bars.
- Like the others, it is light at every hour, never a dark shop.

## 1. The idea in one line

Every flower sent as a gift is tied with a ribbon. A satin ribbon runs down
the whole page, twisting as it goes. The visitor does not browse
categories: they complete a sentence, "Flowers for Nadia, to say I love you,
in Guéliz, today 13–16 h", and the shop shows only what can arrive then.

## 2. Tokens

The tokens are CSS custom properties under `--rb-*`, set in Flora Admin ›
Design › Ruban, with these defaults. Nothing is hard-coded in components.

| Token | Default | Use |
|---|---|---|
| `--rb-bg` | `#F6F2FA` | page (lilac mist) |
| `--rb-bg2` | `#FCFAFE` | raised surfaces |
| `--rb-bg3` | `#EDE5F6` | tracks, dots, quiet fills |
| `--rb-ink` | `#2B1633` | text, dark pills, the bag, the send bar |
| `--rb-ink2` | `#5B4766` | secondary text |
| `--rb-mute` | `#7A6886` | small muted text (the mockup's `#8E7C98` fails AA for small text; use it only at 18px and above) |
| `--rb-hair` | `rgba(43,22,51,.12)` | hairlines |
| `--rb-apricot` | `#FF8A5B` | ribbon light, dots, active fills |
| `--rb-apricot-deep` | `#E25F37` | the italic key word of titles (display sizes only) |
| `--rb-apricot-text` | `#B8401F` | apricot text under 24px |
| `--rb-berry` | `#B4235F` | sale, flash, rosettes, reviews accent |
| `--rb-satin` | `linear-gradient(180deg,#FFC09F 0%,#FF9466 30%,#F2693F 64%,#FF9C72 100%)` | ribbons that carry no text |
| `--rb-satin-text` | `linear-gradient(180deg,#EC6E43 0%,#DD5831 34%,#C9472A 66%,#E1603A 100%)` | ribbons that carry display text |
| `--rb-satin-deep` | `linear-gradient(180deg,#C9472A,#B8401F)` | ribbons that carry small text (the top strip, chips) |
| `--rb-ok` | `#13774B` | "Verified order", "arrives today" text |
| `--rb-shadow` | `0 40px 80px rgba(43,22,51,.14)` | warm aubergine shadow, never grey or black |
| `--rb-glow` | `0 26px 40px rgba(226,95,55,.25)` | under ribbons and bows |

- **Contrast:**
  - White on the light satin is 2.2:1, so text never sits on `--rb-satin`.
  - Display text (24px and up) sits on `--rb-satin-text`. Every stop is at
    least 3:1 with white; add `text-shadow: 0 1px 0 rgba(120,30,10,.3)`.
  - Small text on a ribbon sits on `--rb-satin-deep`: at least 4.7:1.
  - Apricot-deep on the page is 3.2:1, so it is for display sizes only.
  - Every combination must pass WCAG AA; check them in the proof.
- **Radii:**
  - Leaf frames: `200px 26px 200px 26px` for cards, `360px 44px 360px 44px`
    for the hero (§5).
  - 22–28px for panels and sheets, 40px for pills.
  - 6–10px for paper (note cards and tags).
- **Paper:** `#FFFEFB` with an inner hairline frame 12px in
  (`inset 12px`, `1px solid rgba(43,22,51,.08)`).

## 3. Type

All fonts are OFL, from `@fontsource`. Bundle them as woff2 in
`assets/fonts/ruban/`, with licences in `readme.txt`, as Herbier does. No
other template uses them.

| Role | Family | Use |
|---|---|---|
| Display | **Instrument Serif** 400 and italic | the sentence, titles, prices on stage, card messages, numbers in the deck and podium; `letter-spacing:-.025em` to `-.035em`, `line-height:1` to `1.08` |
| Text | **Instrument Sans** 400–700 | body, buttons, labels, prices in lists |
| Arabic display | **Aref Ruqaa** 400/700 | the Arabic sentence, Arabic titles, the Arabic card line |
| Arabic text | **Almarai** 400/700/800 | every other Arabic string |

- **Titles:** the first words are ink; the key word is italic in
  `--rb-apricot-deep`: "64 can reach Nadia *today*", "Most sent *this
  month*", "Choose by *what's inside*". Sales and reviews use berry for the
  key word. Titles are 76–96px at 1440 and scale with `clamp()`.
- **Kicker:** a 24px apricot line, then small caps at 11.5px with
  `letter-spacing:.16em`.
- **Arabic:** the same two-tone rule. Never italic and never letter-spaced.
  Aref Ruqaa has letters that do not join (و ر د), so it reads airy; that is
  right.
- **Icons:** Material Symbols through `yf_icon()`. Add any missing glyph to
  `inc/core/icons-flora.php`.

## 4. The ribbon (the signature)

The ribbon is what makes Ruban. It must look like satin: twisting, with a
front and a back face, sheen across its width and notched ends. A flat
stroke is not acceptable.

- **The engine:** `assets/js/ruban/ribbon.js` draws it. It is shared core
  code, written separately and merged into the template; the template
  supplies the anchor points and calls it. Its hooks, options, stacking rules
  and checks are in `docs/RUBAN-RIBBON.md`. The reference is the `ribbon()`
  function in `source/home-desktop.html`:
  - a Catmull-Rom centreline through the anchors, sampled every 3px;
  - width 30px on desktop; its half-width is `W/2·(.1+.9·|cos φ|)`, where
    φ grows along the length (about π every 1200px, plus a slow sine
    wobble). So it narrows where it turns over;
  - the front face and the back face have their own palettes (front from
    `#C94A2A` to `#FF8C5E` to `#FFCEB6`, back a little deeper);
  - four lengthwise bands give the satin sheen;
  - a V notch at any end that shows;
  - a warm drop shadow.
- **Anchors** come from the layout: elements marked `data-rb-anchor` and
  section boxes. Redraw on resize (debounced), after fonts load, and when the
  layout changes. The route runs through gutters and gaps and **never
  crosses text**. If a layout makes it cross text, move the anchors, not the
  content.
- **Layers:**
  - One SVG behind the content, above the section backgrounds. Sections are
    transparent where the ribbon passes, and the footer's background starts
    transparent.
  - One SVG in front, for the pieces that must be in front: the tag strings
    and knots, the phone wrap and the footer bow.
- **The desktop route:**
  1. Out of the hero bow, down out of the leaf frame.
  2. Across to the left gutter of "can reach today".
  3. A loop above "moments", then down between its two columns.
  4. Out to the right, and back across the page as the line the collection
     tags hang from.
  5. Behind the flash band.
  6. In again at the right of best sellers, down the shop's right gutter,
     ending in the "Pull for more" tab.
  7. A second run comes in from the left above reviews and ties the front
     note card with a bow.
  8. A third runs down the left side of the app panel and ends in the
     footer bow.
- **Bows:** one bow drawing (two loops with inner shadow and highlight, a
  knot, two V-cut tails), reused at different sizes:
  - on the hero box and the app phone;
  - on the front review card;
  - at the footer;
  - as the logo mark.
- **Phones:** the long page ribbon is off under 768px. The ribbon pieces stay:
  the answers, bows, the tags line, the pull tab and the phone wrap.
- **Admin:** the ribbon can be turned off, and its width and colours are
  tokens.

## 5. Leaf frames, cut-outs and colour

- **Leaf frames:** products stand as cut-outs inside a frame shaped like a
  leaf. Opposite corners are big and the other two are small. The frame is
  filled with a radial tint of the product's own colour: `_yf_rgb`, mixed
  82% and then 90% towards white, then into lilac.
  - **Hover:** the leaf turns. The corners swap (`26px 200px 26px 200px`,
    500ms), the card lifts 10px, the cut-out scales to 1.06, and an "Add
    with a card" pill rises.
  - **RTL:** the leaf is mirrored.
- **Cut-outs:**
  - Use the core `yf_img_product_cutout()`.
  - A product without a cut-out shows its photo inside the leaf, covering it
    (`object-fit: cover`, clipped to the leaf). It is never a bare rectangle.
  - Large stage cut-outs (the hero, the podium) fade out at the bottom
    (mask from 66% to 91%) into the frame's glow, so a rough lower edge never
    shows.
- **Paper things:** gift cards, note cards and tags are paper. They have a
  punched hole with a reinforcement ring where a string goes.

## 6. Home page, section by section

The pins in the pictures:

1. **Strip and header.**
   - **Strip** (42px, `--rb-satin-deep`):
     - "Free delivery in Marrakech from 600 MAD", from the promise zone's
       `free_over`;
     - "Order in the next 3h 12m 40s for delivery today": a live countdown
       to the same-day cutoff in the shop's time zone;
     - the language and currency switchers.
   - **Header** (96px): the logo with the bow mark, the menu, and the
     **send chip**:
     - It shows the send intent: "For Nadia · Guéliz · today 13–16".
     - With no intent, it reads "Who are the flowers for?" and opens the
       sentence.
     - It sits on every page and edits the intent anywhere.
   - Then search, account, and the bag with its count.
2. **The sentence.** The text is "Flowers for [name], to say [moment], in
   [area], [day and slot]."
   - Each answer is a ribbon: `--rb-satin-text`, V-notched ends
     (`clip-path`), white italic serif, and a soft glow under it.
   - **Empty answers** are a dashed outline with a muted italic placeholder.
     The name placeholder types example names letter by letter ("Nadia…
     Mum… Sara…"). They are translatable, one list per language.
   - **Name:** first name only, at most 30 characters.
   - **Moment:** an occasion with its "to say" phrase.
   - **Area:** the delivery zones, searchable and grouped by city, with the
     fee.
   - **Day and slot:** from Delivery.
   - **Grammar per language:** the sentence is one translatable pattern with
     named placeholders. French: "Des fleurs pour [Nadia], pour dire [je
     t'aime], à [Guéliz], [aujourd'hui, 13–16 h]". Arabic: "ورود لـ [نادية]،
     لأقول [أحبك]، في [جليز]، [اليوم، 13–16]".
3. **The options tray.** It opens under the sentence, with a caret pointing
   at the open ribbon. For the day and slot it shows:
   - today's remaining slots, with their fees ("+30 MAD"), from
     `delivery.slots`;
   - tomorrow, from its first slot;
   - the next special day from `delivery.special_days`, with its label and
     fee;
   - a calendar for any other date.

   The tray is a keyboard listbox: Esc closes it and focus returns to the
   ribbon. On phones it is a bottom sheet (§7).
4. **The stage.**
   - A leaf frame (520×650 at 1440) with a pink glow holds the hero product
     as a cut-out. A ribbon band is wrapped round it, with a bow.
   - **The product:** the admin picks it. By default it is the best seller
     that matches the intent and arrives soonest.
   - **Petals:** a few drift slowly.
   - **Gift card:** a card tucked at the frame's corner types the card's
     first line for the chosen moment and name ("I love you, today and every
     day — Sami").
   - **Label:** a frosted label (translucent white over a blur) shows the
     name, the price and the earliest arrival from the send API.
5. **The result.**
   - **Seal:** the count is live from `yalla-flora/v1/send`, in an ink seal.
     Circular text turns round it: "GIFTS CAN REACH GUÉLIZ TODAY", fitted
     with `textLength`.
   - **Buttons:** "Show me the 64 gifts" scrolls to the rail. "or browse all
     193" goes to the shop.
   - **Note:** one line says "Your answers fill in checkout for you:
     recipient, area, time slot and the card."
6. **"64 can reach Nadia today".**
   - **Title:** it follows the intent. With no answers it reads "80 can
     arrive today in Marrakech".
   - **Kicker:** "Arrives today · Guéliz · 13:00–16:00".
   - **Controls:** a cutoff countdown box and arrows.
7. **Product cards.**
   - Leaf frames tinted with the product's own colour.
   - A chip with the earliest slot ("Today 13–16").
   - A round "+" button, the name, the price, and the old price struck
     through.
   - A card in its hover state shows the turned leaf and the "Add with a
     card" pill.
8. **Moments.**
   - **The list:** big serif phrases, one for each occasion that has
     products. Each shows the occasion's name and real count:
     - "I love you" for Love & Romance (122);
     - "Happy birthday" for Birthday (80);
     - "Get well soon" for Get Well (57);
     - "Welcome, little one" for New Baby (36);
     - "Thank you, team" for Corporate (22);
     - "Season's greetings" for Seasonal (16).
   - **Editing:** phrases are editable per language. Occasions without
     products are hidden.
   - **Hover:** the phrase turns italic apricot with a satin underline. A
     leaf-framed cut-out of the occasion's best seller follows the pointer
     with a lag, with "80 birthday gifts · from 89 MAD" (both computed).
   - **Click:** the moment goes into the sentence. The page scrolls up, and
     the answer ribbon re-ties.
9. **The card writes itself.**
   - **The card:** a paper note card with EN, FR and ع tabs. It types the
     first line suggested for the moment, using the existing card
     suggestions, which are editable. It is signed with the sender's name
     when it is known.
   - **The counter:** "68 / 250", from `delivery.card_max`.
   - **Buttons:** "Write my own" and "Use this card". The choice goes into
     the send intent, and from there into the checkout's card message.
   - **Arabic:** the Arabic line is shown in Aref Ruqaa under the card.
10. **Collections as gift tags.**
    - **The tags:** eight tags hang from the ribbon on two-strand strings
      with a knot. Their drops and tilts are staggered.
    - **Each tag:** paper with clipped top corners, a reinforced hole, the
      category's best seller as a cut-out on its tint, its name in serif and
      its real count.
    - **Which categories:** the admin picks them. By default, the eight
      largest categories that are not utility categories.
    - **Motion:** the tags sway like pendulums, damped, from the scroll speed
      and the pointer.
    - **State:** the tag of the open collection is tinted apricot.
11. **The flash band.**
    - **The band:** a satin band 96px high, at −4.5°, crossing the full
      width. The Marketing flash sale's name and details run along it as a
      marquee: "Red roses week · −15% · 4 designs · ends Sun 27 Dec, 23:00".
      It uses the sale's own fields: name, badge, heading, text, products
      and end.
    - **Below:** the heading ("Red roses at *15% off*, this week only"), the
      text, and a flip-digit countdown to the end. Then the sale's products,
      each with a **berry rosette** carrying the badge.
    - **No flash sale:** the band shows the strongest active offer, or the
      section hides.
12. **Offers.** The Marketing offers set to show as a block or a banner, as
    paper cards:
    - an icon for the offer's kind;
    - the title in serif and the text;
    - the coupon code as a dashed chip;
    - a satin sash across the corner.
13. **Best sellers.**
    - **The podium:** three hatbox pedestals (cylinders with a lid and a
      satin band) at 290, 210 and 150px. They hold numbers 1 to 3 by sales:
      WooCommerce `total_sales`, with ties broken by menu order, and the
      best-sellers category order as the fallback.
    - **Below the pedestals:** each product's name and price.
    - **Beside the podium:** numbers 4 to 9 as a ranked list, with
      leaf-shaped thumbnails.
14. **All products.**
    - **The title** carries the real count: "All *193* gifts".
    - **Filter chips** with counts:
      - All;
      - "Today in Guéliz", from the send API;
      - On offer and Best sellers;
      - the largest categories;
      - "Under 300 MAD", a computed price band;
      - Colour, from `_yf_rgb` families.
    - **Sort:** a new **"Arrives soonest"** option, by earliest slot and
      then by price. It is Ruban's default.
    - **The grid:** five columns of leaf cards. Filtering uses FLIP.
15. **Pull for more.**
    - **The tab:** a satin tab with a V-cut bottom hangs under the grid. It
      ends the ribbon's run.
    - **Loading:** dragging it down, or clicking or tapping it, loads the
      next 24 products over REST.
    - **Progress:** a bar reads "Showing 10 of 193".
    - **Accessibility:** it is a real button.
16. **Reviews summary.**
    - **The data:** everything comes from the core `reviews` module and is
      computed from real reviews only:
      - the average, with its stars and "from verified orders";
      - the distribution bars;
      - the source chips: "On our site", and "Google rating" when the owner
        set one.
    - **Empty:** the section hides when there are no reviews.
    - **The mockup's notes and numbers are samples**, and the picture says
      so.
17. **The deck.**
    - **The cards:** florist note cards fanned like a hand of cards
      (`translateX(k·64px) rotate(k·8°) translateY(|k|·14px)`). The back
      cards are dimmed, and the front card is tied with a bow.
    - **Each card:**
      - the stars, and the quote in italic serif;
      - "First name + initial · city";
      - "Bought [product]" with a thumbnail;
      - a "Verified order" chip for WooCommerce verified owners.
    - **Shuffling:** drag or swipe, and the front card flies to the back.
      There are arrows and dots too.
    - **Reveal:** the cards deal in when the section scrolls into view.
18. **The app.** Everything comes from the core `app` module. Visitors see
    the section when a store link is set, or when a store is marked as
    coming soon; until then only the shop's managers see it, with a note.
    - **The panel:** rounded, with a lilac-to-apricot glow and two
      concentric rings.
    - **The text:** the owner's title, lead and perks, per language.
    - **Store buttons:** the owner's official badges when they are uploaded
      (Flora Admin › App › Store badges), else pills with the store's logo.
      A coming store is its logo and name with "Coming soon on the", not a
      link.
    - **The phone:** tilted 7°, showing the phone version of the sentence
      with the current intent. The ribbon wraps round it with a bow.
    - **The notification:** a sample bubble, the owner's text per language.
      It is empty by default, and empty means hidden.
19. **QR.**
    - **On desktop:** the module's local SVG QR for the `/app` smart link,
      on a paper card turned −4°, with "Scan with your camera" and the short
      address.
    - **On phones:** the store buttons, with no QR.
    - **While the stores are only coming:** no QR, as it would lead nowhere.
20. **Footer.**
    - **Top:** the ribbon ends in a bow at the top centre. Under it, the
      site title huge, with its second word italic apricot.
    - **Newsletter:** the Marketing capture.
    - **Contact:** the WhatsApp button, when a number is set.
    - **Links:** the menu columns, and the language and currency switchers.
    - **Payment:** the enabled payment methods, from the real list.
    - **Copyright.**

## 7. Phones

The phones picture shows the same home on four screens.

- **Smart banner:** from the `app` module, when it is on and a store link
  exists. It can be dismissed, and stays dismissed.
- **Header:** the logo, search, the bag, and the menu.
- **Sentence:** stacked at 47px, one clause per line.
- **Hero:** the hero leaf frame with the tied box, the gift card and the
  label.
- **The send bar:** it replaces a tab bar.
  - It is an ink pill, 70px high, 22px plus the safe area from the bottom.
  - It shows the intent ("For Nadia · Guéliz · today 13–16") and the count
    ("64 gifts can make it"), with a satin arrow.
  - It hides on the checkout.
- **Sheets:** tapping a ribbon opens a bottom sheet:
  - a title ("When should it *arrive?*");
  - the zone line ("Guéliz · delivery 30 MAD · free from 600 MAD");
  - the slots with their fee chips;
  - the special day;
  - "Done · 64 gifts can make it".
- **Arabic:**
  - The sentence is in Aref Ruqaa at 44px, with a line height of 1.32.
  - The ribbons and leaves are mirrored, and the rail runs right to left.
  - Text is Almarai, with Western digits and the currency's Arabic label
    from Currency.
- **Reviews:** the deck swipes. The app card has store buttons and a mini
  phone, and no QR.
- **Sizes and spacing:**
  - Tap targets are at least 44px.
  - The content stays clear of the send bar: its height plus 12px.
  - There is no horizontal overflow at 360, 390 or 430px.

## 8. Every other page (same language, nothing shortened)

Every page type the other templates style is in scope, in Ruban's language.

- **Shop and category:**
  - A **mini sentence bar** at the top: "For Nadia · Guéliz · today 13–16"
    with an edit link, then the real count.
  - The filter chips (§6.14), the leaf grid, and the pull tab.
  - The category's title is two-tone.
- **Product:**
  - The product stands in a large leaf frame, tied with the ribbon and a
    bow.
  - A "This gift for Nadia" paper card answers in one line ("arrives today
    13–16 in Guéliz") from the send API, or asks the sentence's questions
    when there is no intent.
  - The delivery choice comes from Delivery. Add-ons hang on a short ribbon.
  - The card message field is filled from the intent.
  - On phones, a sticky "Add with a card · price" bar.
- **Basket:**
  - A paper gift-card preview.
  - The items in leaf thumbnails.
  - The free-delivery and free-gift meters from Marketing.
  - The delivery line, and an ink "Checkout" pill.
- **Checkout:**
  - The steps are segments of one ribbon, and a step opens as you reach it.
  - It is filled from the send intent: the recipient, the zone, the date and
    slot, and the card.
  - The fields and scripts stay the delivery module's.
- **Thank-you:** a ribbon unties to reveal the order number in serif, then
  the receipt.
- **Account and sign-in:** paper panels. Sign-in is WhatsApp first, then
  email.
- **Journal and posts:** a two-tone serif title, and the reading column in
  Instrument Sans at 18px.
- **Pages and policies:** a table of contents on a ribbon line.
- **404:** "404" in serif, with a loose ribbon end that flutters, and a
  search pill.
- **Marketing pieces** (popups, banners and offers):
  - They are paper and satin.
  - A popup opens exactly when the shop set it to (Marketing › Popups).
  - The backdrop is light and blurred, never a grey dim.

## 9. Motion (all of it is required)

- **Ownership:** every animation is the template's own JS and CSS. No
  library.
- **The ribbon:**
  - It unspools as the page scrolls. Its quads are revealed in order along
    the length, and the leading end is notched.
  - A sheen travels along it slowly.
  - The bows tie themselves on load: the loops spring out from the knot,
    then the tails drop.
- **The sentence:**
  - An answer unfolds like satin: `scaleX` from the notched side, with a
    spring.
  - The placeholders type.
  - The tray or sheet springs open.
  - The count rolls like an odometer.
  - The products re-sort with FLIP. A card that can no longer arrive in
    time folds away like a closing leaf: its corners round fully as it
    shrinks and fades.
- **Cards:** the leaf turns, the product lifts, and the pill rises.
  - Adding a product flies a small cut-out tied in ribbon into the bag, and
    the count bumps.
  - Buttons have a magnetic pull.
- **Hero:** petals drift. They are few and slow. The gift card types its
  line.
- **Moments:** the cut-out follows the pointer with a lag, and the
  underline draws.
- **Tags:** they sway with damping, from the scroll speed and the pointer.
- **Flash:** the marquee runs along the band, and the digits flip.
- **Podium:** the pedestals rise in turn, their lids lift, and the products
  rise out.
- **Reviews:** the cards deal in, drags have inertia, and the stars fill one
  by one.
- **App:** the phone floats. The ribbon ties round it when it is revealed,
  and the notification slides in.
- **Pull tab:** an elastic drag, with a snap and a load.
- **Occasions:** the festive effects (`inc/modules/festive/`) run on Ruban
  pages through the stage hooks (`data-yf-fx-*`).
- **Reduced motion:** with `prefers-reduced-motion`, everything shows its
  final state and nothing moves.

## 10. Performance

- **The ribbon:**
  - Build it once per layout. Each chunk (one face, at most 900px) is four
    band `path`s shaded by gradients, not thousands of `polygon` elements.
    Keep it under about 40 path elements per run (RUBAN-RIBBON.md §11).
  - Rebuild it on resize, debounced by 200ms.
  - Pause anything offscreen with IntersectionObserver.
- **Images:** cut-outs are WebP: 360px in lists, 900px on stages. Images
  below the fold load lazily.
- **Budgets:**
  - LCP under 2.5s on a mid-range phone.
  - JS for Ruban pages under 60KB gzipped, the ribbon engine included.
  - No layout shift from fonts: use `font-display: swap` with size-adjusted
    fallbacks.
- **`backdrop-filter`:** only on the hero label and the phone pieces, and
  never on more than about six elements at once.

## 11. Arabic and French

- **RTL is designed, not just mirrored:**
  - The sentence is on the right and the stage on the left.
  - The leaves and the ribbon's route are mirrored.
  - The tags still hang from one line.
  - The deck fans the other way.
- **Language:**
  - Every string is in `languages/ruban-*.po/.mo`, as Herbier does.
  - Product and post translations come from `_yf_tr_*`.
  - No English is left on AR or FR pages.
- **Digits and times:**
  - Western digits everywhere.
  - Times read "13–16" with a `bdi` around mixed runs.
  - Units are translated: "1 h 52 min", "1 س 52 د".
- **The sentence pattern and the moment phrases** are per language (§6.2,
  §6.8).

## 12. Admin

Design › Ruban gains:

- the tokens (§2), and the ribbon (on or off, and its width);
- the hero product (automatic, or chosen);
- the sentence pattern and the placeholder names, per language;
- the "to say" phrase for each occasion, per language;
- the eight collection tags;
- what the flash band falls back to;
- the podium's source;
- the pull batch size (24);
- the app notification text (empty means hidden).

Every home section is a section type usable in the Yalla Editor and as an
Elementor widget (`flora-rb-<type>`), with the same controls. The reviews
and app sections are the core ones from stage 0, styled by Ruban.

Without WooCommerce, Ruban still shows the sentence, the moments and the
pages. The product parts hide with no error, as Majorelle does.

## 13. Honesty rules for content

- **Numbers:** every number on screen is computed from real data: counts,
  prices, slots, fees, cutoffs, offers, ratings and sales ranks.
- **Reviews:** no review is ever invented. The demo adds none, and the
  section hides without them. The notes in the pictures are samples, and
  are marked as samples.
- **The app:** no app feature is invented. The perks, texts and the
  notification are the owner's, from Flora Admin › App. With no store link
  and no store marked as coming soon, visitors are not shown the section.
- **Facts:** no invented facts about Kech Flora (see `CONTENT.md`). No email
  or phone placeholders on the front end.

## 14. Proof of done

- **Screenshots:**
  - Stills in `docs/screens/ruban/`: every section of the home and every
    page type, in EN and AR at 1440 and 390, plus the FR home.
  - JPEG at most 1440 px wide, with only the current set kept.
  - Full-page captures of the home as `owner-*.jpg` (desktop EN, phone EN,
    phone AR), in parts no taller than 7000 px. Take them with the header
    only at the top, popups off, animations settled and every reveal run.
- **Side by side:** each home section next to the approved picture, with a
  list of differences, in `docs/RUBAN-PROOF.md`.
- **Video:** WebM recordings of:
  - the ribbon unspooling;
  - the sentence changing and the cards re-sorting;
  - the tags swaying;
  - the flash band;
  - the deck shuffling;
  - the pull tab.

  Keep them out of git.
- **Checks:**
  - `php -l`, `node --check` and `bin/build-zip.sh` pass.
  - No PHP notices with `WP_DEBUG` in EN, FR and AR.
  - No horizontal overflow at 360, 390 or 1440.
  - axe-core AA passes on EN, FR and AR.
  - Switching between the four templates works.
