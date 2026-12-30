# Herbier — the third template

> **Look: see `GREENHOUSE.md`.** The owner approved the Greenhouse direction
> on 11 December 2026. It replaces the specimen-plate look described below
> (palette, fonts, the banned list's pills and rounded glass). The mechanics
> and decisions in this file stay unless GREENHOUSE.md says otherwise.

Yalla Flora ships three templates: **Atelier** (the first, stays), **Majorelle**
(the second), and **Herbier**. Herbier must look like no other flower shop
and no other WordPress theme. If a screen of Herbier could be mistaken for
Atelier, Majorelle or a stock theme demo, it is not done.

Herbier uses the same content as Majorelle: `demo/catalog-full.json` (all 193
products, no exceptions) and every page in `demo/majorelle/` (see
`MAJORELLE.md` for the content contract). Only the design and the renderers
differ. The shop owner picks it in Flora Admin › Design › Template; the demo
importer offers it as its own demo.

## The idea

The shop as a living herbarium and a precise instrument. Each product is a
**specimen plate**: catalogue number (No. 017), botanical name where the
flowers are known, stem count, colour swatches taken from its own photo,
hairline rules and measuring ticks. Editorial, exact, quiet luxury, with
motion that feels engineered, not decorative.

## What is banned (Atelier and Majorelle vocabulary)

- Arched image frames, wax seals, khatam stars, zellige lines, botanical
  line drawings as ornaments.
- Fraunces, DM Sans, Amiri, IBM Plex Sans Arabic.
- The centred-wordmark masthead, pill buttons, soft rounded cards, cream
  paper backgrounds with rose accents.
- Stock "hero photo + headline + button" first screen.

## Type and colour

- Two to three OFL families bundled in `assets/fonts/herbier/` (no CDN): a
  high-contrast display serif or a sharp grotesk for numbers and headings,
  a mono or grotesk for data (catalogue numbers, prices, stem counts), and a
  modern Arabic family of matching weight (Kufi-style or Readex-like, not
  Naskh). Licences go in `readme.txt`.
- Palette: near-black ink and bone white, with **colour coming from the
  flowers themselves** (see Spectrum). One sharp accent at most.
- Sharp corners, 1px hairlines, a visible 12-column grid on wide screens.

## Signature features (each must exist and work)

1. **Spectrum.** On import (and on product save) the theme samples each
   product's main image with GD (no external service) and stores 3–5
   dominant colours as product meta. The shop gets a "shop by colour" strip:
   a continuous gradient of every product's colour, sorted by hue; clicking a
   point filters the shop. Product plates show their swatches.
2. **Stem counter.** Where the name or a variant gives a stem count (12, 51,
   101 roses…), the product page draws that count as an SVG stem field that
   animates in. Price per stem shown beside it.
3. **Living clock.** Header shows Marrakech time and the same-day cut-off
   from the delivery settings: "Same-day: 2 h 14 min left" turning to
   "Tomorrow from 09:00" after cut-off. No invented times: read the admin's.
4. **Time of day.** The palette shifts by the shop's local time: dawn, day,
   dusk, night. Every phase stays light (night is a dimmer blush and cream,
   never black bands): the owner rejected a dark flower shop. A true dark mode
   may exist only as an admin option, off by default. The owner can switch the
   shifting off or force one phase.
5. **Morphing navigation.** View Transitions API: the product image on a card
   morphs into the product page's image; the shop filter changes animate.
   Plain navigation where unsupported.
6. **Scroll choreography.** CSS scroll-driven animations
   (`animation-timeline: view()`) with an IntersectionObserver fallback:
   petal-shaped `clip-path` image reveals, a pinned horizontal collection
   rail, numbers that count up. `prefers-reduced-motion` turns all of it off.
7. **Card preview at checkout.** The gift-message step shows the card being
   written live, in a real card layout with the sender's name.
8. **Index view.** The shop has two views: the plates grid and a dense
   index (table of No., name, stems, colours, price) for fast browsing,
   remembered per visitor.

## Every page, nothing shortened

Home, shop (all categories and filters), product (simple and variable),
cart, checkout (the four delivery steps), thank-you, account, sign-in
(WhatsApp and email), search, 404, every page in `demo/majorelle/pages/`,
the journal and its posts, the policy pages with their table of contents,
and the marketing pieces (popups, flash sale, gift add-ons, offers) in the
Herbier style. RTL Arabic is designed, not mirrored: check every screen in
Arabic.

## Editors

Every Herbier section works in the Yalla Editor and as an Elementor widget,
like Majorelle's.

## Rules

Code lives under `inc/modules/herbier/`, `template-parts/herbier/`,
`assets/css/herbier*.css`, `assets/js/herbier*.js`; classes are prefixed
`hb-`. No external requests at runtime, no new plugins, PHP 7.4, WordPress
6.0+, icons from Material Symbols only. Screenshots of every screen in EN and
AR, desktop and phone, go in `docs/screens/herbier/`.

## Decisions

Recorded while building Herbier; each one can be revisited.

- **Where Herbier plugs in.** Herbier is the module `inc/modules/herbier/`
  (added to `yf_module_order()`), inert unless it is the active template.
  It reads the choice through `yf_template()` when the shared template
  switch defines it, otherwise through the setting `design.template`
  (`atelier | majorelle | herbier`), and registers itself on the
  `yf_templates` filter. Until the shared switch lands it also adds the
  Template tab to Flora Admin › Design (skipped when a Template tab already
  exists) plus its own Herbier tab. An administrator can preview it on any
  address with `?yf_template=herbier`.
- **Whole templates, not patched parts.** Herbier swaps the page template on
  `template_include` (`template-parts/herbier/templates/<route>.php`) and
  draws its own header and footer, so no Herbier screen falls back to
  Atelier's look. Shared components that other modules print (mini basket,
  sign-in, checkout steps, flash sales, offers, popups) keep their markup;
  Herbier re-points the shared `--yf-*` tokens at its own and restyles
  them in `herbier-marketing.css` / `herbier-shop.css`.
