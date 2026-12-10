# Light Stage: the approved art direction

**Status: approved by the owner on 10 December 2026.** It is the visual
direction for the Majorelle template, which replaces Majorelle's earlier
look. Majorelle's mechanics (templates registry, importer, section types,
pages, posts, checkout hooks) stay. Only the visual layer changes.

The approved pictures are the reference. Build them, then make them move:

- `art-direction/home-desktop-1.jpg` (hero, categories, flash sale, ring,
  best sellers)
- `art-direction/home-desktop-2.jpg` (product scene, colour, all products,
  add-ons, occasions, footer)
- `art-direction/home-mobile.jpg` (six phone screens)
- `art-direction/source/` holds the mockup HTML and CSS: exact sizes, colours
  and spacing. It needs the cut-outs and fonts that are not in the repo, so
  read it as a specification, not a page to open. Do not copy its
  `innerHTML` use: it is a mockup.

The black rail beside each picture explains each numbered pin in Arabic. This
file says the same in English, with the rules that make it buildable.

What the owner rejected, and why this direction exists:

- A dark stage. "A black flower shop?" A flower shop is light. No section,
  band or mode is dark by default.
- A plain editorial page. "Not advanced." This direction is a lit 3D stage
  where the flowers are the heroes.
- Anything traditional, and anything that looks like a free Envato demo. See
  `PREMIUM-BAR.md`, which still applies in full.

## 1. The idea in one line

A pearl-and-blush stage lit from above. Every product stands in space as a
cut-out object, never as a photo in a box. Everything moves and answers the
pointer.

## 2. Tokens

All colours are CSS custom properties under `--mj-*`, set from the admin
(Flora Admin › Design) with these defaults. Nothing is hard-coded in
components.

| Token | Default | Use |
|---|---|---|
| `--mj-bg` | `#FBF7F3` | page background (pearl) |
| `--mj-bg-2` | `#FFFDFB` | alternate band |
| `--mj-bg-3` | `#F6EEE9` | footer band |
| `--mj-ink` | `#1C1418` | text, dark buttons |
| `--mj-mute` | `#8A7F84` | secondary text, mono labels |
| `--mj-hair` | `rgba(28,20,24,.12)` | hairlines |
| `--mj-accent` | `#E3245C` | rose accent: badges, clock, active states, sale |
| `--mj-blush` | `#FFE3EA` | glow behind the hero and product scenes |
| `--mj-peach` | `#FFE6D6` | glow behind the ring and add-ons |
| `--mj-glass` | `linear-gradient(135deg,rgba(255,255,255,.82),rgba(255,255,255,.5))` | glass panels |
| `--mj-glass-edge` | `rgba(255,255,255,.95)` | glass border |
| `--mj-shadow` | `0 24px 60px rgba(120,40,70,.12)` | soft warm shadow |
| `--mj-radius` | `28px` (tiles, cards), `40px` (pills), `48px` (phone sheets) | |

Glass is `backdrop-filter: blur(20px) saturate(140%)` with an inside top
highlight `inset 0 1px 0 #fff`. When `backdrop-filter` is missing, use a
solid `rgba(255,255,255,.88)`.

Grain: a fixed SVG noise layer at `opacity .05; mix-blend-mode: multiply`.

## 3. Type

All OFL, bundled as local `woff2` with `font-display: swap`. No runtime
requests to font hosts.

| Role | Family | Settings |
|---|---|---|
| Display | Bricolage Grotesque (variable) | headings 800 weight, `font-stretch: 75%`, `letter-spacing: -.05em`, line-height .86; the second line of each heading is weight 200, stretch 100% (the "bold / hairline" pair is the signature) |
| Text | Inter Tight (variable) | 15–16 px body, 1.5 line-height |
| Labels and numbers | JetBrains Mono 400/500 | 11–12 px uppercase, `letter-spacing .08em`; prices, catalogue numbers, counts, countdowns |
| Arabic | Readex Pro (variable) | all Arabic text, display and body; headings 700, no condensed stretch |

Headline sizes on desktop: section titles 96 px, hero giant word about
500 px, category counts 150–330 px outline, best-seller ranks 400 px. On
phones: section titles 42 px, giant word about 168 px. Use `clamp()` between.

Outline numbers: `color: transparent; -webkit-text-stroke: 1.5px
rgba(28,20,24,.14)`. In RTL the numbers stay Western digits in mono.

The earlier Majorelle fonts (Bodoni Moda, Instrument Sans, Aref Ruqaa) are
removed.

## 4. Cut-outs: the products stand in space

Every section shows products as transparent cut-outs. This is what makes the
stage work, so it is part of the import, not an extra.

- **At import and on upload**, make a cut-out next to each product's main
  image (`_yf_cutout` attachment meta pointing to a PNG or WebP with alpha).
  Use GD: flood-fill from the image edges over pixels close to the edge colour
  (low chroma, high brightness for white backgrounds), open the mask by one
  pixel, erode by one and feather about 1 px. Crop to the alpha bounds. That
  is what made the mockup cut-outs.
