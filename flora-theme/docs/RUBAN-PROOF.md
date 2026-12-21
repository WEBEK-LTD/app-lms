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
