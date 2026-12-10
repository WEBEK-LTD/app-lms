# Light Stage: proof

This page checks the Majorelle "Light Stage" build against the approved pictures in
`docs/art-direction/`. Every picture listed here was taken on a real local WordPress
(WooCommerce, the Kech Flora demo import, 193 products) with Playwright and Chromium.

## Stills

All stills are in `docs/screens/majorelle/`, as JPEG, 1440 px wide or less.

| What | Files |
| --- | --- |
| Home, one picture per section, 1440 and 390, EN and AR, plus FR at 1440 | `proof-{en,ar}-{1440,390}-<section>.jpg`, `proof-fr-1440-<section>.jpg` |
| Other page types (shop, category, product, basket, checkout, account, page, journal, post, 404), EN and AR, 1440 and 390 | `ls4-{en,ar}-{1440,390}-<page>.jpg` |
| Review fixes that need their own picture | `fix-*.jpg` |
| Side by side with the approved desktop picture | `compare-desktop-<section>.jpg` |
| Side by side with the approved phone picture | `compare-mobile-{A-hero,B-categories-flash,C-bestsellers-colour,D-shop,E-product,F-basket}.jpg` |

The sections are: `stage`, `bento`, `flash`, `ring`, `ranks`, `scene`, `spectrum`,
`catalogue`, `addons`, `panels` and `footer`.

## Motion clips

The WebM clips are 1280 × 800 and are kept out of git by `.gitignore` (`docs/screens/**/*.webm`).
They live in `docs/screens/majorelle/webm/` in the working copy:

- `hero.webm`: the stage changing slides (WebGL liquid), the giant word and the cursor.
- `categories-hover.webm`: the bento tiles on hover.
- `flash-sale.webm`: the flip countdown ticking and the card deck being swiped.
- `ring.webm`: the 3D ring being dragged.
- `best-sellers.webm`: the ranks rail being dragged and the period tabs.
- `shop-filtering.webm`: the shop grid filtered by category, colour and sort (REST and FLIP).
- `add-to-basket.webm`: two cards flying into the basket, and the free-gift rule switching on.
- `basket-sheet.webm`: the basket sheet with the gift meter.

## Differences from the approved pictures

Each difference below is on purpose. Most come from the rule that counts, ranks, prices
and offers must come from the shop's real data and never be typed in.

1. **Real data.** Names, prices, stem counts, the "N gifts" and "N collections" counts,
   the category numbers and the "from" prices all come from WooCommerce. So the words
   differ from the mockup. For example, the hero shows "Romantic" and the store's own
   bouquets.
2. **Best sellers.** The demo shop has no orders yet. So the ranks fall back to the
   "Best sellers" category, and there are no up/down arrows until real sales exist.
   The period tabs still work.
3. **Flash sale.** The title, the percentage, the end time and the offer tiles come from
   the Marketing settings. The live sale is "Red roses at 15% off, this week only", which
   is longer than the mockup's "Red roses week". So the outline percentage sits in the gap
   between the text and the card deck, not under the title. The countdown has a days
   group, because the sale runs for more than a day.
4. **Cut-outs.** 182 of the 193 product photos are cut out automatically: 159 from a white
   ground and 23 that were already transparent. The other 11 have no plain ground. They
   show as a rounded photo "window" instead of a floating cut-out. A shop owner can
   upload a cut-out by hand from the product screen, or rebuild them in bulk.
5. **An extra home slot.** The home list has one more slot, "page", which shows the front
   page's own content sections. It can be hidden or moved in Flora › Pages › Majorelle home.
6. **The giant word** is sized to fit its own length, so long category names stay on one line.
7. **The shop filter bar** has a search field and, on phones, a "Filter" toggle. The
   mockup has neither, but a shop of 193 products needs them.
8. **Phone checkout** hides the bottom tab bar, so it does not cover the pay button.
9. **No traditional ornaments.** As the brief asks, there are no arches, stars or tile
   patterns and no dark bands. The tones of the older Majorelle sections were moved to light.
10. **Short desktop screens** (height 1000 px or less) use smaller hero thumbnails that
    start higher up, so they never overlap the lede.
11. **Popups wait.** On Majorelle a timed popup opens after 25 seconds at the earliest,
    even when Marketing sets less, and a scroll popup after 50% of the page. The page
    behind is lightly blurred, not darkened.
12. **Basket add-ons.** On wide screens the basket panel suggests two or three gift
    add-ons that are not already in it. They come from the add-on category set in
    Design › Majorelle.

## Checks

- `php -l` on every PHP file and `node --check` on every JS file pass.
- `bin/build-zip.sh` builds the zip. `docs/` is not in it.
- No horizontal overflow at 1440 and 390, in EN, AR and FR, on the home page and the
  main page types.
- No PHP notices or warnings in the server log, and no console errors in the motion test.
