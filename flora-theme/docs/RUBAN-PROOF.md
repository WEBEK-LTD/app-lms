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
  ribbon line.
- `screens/ruban/stage2-flash-offers-en.jpg`: the satin band and the offer
  cards. The demo's flash sale ended on 18 December, so the band carries the
  strongest active offer, and the countdown and sale cards are hidden, as
  RUBAN.md §6.11 asks.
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
- `php -l`, `node --check`, the DOM-sink check and `bin/build-zip.sh` pass.
- Reduced motion: every section shows its final state.

### What differs from the pictures

- **Best sellers:** WooCommerce's `total_sales` counts all time, so the title
  says "The most sent", not "this month". In the demo, only three products
  have sales, so the podium holds them (a Ferrero box, satin roses and a
  chocolate tower), and ranks 4–9 come from the best-sellers category's own
  order.
- **Flash band:** no flash sale is running (the demo's ended on 18 December),
  so the band shows the strongest offer. With a running sale it shows the
  sale's name, discount, designs and end, the flip-digit countdown, and the
  sale's products with berry rosettes. That was tested before the demo sale
  was restored.
- **Shop:**
  - "Arrives soonest" puts the gifts that can arrive first and are cheapest
    first, which in the demo are chocolates and a vase, not roses;
  - the category chips are the shop's own largest content categories;
  - the "Filters" pill isn't there, because the chips are always visible
    and scroll sideways on phones.
- **Counts and prices are live:** Birthday is "from 99 MAD" in the demo, not
  the picture's 89.
- **Not built yet:**
  - the footer is still Atelier's (stage 3);
  - the reviews and app sections (stage 3).
