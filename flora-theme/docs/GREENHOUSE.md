# Greenhouse: the approved art direction for Herbier

**Status: approved by the owner on 11 December 2026.** This is the visual
direction for the Herbier template and replaces Herbier's earlier
"specimen plate" look. Herbier's mechanics stay: the module, catalogue
numbers, stem counts, colour families, time of day, card preview, receipt,
importer, editors and translations (see `HERBIER.md`, "Decisions"). Only the
visual layer changes. Where this file and `HERBIER.md` disagree, this file
wins.

The approved pictures are the reference. Build them, then make them move:

- `art-direction/herbier/home-1.jpg`: sun-clock header, BLOOM hero, stem
  slider, Colour Bloom, Greenhouse corridor, start of the sun sale.
- `art-direction/herbier/home-2.jpg`: sun sale, the Index, three phones,
  footer.
- `art-direction/herbier/source/herb.html` and `herb-data.json`: the mockup,
  with exact sizes, colours and spacing. It needs cut-outs and fonts that are
  not in the repo, so read it as a specification, not a page to open.

The black rail on the right of each picture explains each numbered pin in
Arabic. This file says the same in English, with the rules that make it
buildable.

How Herbier must differ from Majorelle, the other template:

- Majorelle is a pearl-and-blush stage under a spotlight, a rose accent, and
  Bricolage Grotesque.
- Herbier is a sunlit greenhouse: sky, sage and leaf, a poppy accent, wide
  Syne capitals, and the sun's movement as the clock.
- Herbier never uses Majorelle's pieces: its ring, bento, ranks, scene,
  spectrum bars, or the pearl/blush palette.
- Like Majorelle, it is light at every hour, never a dark shop.

## 1. The idea in one line

A glasshouse in the sun. The page's sky follows the hour in Marrakech, the
flowers open as you scroll, and the whole catalogue is one bloom of 193
petals, coloured by the flowers themselves.

## 2. Tokens

The tokens are CSS custom properties under `--hb-*`, set in Flora Admin ›
Design › Herbier, with these defaults. Nothing is hard-coded in components.

| Token | Default | Use |
|---|---|---|
| `--hb-bg` | `#F3F5EF` | page (pale sage paper) |
| `--hb-ink` | `#15201A` | text, dark pills, the bag |
| `--hb-mute` | `#7A867E` | secondary text, mono labels |
| `--hb-hair` | `rgba(21,32,26,.12)` | hairlines, index rules |
| `--hb-poppy` | `#FF4D2E` | the one accent: second word of titles, dots, active, sale |
| `--hb-leaf` | `#2E6B4E` | stems, leaves, "same-day room" label |
| `--hb-sky-*` | see §4 | the hero's sky, per time of day |
| `--hb-glass` | `linear-gradient(140deg,rgba(255,255,255,.62),rgba(255,255,255,.28))` | glass panes and chips |
| `--hb-glass-edge` | `rgba(255,255,255,.85)` | glass border, with an inner top highlight |
| `--hb-shadow` | `0 30px 60px rgba(30,60,45,.10)` | cool green shadow, never grey or black |

- **Glass:** `backdrop-filter: blur(18px) saturate(150%)`, a 1px edge, and an
  inset highlight of `inset 0 1px 0 rgba(255,255,255,.9)`.
- **Radii:** 24–26px for panes and tags, 40px for pills.
- **Poppy contrast:** poppy on sage fails AA for small text. Use it only at
  display sizes, for dots and for fills. Small poppy text uses a darker
  variant, for example `#D93A1C`. Every combination must pass WCAG AA, as
  `HERBIER.md` "Contrast" already requires.

## 3. Type

All fonts are OFL, from `@fontsource`. Bundle them as woff2 in
`assets/fonts/herbier/`, with licences in `readme.txt`. They replace
Newsreader, Geist Mono and Readex Pro in Herbier, so remove those from
Herbier.