- **Fonts.** Newsreader (display, at its largest optical size and light
  weights; Majorelle took Bodoni Moda, so Herbier keeps away from Didones),
  Geist Mono (data:
  catalogue numbers, prices, stems, labels) and Readex Pro (Arabic, and the
  Latin body text, so Arabic and Latin share one family). All OFL, from the
  `@fontsource-variable` packages, bundled in `assets/fonts/herbier/`.
  Arabic headings are Readex Pro at light weights; the italic accent of a
  Latin headline becomes the accent colour in Arabic (Arabic has no italic).
- **Palette.** Bone `#f2f1ec` and ink `#121211`, hairlines, one accent
  (`#d8401f`, editable). Product photographs are mounted on a slightly
  darker "plate" paper with `mix-blend-mode: multiply`, so the studio white
  of the photographs sinks into the page.
- **Time of day.** Dawn 05–08, day 08–17, dusk 17–20, night 20–05, by the
  shop's own time zone (WordPress settings). Set before the first paint by
  an inline script; the setting can follow the clock, stay on day, or force
  dawn, dusk or night.
- **Catalogue numbers.** Each product gets `_yf_hb_no` once, in creation
  order (the demo imports in catalogue order, so No. 001 is the first
  product of the catalogue). New products get the next number. "Catalogue
  order" in the shop sorts by it.
- **Stem count.** Read only from facts: the product's own stems field or
  `stems` attribute, a variation's stems attribute, or a number followed by
  a flower word in the product's name ("12 Red Roses", "101 roses");
  sizes (cm, g, kg, ml, pieces) are ignored. No count, no stem field.
- **Botanical names.** Only the genus, and only from a flower word in the
  English product name (Rosa, Lilium, Tulipa…). Satin and artificial
  flowers get none.
- **Spectrum.** GD, no service: the photograph is reduced to 56×56, the
  studio background (the colour of the four corners) and greys are set
  aside, the rest is grouped by hue and lightness with the centre weighted
  more, and 3–5 groups are kept. Pale, warm tints (cream and ivory petals)
  are judged by chroma, not HSL saturation, so white roses read as white.
  The swatches always come from the photograph; the colour *family*
  (`_yf_hb_family`) comes first from a colour word in the product's own
  name ("12 White Roses", "Orange roses box") and only then from the
  photograph, because wrapping paper and foliage fool any sampler. Two
  filters: `?colour=<family>` (the family chips) and `?hue=<0-359>` (a point
  of the strip, ±18°; `n` for neutral). On a category or tag the strip
  shows that listing's specimens only.
