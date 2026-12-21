# Greenhouse: proof

This page checks the Herbier "Greenhouse" build against `docs/GREENHOUSE.md` and the
approved pictures `docs/art-direction/herbier/home-1.jpg` and `home-2.jpg`. Every
picture was taken on a real local WordPress (WooCommerce, the Kech Flora demo import,
193 products, the demo's Marketing settings) with Playwright and Chromium, at the
12:15 daylight preview (`?hb_at=1215`, local only) unless the page has no clock.

## Stills

All stills are JPEG in `docs/screens/herbier/`, at most 1440 px wide (phones at 780 px,
that is 390 px at 2×). Only the current set is kept.

| What | Files |
| --- | --- |
| Foundation: header, glass header on scroll, menu sheet, footer, the four skies; EN and AR, 1440 and 390 | `greenhouse-1-{top,header-glass,menu,footer}-{en,ar}-{desktop,phone}.jpg`, `greenhouse-1-sky-{dawn,day,dusk,night}-{en,ar}-desktop.jpg` |
| Every home section; EN and AR at 1440 and 390, FR at 1440 | `greenhouse-2-{bloomhero,colourbloom,corridor,sunsale,catalogue}-{en,ar}-{desktop,phone}.jpg`, `…-fr-desktop.jpg` |
| Every other page type at 1440, EN and AR, with the fixed chrome hidden in scrolled stills | `greenhouse-3-<page>-{en,ar}-desktop.jpg` |
| The phone pass: every page type at 390, EN and AR, with the real chrome visible (header, solid glass tab bar, the product's basket bar) | `greenhouse-4-<page>-{en,ar}-phone.jpg` |
| Side by side with the approved pictures | `greenhouse-2-compare-{bloomhero,colourbloom,corridor,sunsale,catalogue,footer}.jpg` |
| The home as one continuous page: desktop EN, phone EN, phone AR | `owner-home-en-desktop-{1..4}.jpg`, `owner-home-en-phone-{1..3}.jpg`, `owner-home-ar-phone-{1..3}.jpg` |

Page types (`<page>`): `shop`, `category` (Panes view), `product`, `product-form` (price,
offers, stem field, add-ons, delivery choice), `basket-sheet`, `basket`, `checkout`
(the card step), `receipt`, `signin`, `account`, `journal`, `post`, `post-body`, `page`,
`policy`, `404`, `search`, `marketing` (the welcome popup, opened on purpose).

The continuous captures are scrolled and stitched one screen at a time, because a
single full-page shot stretches the viewport and breaks the `vh` hero and the pinned
corridor. The header shows only at the top; popups and the tab bar are off; the hero
is given time to open; every reveal is run once and held at its end. The pinned
corridor (desktop) appears once, at its fullest frame (the moment with the most panes
on screen), and its pinned scroll is left out. On desktop the Index loads all 193 rows
as the page scrolls, so the capture is 22,474 px. On phones the Index stops at 24 rows
with "Show all 193", so the captures are 7,202 px (EN) and 7,739 px (AR), shown at 2×.
All parts are at most 7000 px tall.

## Motion clips

The WebM clips are 1280 × 800. `.gitignore` keeps them out of git
(`docs/screens/**/*.webm`), so they exist only in the working copy, in
`docs/screens/herbier/webm/`:

- `hero-opening.webm`: the glass petals opening behind the hero bouquet, then the first scroll.
- `bloom-turning.webm`: the Colour Bloom dragged round, and the lens changing product.
- `corridor-walk.webm`: the pinned corridor walked to the same-day door.
- `sun-sale.webm`: the sun on its arc and the live countdown.
- `index-hover.webm`: the Index rows with the floating cut-out and the offer stamp.

## Differences from the approved pictures

Each difference is deliberate. Most come from §13: every number, name and offer comes
from the shop's real data and is never typed in.

1. **Hero (`compare-bloomhero`).** The approved picture shows a pink vase bouquet
   ("Rosalia"). The build stands the shop's best seller with the cleanest cut-out (rim
   score under 0.06, stems shape) unless the owner picks products in Design › Herbier.
   The glass card's family, price and stems are read from that product. BLOOM is
   measured to its width. The pink dots in the approved picture are review markers,
   not part of the design.
2. **Colour Bloom (`compare-colourbloom`).** The petals are the 193 products, each in
   the colour read from its photo and as long as its price. The family counts are
   computed (Reds 97, Corals & oranges 33, Whites & neutrals 26, Pinks 23, Yellows &
   creams 8, Greens 3, Blues 2, Darks 1), so they differ from the picture's. The bloom
   opens on the best-selling bouquet of the largest family. In the lens the product
   rises above its name (up to three lines, never over the picture). Between 761 and
   1199 px, and on phones, the lens is a clean window: the bar under the bloom carries
   the name and the product rises out of the lens at about 150 px.
3. **Corridor (`compare-corridor`).** The panes are the shop's own collections (10 of
   25, with their real counts), ending at the same-day door with its real count (80
   ready today). The walk ends with the last panes still beside you and the door
   glowing ahead, so the pin releases without an empty stage.