- **Only accept clean results.** Accept a cut-out when the edge colour is
  near-white and uniform (border standard deviation under about 12). Reject
  it when the result keeps under 15% or over 92% of the pixels.
  - Photos on black or busy backgrounds get no cut-out. The light stage shows
    them as a rounded "window" (radius 28, soft shadow, slight tilt) instead.
    Black-background cut-outs look jagged on cream, so never use them.
- **Admin control:** a column in Products shows the cut-out with a regenerate
  button and an "upload my own cut-out" field. A bulk action regenerates them
  all.
- The catalogue's 193 products are mostly on white, so most get a cut-out.
- **Shadows:** warm only, `drop-shadow(0 26px 26px rgba(140,60,40,.22))`.
  Never black shadows.

## 5. Colour read from the photo

At import, store each product's dominant colour (`_yf_rgb`). The tool already
exists in Herbier's Spectrum; reuse the same function and don't write a
second one. Product cards use it as their background tint:
`radial-gradient(90% 70% at 50% 45%, mix(rgb, white, .72), mix(rgb, white, .90))`.
The hero glow and the ring glow take the same tint from the product in front,
and change as the slider changes.

## 6. Home page, section by section

The order is the default. Every section is a Majorelle section type with
show/hide and order in the admin, a Yalla Editor block and an Elementor
widget. Every number on screen comes from live data, never typed copy.

| # | Section | What it is | Data |
|---|---|---|---|
| 1 | Header | floating glass bar 64 px high, 20 px from the top: nav, wordmark, live same-day clock, language, account, basket count | same-day cut-off from Delivery settings |
| 2 | Hero stage | giant word behind, cut-out bouquet in front, petals at three depths, beam from above, floor ellipse and reflection, round thumbnail slider with progress ring, glass product card, "Drag to turn" cursor | hero slides chosen in the admin (default: featured products); card shows No., stems, per-stem price, sale price |
| 3 | Categories bento | 12-column bento, tiles 250 px rows, one big tile 5×2; pastel tile per category; cut-out breaks out of the tile top; giant outline count behind; hover: tile tilts 3D and three products fan out like cards, plus a "From … MAD" pill; then a marquee of the other categories with counts | product categories; count = published products; "from" = lowest price |
| 4 | Flash sale | rose ticker band on top; huge title with the outline percentage; real flip-digit countdown; product deck you swipe; rotating text seal; three more offer tiles (free gift over an amount, bundle, add-a-vase) | only from Marketing › Offers; the section hides when no offer runs; prices change by themselves at start and end |
| 5 | Ring | all products on a 3D ring; drag to spin; tap brings one forward with name, No. and price; counter "088/193" | all published products (lazy, see §9) |
| 6 | Best sellers | top 10 with 400 px outline rank numbers, cut-out standing in front, ▲/▼ movement versus last week, This week / This month / All time tabs, progress track | ranks computed from completed orders in the period (fallback: the Best Sellers category order) |
| 7 | Product scene teaser | one bouquet in a scene of its own with orbit rings; glass tags drawn in with lines: stems, per-stem price, arrival time, colours read from the photo | chosen product |
| 8 | Shop by colour | one light tube per product in its real colour, sorted by hue; a lens magnifies and names the colour group with a count; tap filters the shop by that colour | `_yf_rgb` of all products |
| 9 | All products | glass filter bar that sticks: every category chip with count, price, colour dots, sort; Grid / Index / Colour views; 4 columns (2 on phones); tinted cards; hover: card lifts, quick-add panel with extras; bud-heart wishlist; "Show more" with a progress ring that also loads on scroll | every published product, with no exceptions; filtering without reload (REST), cards re-order with FLIP animation |
| 10 | Gift add-ons | add-ons on a curved shelf; + makes the item fly along a dotted arc into the basket pill, which bumps; free-gift meter under it | the Gift Add-ons category; meter from the free-gift offer threshold |
| 11 | Occasions | tilted pastel panels; hover or focus opens one, which straightens and its bouquet rises | occasions list (admin) with counts |
| 12 | Footer | newsletter in glass, link columns, giant wordmark with a light sweep passing as you scroll | menus and settings |

Every section heading is the two-line pair (bold condensed, then hairline)
with a mono kicker above it (a rose rule plus "26 COLLECTIONS · 193 GIFTS").

## 7. Phones: designed for the thumb

See `home-mobile.jpg`. It is not the desktop shrunk.

- **Bottom glass tab bar** (Home, Shop, Search, Saved, Basket) sits 12 px from
  the bottom, with the basket as a dark circle. The basket bumps when
  something is added.
- **Hero:** tilting the phone moves the petals (DeviceOrientation, only after
  a tap on iOS; fallback: a slow drift). Swiping changes the bouquet. The
  card sits above the tab bar.
- **Sections become swipe rails:** categories (a big tile, then pairs),
  flash-sale deck, best sellers one card at a time, colour strip with a lens
  under the finger.
- **Shop:** search plus filter button stuck on top, category chips scroll,
  two columns, loads on scroll.