- **The visitor's light.** When the palette follows the clock, the footer
  offers Shop's clock · Dawn · Day · Dusk · Night; the choice is kept in the
  visitor's browser only.
- **Search.** The site search lists matching specimens (as plates, with a
  link to the full product search) above pages and journal entries; the
  search layer keeps the theme's live suggestions.
- **Pinned rail.** A `products` section in the carousel layout becomes a
  rail that holds the page while its plates pass (sticky panel, the track
  moved by scroll); plain horizontal scrolling on phones and with reduced
  motion.
- **The living clock** reads Delivery's cut-off, delivery days and slots
  (`yf_delivery_day()`, `yf_delivery_earliest()`); after the cut-off it
  names the first slot of the next open day ("Tomorrow from 10:00").
- **Content.** Pages render the section maps of `demo/majorelle/pages/`
  directly from the files (by the page's demo key) unless the page has
  `_yf_sections` meta or a builder layout of its own, so every page is
  complete without copying content into the database. Eyebrows that start
  with "No. 01 —" lose that prefix: Herbier numbers its sections itself
  (§ 01, § 02…). Majorelle's tones map to Herbier's three: plain, field,
  ink.
- **Demo.** "Herbier template" is its own mode in Flora Admin › Demo
  (through new `yf_demo_modes`, `yf_demo_plan` and `yf_demo_run_step`
  filters in the demo steps). It imports the full catalogue, every
  Majorelle page and journal entry, the Majorelle menus and settings,
  samples Spectrum, numbers the products and switches the template. It
  sets the time zone to Africa/Casablanca only when the site still runs on
  UTC.
- **Translations.** Herbier's strings live in `languages/herbier-<locale>.po/.mo`
  and join the `yalla-flora` domain when the theme's file for that locale
  loads, so they never collide with edits to the main catalogues.
- **Screenshots** in the repository are one representative set per page
  type and language (EN and AR, desktop and phone): JPEG, quality 80, at most
  1440 px wide, the top 2,400 px of a desktop page and 2,000 px of a phone
  page. About 15 MB in all. Full-length captures of every page stay out of
  git.
- **Checkout.** The checkout keeps the delivery module's steps and script
  (from, for, where, when, card, review and pay); Herbier restyles them as
  a numbered record and replaces only the card step's part
  (`template-parts/herbier/delivery/checkout/step-card.php`, through the
  shared part lookup) with a card folded open: the recipient, the delivery
  day and the bouquet's number on one page, the words as they are typed and
  the sender's name (or "A secret admirer") on the other. The field names
  and data attributes are the module's, so saving and validation do not
  change. In Arabic the card opens the other way.
- **Receipt.** `template-parts/herbier/woocommerce/checkout/thankyou.php`:
  the order number set large, the bouquets with their catalogue numbers,
  the totals, the delivery record and the card as it will be written, and
  "what happens next" following the order status (received, prepared, out
  for delivery, delivered). The delivery record part is shared with My
  Account › Order.
- **Wording.** Herbier says "basket", like every module, rather than a word
  of its own.
- **Builder canvases.** When the theme's own `header.php`/`footer.php` are
  used (the Yalla Editor canvas, a plugin's template), Herbier's parts
  replace Atelier's through the part lookup (`layout/header`,
  `layout/footer`, `layout/drawer`, an empty
  `layout/newsletter-band`), and the promise strip under the header steps
  aside for the living clock.
- **Editors.** Every section type of the contract, plus the colour strip,
  is registered with the theme's section registry as `hb-<type>`: a Yalla
  Editor widget (`flora-hb-<type>`) and an Elementor widget (category
  "Flower shop") with the same controls, keyed like the content files. A
  Herbier widget placed while another template is active is wrapped in
  `.hb-scope`, which carries Herbier's tokens, and loads its stylesheets.
  Reveals show at once inside a builder's preview.
- **Contrast.** Every palette (dawn, day, dusk, night) passes WCAG 2 AA text
  contrast, and every page, post and shop view passes axe-core's WCAG 2 A/AA
  rules in EN, FR and AR (104 URLs).
  The dim grey and the signal red were darkened for that (day red `#c2381a`).
  Dark bands (ink sections, footer) carry their own red and re-declare the
  shared colour aliases, so theme links and components inside them follow
  the band rather than the page. A custom accent set in Design › Herbier
  replaces the day red only.
- **Keyboard.** Navigation panels open from their button (or on hover), not
  on focus, so Tab walks the top level; Escape closes a panel and returns
  focus to its button.
- **No black by default.** The owner ruled out a dark flower shop. Every
  phase is light: night (20–05) is a dimmer blush and cream paper. Two
  Design › Herbier options, both off by default: *Dark night palette* (on:
  the `hb-dark` class turns night dark) and *Dark bands* (off: ink sections
  and the footer are drawn on deep cream, through the `hb-soft` class that
  swaps the inverse tokens). Contrast stays AA in every combination.
- **Cut-outs.** At import (demo step "Cut-outs") and in the background when
  a product gets a new main photograph, `inc/modules/herbier/cutout.php`
  makes a transparent WebP of the photograph as an extra attachment
  (`_yf_hb_cutout` on the photograph, `_yf_hb_cutout_of` on the cut-out;
  `yf_hb_product_cutout()` returns it). The original is never changed. PHP
  GD only: a plain white or black ground is recognised from the border; a
  strict, edge-stopped flood fill from the border takes the ground, a gentler
  pass takes smooth neutral shadows and the rim, small cut-off specks are
  dropped, and the rim gets partial alpha with the ground's tint removed.
  White flowers: the strict pass only takes near-exact ground colour and
  stops at any brightness edge, and holes enclosed by the bouquet are kept,
  so white petals survive. A photograph is left without a cut-out when its
  ground is not plain, or on a black ground when much of the subject is
  itself near-black (chocolate cakes, black boxes). On the demo catalogue:
  178 of 193 made, about 0.7 s each. Cut-outs are hidden from the media grid
  and deleted with their photograph.

### Greenhouse (approved 11 December 2026, docs/GREENHOUSE.md)

- **Stage 1, foundation.** Syne 800/700, Manrope (variable), Space Mono
  400/700 and Alexandria 400/700 from @fontsource replace Newsreader, Geist
  Mono and Readex Pro, with size-adjusted local fallbacks so lines do not
  jump while the fonts arrive. Tokens are `--hb-*`; Design › Herbier prints
  the admin's colours after the sheet. The older token names (`--hb-fg`,
  `--hb-signal`…) stay as aliases so pages not yet redrawn keep working.