4. **Sun sale (`compare-sunsale`).** The approved "−10% until sunset" is a mockup. The
   build shows the sale set in Marketing: "Red roses week, −15% until Thu 17 Dec", with
   its own lead text and its four products as chips. With more than a day left, the
   countdown reads days · hours · minutes. The sun runs from the start of the campaign
   to its end, on the upper part of a full dashed circle.
5. **Index (`compare-catalogue`).** The collection tabs and their counts are the
   shop's. The approved picture highlights "Heart box of roses"; in the build, the
   hovered row lifts and its cut-out floats beside the cursor, with the offer stamp
   when it is on sale. On desktop the list shows all 193 products: 20 rows are drawn
   on the server and the rest load as you scroll. On phones it stops at 24 rows, and
   "Show all 193" opens the rest in place (the tabs filter the full set and stop at
   24 again). Below it, the pill that leads to the shop reads "The whole shop" on
   phones, so the two actions don't look alike (`greenhouse-4-index-more-{en,ar}-phone.jpg`).
6. **Footer (`compare-footer`).** The approved footer is the outlined wordmark and a
   line of links. The build keeps the wordmark (outer outline only: an SVG
   erode-and-cut filter, so Syne's overlapping strokes leave no seams). Above it are
   the theme's newsletter, the shop's menu, hours and delivery areas, from Delivery and
   the menus. The time-of-day switch sits at the bottom.
7. **Phones.** There is no approved phone picture. Phones follow `GREENHOUSE.md` §7:
   the tab bar is solid glass (92% of the page colour with an 18 px blur and a hairline
   top), and the product page trades it for the poppy "Add to basket · price" bar.
   Panes stack number, picture, name and price, so a long or Arabic name never sits on
   the picture. My Account shows the greeting and recent orders first, then its pages
   as a row of pills.

## Cut-outs

- 182 of 193 product photos have a core cut-out (159 from a white ground, 23 already
  transparent). The other 11 show as photographs in a glass pane.
- Herbier follows Majorelle's rule: a black-ground cut-out whose rim score is above
  0.12 is refused. No demo product is affected.
- The rim score cannot pick out a cut that removed part of the subject. White grounds
  all keep a light rim (median 0.79), and the clean "Scarlet Romance" scores 0.87.
  "Bouquet of 25 red roses" (0.77) lost part of its white paper with the ground. So
  each product now has a box, "Photograph, not cut-out" (Product › General), and
  Herbier's demo import ticks it for that bouquet. It then shows as its photograph on
  its own ground in one glass pane, on the product page, in panes, the lens and the
  basket.

## Checks

- `php -l` on every Herbier file, `node --check` on `herbier.js` and `herbier-home.js`.
- `bin/build-zip.sh` passes, including the DOM-sink check (no `innerHTML` with data).
- No PHP notices on the home and 12 page types in EN, FR and AR.
- No horizontal overflow at 360, 390 or 1440 on the same 39 pages.
- axe-core WCAG 2 A/AA, no violations:
  - at 1440 on the same 39 pages;
  - at 390 on the home (EN, AR), the FR shop, an AR product and the journal;
  - on the open basket sheet, the basket page and the checkout, in EN and AR.
- Translations: `herbier-fr_FR` and `herbier-ar` have no missing strings.

## Not in the picture, worth knowing

- **WhatsApp sign-in** needs the Waabek key. For the sign-in stills it was set to a
  placeholder in the local `wp-config.php` only.
- **Order lines** keep the names stored on the order, so an Arabic receipt lists the
  products in English. A free gift's line reads "Free" (مجانًا, Offert). The receipt's
  date is spelled in the page's language from the theme's own month names, so it
  reads in Arabic and French even without WordPress's language packs. Delivery's
  "delivery day" line still uses WordPress's month names, which need those packs.
- **The policy pages** name the shop ("Kech Flora") until the owner fills in the legal
  details in General › Shop details; the clauses for the details left empty are left
  out. That is the owner's data, not the template.
