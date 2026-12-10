# Herbier — the third template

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