- **Readable accents, computed.** Poppy (#FF4D2E) and the quiet grey fail AA
  as small text on sage and sky, so Herbier computes darker tones of
  whatever colours the admin sets: `--hb-poppy-t` and `--hb-mute-t` (4.5:1
  on every light ground: paper, footer sage, sky, sale apricot, night) and
  `--hb-poppy-d` for display sizes (3:1). Text on a poppy fill uses ink.
- **The sun.** Sunrise and sunset come from PHP's `date_sun_info()` at the
  location of the shop's time zone (filter `yf_hb_sun_place` for exact
  coordinates). The header arc, the sky's sun and the words ("sun high",
  "after sunset") follow it; nothing is a fixed hour. The sky phases (dawn
  05–08, day 08–17, dusk 17–20, night 20–05) stay as they were and blend over
  60 s. Night is a dim lavender-blue and cream sky; the dark night is the
  admin option, off.
- **Review time.** On a local install only, `?hb_at=12:15` previews a page
  at that time of today (clock, sun, cut-off together), so review captures
  can show the midday sun of the approved picture. Production ignores it.
- **Wordmark.** "kech·flora" is the shop's own name in lower case, its words
  joined by a poppy middle dot, so it follows the setting.
- **Header.** Search and the account moved into the menu sheet: the approved
  header has the wordmark, the sun-clock and Shop · language · Menu · bag
  only. Below 1100 px the clock keeps the cut-off line, below 860 px it
  leaves the header (phones read it in the menu and on the home's sky).
  Phones keep the wordmark, Menu and the bag; the menu's search suggests
  products as one types (`[data-yf-suggest]` in `layout/menu.php`).
- **One cut-out pipeline.** `inc/modules/herbier/cutout.php` is retired.
  `yf_hb_cutout()`, `yf_hb_product_cutout()`, `yf_hb_cutout_make()` and
  `yf_hb_cutout_rebuild()` wrap core (`inc/core/image-tools.php`); the demo
  step calls core. `inc/modules/herbier/upgrade.php` deletes Herbier's old
  cut-out attachments (`_yf_hb_cutout_of`) twenty at a time from the admin
  and WP-Cron, keeping the photographs (178 removed on the demo; core then
  cut 182 of 193). Photos without a cut-out sit in a glass pane
  (`yf_hb_cut_img()`).
- **Footer.** The old coordinates line is gone (not computed from settings);
  cities, hours and contact come from the settings, and the shared contact
  helper already drops placeholder emails.
- **Stage 2, the home.** `yf_hb_greenhouse_home()` is the home: the BLOOM
  hero, the Colour Bloom with its families, the corridor, the sun sale and
  the Index, each a section type (`bloomhero`, `colourbloom`, `corridor`,
  `sunsale`, `catalogue`) in the Yalla Editor and Elementor
  (`flora-hb-<type>`). A front page saved with its own Greenhouse sections
  draws those; a builder layout still wins. The Majorelle home content is no
  longer drawn by Herbier. The app, added later before the Index, is the core
  section (`flora-app` in the editors).
- **One product table.** `inc/modules/herbier/greenhouse.php` builds every
  product's facts once (number, name, prices from WooCommerce including the
  live sale, stems, family, colour, hue, core cut-out, collections,
  best-seller rank, same-day), cached per language, currency and sale, and
  bumped when a product, a collection or Marketing changes. The page gets it
  once as `<script type="application/json" id="hb-rows">` (≈50 KB); the bloom
  and the Index draw from it. Best sellers are the "Best sellers" collection
  ranked by units sold, then catalogue number; "same-day" is membership of
  the same-day collection (filters `yf_hb_best_slugs`, `yf_hb_sameday_slugs`).