- **Product page:** the scene with tags; delivery choice (Today before the
  cut-off / Tomorrow / Pick a date + hour, from Delivery settings); add-ons in
  a row; a fixed rose "Add to basket · price" bar.
- **Basket:** a bottom sheet, not a page. Items with quantity, free-gift
  meter, delivery line, total, Checkout, then "Sign in with WhatsApp" and
  "or with email · or as a guest".

## 8. Motion (all of it is required)

All motion is our own vanilla JS (no libraries). Use CSS where it can do the
work, scroll-driven animations where supported, and an IntersectionObserver
fallback.

- **Hero:**
  - Pointer parallax on petals, giant word and bouquet, at different depths.
  - Drag turns the bouquet: a small Y rotation with light shifting on it.
  - Slide change uses a WebGL liquid displacement between cut-outs, with a
    canvas 2D cross-fade as the fallback.
  - The progress ring fills while a slide plays.
  - The glow and background tint follow the product.
- **Giant words and headings:** letters rise in with a stagger. The second
  line draws its weight from 800 down to 200 on entry (variable font).
- **Categories:** 3D tilt on hover follows the pointer. The fan-out uses a
  spring. Counts roll up from 0 when they come into view. The marquee speed
  follows scroll velocity.
- **Flash sale:**
  - The digits physically flip.
  - The seal rotates.
  - The deck is draggable with inertia; the top card flies off and the next
    rises.
  - On end, the section collapses and prices animate back.
- **Ring:** drag with inertia and snap. The front item scales and sharpens.
  The others blur and desaturate by depth, as in the picture.
- **Best sellers:** the rail drags. Rank numbers fill with the rose gradient
  as each becomes active. Movement arrows pop.
- **Product scene:** orbit rings rotate slowly. Tag lines draw on scroll (SVG
  stroke-dashoffset). The colour swatches pop one by one.
- **Colour:** tubes rise in height on entry. The lens follows the pointer or
  finger and magnifies.
- **Shop:**
  - Filtering re-orders cards with FLIP.
  - Cards lift on hover.
  - The bud-heart opens into a rose on save, with petals bursting.
  - The load-more ring fills.
- **Add to basket, everywhere:** the cut-out flies along an arc into the
  basket, and the basket bumps with a count roll.
- **Page transitions:** View Transitions API, so the product image morphs
  from card to product page. Where unsupported, use a quick fade with no white
  flash.
- **Cursor on desktop:** a rose circle that reads "Drag", "Turn", "Add" or
  "Open" depending on the target, with magnetic buttons.
- **First visit:** a short opening (under 1.2 s, skippable, once per session).
  Petals gather into the wordmark, then the stage lights up.
- **Occasions:** the festive module draws on this stage. It uses
  `data-yf-fx-floor` on the hero floor ellipse and `data-yf-fx-light` on the
  beam.
- **Reduced motion:** everything settles into its final state. No parallax,
  no flying, no WebGL. Countdowns still count, without the flip animation.

## 9. Performance

- **Images:**
  - Cut-outs are served as WebP with alpha at 2 sizes, with `srcset`.
  - The ring and the colour tubes load images only near the viewport.
  - The ring shows at most 24 at once from a virtual list of all products.
- **WebGL:** only in the hero, created after first paint and paused when off
  screen.
- **Scroll work:** one `requestAnimationFrame` loop for all of it. Use
  transform and opacity only.
- **Targets:** mid-range phone over 4G, LCP under 2.5 s, CLS under 0.05. The
  hero LCP image is the cut-out, preloaded.

## 10. Arabic and French

- **RTL mirrors the layout:** rails start on the right, arrows flip, the ring
  turns the other way.
- **Numbers:** prices, counts and countdowns stay Western digits in JetBrains
  Mono.
- **The two-line heading pair:** in Arabic it is Readex Pro 700, then 300.
- **No string is baked into an image or SVG.** Every label goes through
  translations (`key@fr`, `key@ar`).

## 11. Admin

- **Design:** colours, fonts on or off, glass strength, grain on or off,
  motion level (full / calm / off).
- **Home:** order and visibility of all 12 sections, per-section titles in
  three languages, hero slides.
- **Products:** cut-out column and bulk regenerate (§4).
- **Marketing › Offers:** drives the flash sale and offer tiles. With no
  active offer, the flash section hides itself.

## 12. Honesty rules for content

- **Facts:** don't invent facts about Kech Flora. Counts, prices, stems and
  ranks are computed. Copy comes from `CONTENT.md` and `MAJORELLE.md`.
- **Mockup lines that are examples:**
  - "Same-day · 2h 28m left" is computed from settings.
  - "Order before 18:00" is the cut-off setting.
  - "Free over 999 MAD" is the offer setting.
  - "▲ 2" is computed.

## 13. Proof of done

For every section and screen:

- Screenshots at 1440 px desktop and 390 px phone, in EN and AR, and in FR
  for the home page.
- A WebM of the hero, categories hover, flash sale, ring, best sellers, shop
  filtering, add-to-basket flight and basket sheet.
- Each screenshot placed next to the matching crop of the approved picture.
  Differences must be intentional and listed.