| Role | Family | Use |
|---|---|---|
| Display | **Syne** 800 (and 700) | the BLOOM word, section titles, product names in the Index, prices on tags; `letter-spacing:-.045em`, `line-height:.86` |
| Text | **Manrope** variable | body, ledes, buttons, labels |
| Data | **Space Mono** 400/700 | catalogue numbers, prices, stem counts, kickers; uppercase, `letter-spacing:.06em`, 11.5px |
| Arabic | **Alexandria** 400/700 | every Arabic string, headings at 700 |

- **Titles:** two lines. The first is ink. The second, or its key word, is
  poppy: "Every flower, one **bloom.**", "Walk the **greenhouse.**",
  "All 193, by **name.**" The title size is 92px at 1440 and scales with
  `clamp()`.
- **Kicker:** a poppy 8px dot, then mono text ("All 193 · read from their
  photos").
- **Arabic:** the same two-tone rule applies. Never italic, never
  letter-spaced.

## 4. The sky (time of day, recoloured)

Herbier already switches between dawn, day, dusk and night by the shop's
time zone, and its controls stay as they are. Only the colours change. Each
phase is a vertical gradient behind the hero that settles into `--hb-bg`
lower down the page:

- **Dawn:** pale blue to rose cream.
- **Day:** `#D6E8F3` → `#EAF0EE` → `#F7EEE6` → `--hb-bg`, as in the mockup.
- **Dusk:** peach and apricot.
- **Night:** dim lavender-blue and cream. It is still light. Dark night stays
  an option, off by default.

A soft sun (a radial glow) sits in the sky. Its height follows the hour, and
it sets behind the BLOOM word at dusk. Phases blend over about 60 s, never a
hard switch.

## 5. Cut-outs and colour

- **One pipeline.** Products stand in space as cut-outs, like the mockup:
  never a white box, never a photo inside a card.
- **Core function.** Use the core function in `inc/core/image-tools.php`:
  - `yf_img_product_cutout( $product_id )`, or `yf_img_cutout( $att )`.
  - It holds Herbier's own method, moved into core, and accepts 182 of 193.
  - Herbier's `yf_hb_product_cutout()` and the other `yf_hb_*` cut-out
    functions become thin wrappers around core.
- **Retire the duplicate.**
  - `inc/modules/herbier/cutout.php` is retired, and its demo step uses core.
  - On upgrade, delete the extra attachments it made (`_yf_hb_cutout_of`)
    in batches, and keep the originals.
  - After that, only one cut-out pipeline remains in the theme.
- **Photos without a cut-out** (11 of 193) show in a rounded glass pane with
  the photo inside. They never show as a bare rectangle.
- **Colour.** Swatches and families come from Herbier's own colour data
  (`_yf_hb_family` and its swatches) or from core's `_yf_rgb`. Use whichever
  is the better reading, but keep one source per screen.

## 6. Home page, section by section

The pins in the pictures:

1. **Sun-clock header.**
   - On the left, the wordmark "kech·flora", with a poppy middle dot.
   - In the centre, a glass pill with a small arc. The sun moves along the
     arc with the time in Marrakech. Beside it: "Marrakech 12:15 · sun high"
     and "Same-day: 2 h 44 min left". The cut-off comes from the Delivery
     settings, and after it the pill reads "Tomorrow from 10:00".
   - On the right, glass pills (Shop, language, Menu) and an ink bag with
     the count in mono.
   - The header turns to glass after 40px of scroll.
2. **Sky.** See §4.
3. **BLOOM hero.**
   - A giant word: Syne 800, 228px at 1440, letter-spacing -.06em. The two
     O's are outlined (a 2px ink stroke) so the sky shows through them.
   - Behind the bouquet, 7–9 glass petals (translucent coral, white edge)
     fan out from the base.
   - On first paint they are closed into a bud. As you scroll, they open,
     and the bouquet rises out of them.
   - The bouquet is a cut-out about 560px tall, with a soft green
     drop-shadow.
   - **The word:** by default it is BLOOM in every language. In Arabic and
     French, the admin can set their own word in Design › Herbier.
4. **Stem slider.**
   - On the right, a leaf-green stem with leaves, and five products as buds:
     62px glass circles with the cut-out inside.
   - The active bud is 92px, white, with a poppy halo and its name in mono.
   - Clicking a bud, or auto-advancing every 6 s, swaps the hero bouquet:
     the old one sinks into the petals and the new one rises.
   - The glass tag shows No., Same-day, name, Family and Price (with the
     sale price struck through). It updates with the bouquet.
   - **Which products:** the admin's hero products. If none are set, use
     the best sellers that have cut-outs.
   - **Below the hero:** a lede ("**193 flowers**, read by colour…" with the
     real count), an ink pill "Open the greenhouse →", and "Scroll · it
     opens" with a poppy line.
5. **Colour Bloom.** A radial flower, in SVG or canvas:
   - Every product is one petal: its colour from its photo, its length
     `120 + 250 × log-scaled price`, sorted by hue around the circle.
   - The centre is a glass lens holding the product under it: its cut-out,
     name, and "Reds · 719 MAD".
   - **Turning it:** drag (mouse or thumb), the wheel, or the arrow keys. It
     has inertia and snaps to a petal.
   - **Click:** clicking the centre opens the product. Clicking a petal
     brings it under the lens.
   - **Entrance:** the petals grow in, staggered, when the section enters.
6. **Colour families.**
   - The list on the left gives real counts (Reds 102, Pinks 14…).
   - Hovering a family dims the other petals. Clicking it keeps only that
     colour and links to the shop filtered by it (`?colour=`).
   - The active family is set large in Syne.
7. **Greenhouse corridor.**
   - The categories are glass panes on both walls of a 3D corridor
     (CSS `perspective`, `translate3d`, `rotateY ±52°`).
   - Each pane shows its number, its gift count, its cut-out and its name in
     Syne.
   - Scrolling walks you down the corridor: the section is pinned, and the
     panes slide past and come close.
   - At the end there is a lit arched door: the "Same-day room · 80 ready
     today", with the real count, linking to the same-day collection.
   - Tapping a pane enters its category.
   - Arrows and "Scroll to walk · tap a pane to enter" sit below.
   - **Phones:** use a horizontal swipe of panes at a gentle angle, not
     pinned.
8. **Sun sale.**
   - The section has a warm apricot gradient. A dashed arc spans it, and a
     sun moves along the arc as the offer runs out. It sets at the end time.
   - The digits are huge (Syne 150px) with poppy colons, labelled "Hours ·
     minutes · seconds left".
   - The offer products float as glass chips: cut-out in a white circle,
     name, struck price, new price.
   - **Data:** the title, discount, end time and products all come from
     Marketing (the flash sale). With no running sale the section hides.
     Never invent an offer.
9. **The Index.**
   - Every product by name in one giant list: rows 86px tall, with No.,
     the name in Syne 36px, stems, a colour dot, the price (struck and new),
     and a round "+".
   - Filter tabs with real counts: All, Best sellers, On offer, and the
     categories.
   - More rows load as you scroll ("10 of 193 · the list keeps going as you
     scroll"). This is the Index view of `HERBIER.md` feature 8, now the home
     section too.
   - Badges ("Best seller · 1") sit above a name, in poppy mono.
10. **Index hover.**
    - The hovered row tints poppy and its name slides 18px.
    - The product's cut-out floats beside the pointer, tilted, with an offer
      stamp (a rotated poppy disc, "-10%") when the product is on sale.
    - The "+" fills poppy and adds to the basket in place.
11. **Phones.** See §7.
12. **Footer.**
    - The sage band holds the giant outlined wordmark "kech·flora": Syne
      236px, a 1.5px stroke, and a poppy dot.
    - The link columns and the newsletter sit above the wordmark.
    - The legal row has © year, the policy links and EN · FR · العربية.
    - Cities and contact details come from settings. Placeholder emails are
      never shown (use `yf_is_placeholder_email()`).

The app stands between the sun sale and the Index; it came after the
pictures, so it has no pin. A phone walks along a frosted glass wall and
shows each flower behind it sharp and in colour, and visitors see it once a
store link is set or a store is marked as coming soon (Flora Admin › App).

## 7. Phones (designed for the thumb)

The third picture shows three phone screens.

- **Home:**
  - The sky, the clock line ("12:15 · sun high · same-day 2h 44m") and
    BLOOM at 84px.
  - The cut-out on small petals, with dots for the stem slider.
  - A glass product tag above the tab bar.
- **Bloom:** the colour bloom turns with the thumb, with the lens and a glass
  product bar under it.
- **Index:** a fast list (No., name, dot, price) with sticky scrolling tabs.
- **Glass tab bar:** Home, Bloom, Index, Saved, and a poppy bag with the
  count. It hides on the checkout.
- **Sizes:**
  - Tap targets are at least 44px.
  - The content stays clear of the tab bar: tab-bar height plus 12px.
  - Sections get `scroll-margin-top` under the header.
- **Overflow:** no horizontal overflow at 360px, 390px or 430px.

## 8. Every other page (same language, nothing shortened)

The owner approved the home picture, so the other screens follow its
language: sky, glass, Syne two-tone titles, cut-outs on light, mono data and
poppy accents. Every page listed in `HERBIER.md` is in scope.

- **Shop and category:**
  - A small sky header with a two-tone title, the real count, and the
    category's own best seller as a cut-out.
  - A **mini Colour Bloom** filter: about 240px, turnable, with families as
    chips.
  - Two views: **Index** (the default, the home's rows) and **Panes** (a
    grid of glass panes with the cut-out, No., name and price). The
    visitor's choice is remembered.
  - Search and filters: on desktop a glass bar under the header; on phones a
    "Filter" sheet.
- **Product:**
  - The product stands on the page's sky, with the time of day applied. Its
    own glass petals open behind it.
  - The stem field (`HERBIER.md` feature 2) grows up from the stem count,
    with the price per stem.
  - The glass tag shows No., family, swatches read from the photo, stems
    and "Arrives today · 1 h 51 min". The arrival time is live, from
    Delivery.
  - The delivery choice reads from Delivery: Today, Tomorrow, or Pick a date
    and hour.
  - Add-ons sit on a short leaf stem.
  - On phones, a sticky poppy "Add to basket · price" bar.
- **Basket:** a glass sheet: cut-outs, steppers, the free-gift meter from
  Marketing, the delivery line, and an ink "Checkout" pill.
- **Checkout:**
  - The steps stand as buds on one stem; a step opens as you reach it.
  - Keep the folded card preview (`HERBIER.md`, "Checkout"), restyled in
    this palette.
  - The steps, fields and scripts stay the delivery module's.
- **Thank-you:** the receipt (`HERBIER.md`, "Receipt") under a sunrise sky,
  with the order number in Syne.
- **Account and sign-in:** glass panes. Sign-in is WhatsApp first, then
  email.
- **Journal and posts:** a sky header, the title in Syne, and the reading
  column in Manrope at 18px.
- **Pages and policies:** a table of contents in a glass rail.
- **404:** an outlined "404" in Syne, with one wilted petal falling and a
  search pill.
- **Marketing pieces** (popups, banners, offers): glass and poppy. Popups
  open exactly when the shop set them to (Marketing › Popups), use a light
  blurred backdrop, and are never a grey dim.

## 9. Motion (all of it is required)

- **Ownership:** every animation is the template's own JS and CSS, with no
  library.
- **Hero:**
  - The petals open from a bud on load and open further with scroll.
  - The bouquet rises, and the stem slider swaps with a sink-and-rise.
  - The sun drifts.
- **Colour Bloom:** petals grow in a stagger, the bloom turns with inertia,
  and the lens reads out the product under it.
- **Greenhouse:** a pinned scroll walk down the corridor, with panes
  catching light as they pass (a moving glare strip) and the door glowing
  brighter as you approach.
- **Sun sale:** the sun travels the arc in real time, and the digits flip.
- **Index:** rows reveal as you scroll, the hover image follows the pointer
  with a lag, and the stamp spins in.
- **Shop:** filter changes use FLIP, and cards morph into the product page
  with View Transitions where supported.
- **Everywhere:**
  - Buttons get a magnetic pull, and the basket count bumps when you add.
  - Adding to the basket flies a cut-out into the bag.
- **Occasions:** festive effects (`inc/modules/festive/`) run on Herbier
  pages through the stage hooks (`data-yf-fx-*`).
- **Reduced motion:** `prefers-reduced-motion` turns motion off and shows the
  final states.

## 10. Performance

- **Images and scripts:**
  - Cut-outs are WebP: 360 px in lists, 900 px on stages.
  - Images below the fold are lazy.
  - The Colour Bloom draws from a JSON print on the page, with one request at
    most.
- **Animation cost:** pause offscreen animation (IntersectionObserver). Use
  no `backdrop-filter` on more than about 12 elements at once, and drop it
  on low-end phones (`(hover:none) and (max-width:480px)`, or a
  `deviceMemory` check).
- **Budgets:** LCP under 2.5 s on a mid phone; JS for Herbier pages under
  60 KB gzip; no layout shift from fonts (`font-display: swap` plus
  size-adjusted fallbacks).

## 11. Arabic and French

- **RTL is designed, not mirrored:**
  - The stem slider moves to the left, and the lede moves to the right.
  - The Colour Bloom turns the other way.
  - The corridor still walks forward.
- **Digits and units:**
  - Western digits everywhere.
  - Time units in Arabic read "1 س 52 د"; French reads "1 h 52 min".
  - Isolate mixed runs (`bdi`).
- **Translations:** every string is in `languages/herbier-*.po/.mo`, and
  product and post translations come from `_yf_tr_*`. No English text is left
  on AR or FR pages.

## 12. Admin

Design › Herbier gains:

- the token colours (§2);
- the sky mode (follow the clock, or force a phase);
- the BLOOM word per language;
- the hero products;
- whether the greenhouse is pinned;
- the Index's default sort;
- the dark-night option (off).

Every home section is a section type usable in the Yalla Editor and as an
Elementor widget (`flora-hb-<type>`), with the same controls.

## 13. Honesty rules for content

- **Numbers:** every number on screen is computed from real data: counts,
  prices, stems, colours, times and offers.
- **Copy:** no invented facts about Kech Flora (see `CONTENT.md`).
  - "193 flowers, read by colour and tied by hand, at the door in Marrakech
    today" is allowed. It is all true, and the 193 is computed.
  - Don't invent neighbourhoods, staff, founding years or sourcing.
- **Placeholders:** no email or phone placeholders on the front end.

## 14. Proof of done

- **Screenshots:**
  - Stills in `docs/screens/herbier/`: every section of the home, and every
    page type, in EN and AR at 1440 and 390, plus the FR home.
  - JPEG at most 1440 px wide, with only the current set kept.
  - One continuous full-page capture of the home (desktop EN, phone EN, phone
    AR) as `owner-*.jpg`, in parts no taller than 7000 px. Take it with the
    header only at the top, popups off, animations settled, and every reveal
    run.
- **Side by side:** each home section next to the approved picture, with a
  list of differences in `docs/GREENHOUSE-PROOF.md`.
- **Video:** WebM recordings of the hero opening, the bloom turning, the
  corridor walk, the sun sale, and the Index hover. Keep them out of git.
- **Checks:**
  - `php -l`, `node --check` and `bin/build-zip.sh` pass.
  - No PHP notices.
  - No horizontal overflow at 360, 390 or 1440.
  - axe-core AA passes on EN, FR and AR.