- **Hero products.** Design › Herbier › Hero products, else the best sellers
  whose cut-out is at least as tall as it is wide. The tag's "Family" is the
  colour family read from the photo. The giant word's O's (and zeros) are
  outlined; a word without them is solid.
- **Colour Bloom.** The petals are SVG drawn in PHP (the bloom is there
  without script). Length 120 + 250 × the log of the price between the
  shop's own cheapest and dearest product. The notch at the top marks the
  petal the lens reads; the wheel turns the bloom only while the pointer is
  over the disc, so the page still scrolls around it.
- **Corridor.** Ten panes from the largest collections (Best sellers and the
  same-day collection are left out: the first is the Index's tab, the second
  is the door), each shown by its best product that has a cut-out, tinted
  from that product's colour. 3D and pinned from 900 px with motion on;
  otherwise a horizontal swipe at ±8°.
- **Sun sale.** Only the live flash campaign from Marketing, never an
  invented one; its name, discount, products and end. The sun travels from
  the campaign's start to its end. With more than a day left the digits are
  days · hours · minutes. The attributes are `data-hb-*`: the theme's shared
  countdown ticks every `[data-end]` and would have rewritten the section.
- **Index.** The first rows are drawn on the server, the rest come from the
  table as the list scrolls (twenty at a time). The "+" uses the theme's own
  in-place add (`data-yf-add`) and Herbier adds the flight into the bag.
- **Review fixes (stage 1).** No "§" in kickers ("01 · About us"); the
  footer's wordmark is measured to its width (CSS estimate from the name's
  length, then script); no empty band above the footer; long footer menus in
  two or three columns; back-to-top steps aside while the phone tab bar
  shows; an empty bag is quiet glass with a mute count; every product
  picture is the core cut-out or the glass pane (`yf_hb_att_img()`, same
  arguments as `wp_get_attachment_image()`), and the rulers are gone.
- **Stage 2 review fixes.** BLOOM is measured to its width (`data-hb-fit="shrink"`:
  only ever smaller than the sheet's size, 16 px clear each side), so a phone
  or a long word of the admin's never cuts it. The phone hero keeps the tab
  bar's height + 12 px clear. The lens's product rises out of the lens
  (about 77% of its diameter) with a two-line name. The bloom opens on the
  best-selling bouquet (stems and a cut-out) of the largest family. With no
  hero products set, the hero prefers best sellers whose core cut-out has a
  low rim score (below 0.06), then the cleanest of the rest; the admin's own
  choice is never changed. The sale's arc is a full dashed circle cut by the
  section's bottom; the sun keeps to its upper part (135° at the start, 45°
  at the end) and the digits sit under its path. Section stills are taken
  with the fixed chrome hidden (the second tab bar was the capture's own).
- **Stage 3 (every other page).**
  - *Shop and category*: a sky head with the real counts (gifts, colour
    families), the two-tone title, the category's best seller as a cut-out
    on glass petals, the mini Colour Bloom (turnable, families as chips), a
    sticky glass bar (search, Filter, order, Index/Panes); the view is
    remembered. On phones the order and filters live in the Filter sheet.
  - *Product*: the full sky, the cut-out on nine glass petals tinted from the
    photograph's own head colour, the glass tag (No., family, swatches,
    stems, "Arrives today · 1 h 51 min", live from Delivery's promise
    deadline through the clock script's `data-tpl`), other views as glass
    buds. The delivery choice (Today before the cut-off, Tomorrow from the
    first slot, Pick a date and an hour from Delivery's slots) is Herbier's
    own field (`yf_hb_when_*`, woocommerce.php) and writes Delivery's session,
    so the checkout opens on it. Add-ons grow on a leaf stem. On phones a
    poppy "Add to basket · price" bar replaces the tab bar and steps aside
    while the form's own button is on screen.
  - *Basket*: the drawer is a floating glass sheet (bottom sheet on phones)
    on a light blurred backdrop: cut-outs (`woocommerce_cart_item_thumbnail`,
    also the basket page and checkout), pill steppers, Marketing's free-gift
    meter, Delivery's line, an ink Checkout pill.
  - *Checkout*: every step is a bud on one leaf stem (closed bud, poppy when
    open, leaf with its number when done); the body opens as a glass pane.
    Fields are glass pills. The folded card is kept, restyled (Syne mark
    with the poppy dot, Manrope writing, leaf ticks). Steps, fields and
    scripts stay Delivery's. Place order is the poppy pill.
  - *Receipt*: a sunrise sky (the dawn layer whatever the hour), the order
    number in Syne with a poppy "N", lines as glass panes with cut-outs, the
    next steps as buds on a stem. Its title is Herbier's own string, so it is
    translated without WooCommerce's language pack.
  - *Account and sign-in*: glass panes; sign-in opens on WhatsApp when the
    Waabek key is set (Auth's own order), then email.
  - *Journal, posts, pages, policies*: sky header, Syne titles, an 18 px
    Manrope reading column, the table of contents in a glass rail (the
    current section an ink pill).
  - *404*: an outlined "404" in Syne with one wilted petal falling past it,
    a search pill, best sellers as panes. Outlines (here and the footer's
    wordmark) are drawn with an SVG erode-and-cut filter, so only the outer
    contour shows: Syne's overlapping strokes left seams inside letters with
    `-webkit-text-stroke`. The footer's 25% tone is in the filter, so axe
    does not read it as low-contrast text.
  - *Marketing*: glass and poppy for flash sales, offers, codes, goals,
    bands and popups. Popups open when the shop set them to and sit on a
    light blurred scrim, never a grey dim. No italic accent face anywhere.
  - *Found on the way*: translated slugs (`/fr/commande/`, the Arabic
    checkout) were not resolved on servers that pass `PATH_INFO` (PHP's own
    server, some FastCGI set-ups), so the Arabic and French receipt pages
    were 404 there. The i18n parser now maps `PATH_INFO` too and puts it back
    after parsing.
- **Stage 3 review and stage 4/5 (phone pass and proof).**
  - The Colour Bloom's lens never puts text on the product. On desktop, from 1200 px,
    the product rises above its name (insets in px, not percentages of the wheel). From
    761 to 1199 px and on phones, the lens is a clean window, the bar under the bloom
    carries the name, and on phones the product rises out of the lens at about 150 px.
  - The phone tab bar is solid glass. Panes stack number, picture, name and price. A
    checkout step's pane takes the full width under its bud on phones. My Account on
    phones shows the greeting first and its pages as pills.
  - Cut-outs: Majorelle's black-rim rule, plus the product box "Photograph, not
    cut-out" (`_yf_hb_photo`, filter `yf_hb_use_cutout`). The demo ticks it for the
    bouquet of 25 red roses. WordPress's untouched sample post is trashed by
    Herbier's demo with Majorelle's own function.
  - Proof in `docs/GREENHOUSE-PROOF.md`: stills, side by sides, owner captures, clips
    and checks.
