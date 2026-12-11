# The premium bar

**This bar applies to everything we build**, not only sliders and sections:
every page, the shop, product, cart, checkout, account, sign-in, popups and
offers, emails, and the admin screens. Everything is premium, advanced, full
of motion, and has a soul: it feels made by hand for flowers.

The owner's verdict on Atelier: its sliders and sections look like something
you could download for free from Envato. Majorelle and Herbier must clear the
bar below. A section that a free Envato or ThemeForest demo already has, in
the same form, does not pass. Test: put a screenshot next to the top five
florist themes on ThemeForest; if ours does not look more considered, more
alive and more specific to flowers, redo it.

## The approved direction

The owner approved the **Light Stage** direction on 10 December 2026 (see
`LIGHT-STAGE.md` and the pictures in `art-direction/`). It is the measure for
"premium" from now on: a light pearl-and-blush stage, products as cut-outs
standing in space, glass, giant type, and motion everywhere. No dark stages.

Herbier has its own approved direction, **Greenhouse** (11 December 2026, see
`GREENHOUSE.md` and `art-direction/herbier/`): a sunlit glasshouse whose sky
follows the hour, Syne capitals, a poppy accent, the Colour Bloom of every
product, and a 3D greenhouse corridor. Same bar, different world.

## Nothing traditional, at all

The owner's words: "I don't want anything traditional, at all, at all, at all."
Every template, section and effect is contemporary and forward-looking.

- **No heritage ornament as decoration:** no zellige, horseshoe or keyhole
  arches, khatam stars, Ruqaa or Naskh calligraphy, arabesques, wax seals,
  vintage botanical engravings, aged paper, gold filigree or damask.
- **No classic luxury typography:** no Didone, Bodoni or old-style serif as the
  main voice, and no calligraphic Arabic. Use contemporary display faces
  (grotesk, neo-grotesk, variable, experimental) and modern Arabic families
  (geometric Kufi-based or contemporary sans), all OFL and bundled.
- **No conventional layout:** not header, hero, grid of cards, footer. Use
  editorial and experimental structures: oversized kinetic type, split and
  layered compositions, horizontal sequences, sticky stacks, broken grids.
- **Forward-looking technique:** WebGL (vanilla, no libraries) where it earns
  its place: liquid/displacement image transitions, noise-driven light and
  gradients, pointer-reactive flowers. Each has a canvas 2D or CSS fallback and
  is off under reduced motion.
- **Culture, the modern way:** Morocco and the occasions can be present, but
  through colour, light, abstraction and photography, never through
  traditional motifs. The festive effects (lanterns, crescents, stars) are drawn
  as modern geometric light forms, not clip-art.

## What a free template does (never ship this)

- A carousel with dots and arrows that slides one picture after another.
- A hero: photo, headline, one button, fade between slides.
- A product grid of equal cards with a hover shadow and "Add to cart".
- A three-icon "features" row, a testimonial slider with quote marks, a
  newsletter box, a counter row with "500+ happy clients".
- Sections that all share the same width, the same spacing and the same
  centred title above them.

## Sliders: what ours must have

All built in our own vanilla JS (no Swiper or Slick), with keyboard support,
swipe with inertia, pause on hover and focus, `aria-roledescription` and live
announcements, and `prefers-reduced-motion` honoured (no motion, instant
change).

1. **Hero slider.** Image changes by a shaped wipe (a petal, stem or
   template-specific `clip-path` mask animated across), never a fade or slide.
   The headline is revealed line by line from a mask, timed to the image. A
   timeline shows the slides as numbered segments (01 — 05) with a filling
   progress line. The next slide's image peeks in at the edge and can be
   dragged in. Light parallax depth between the image and the text.
2. **Product rail.** Drag to scroll with momentum and scroll-snap; a custom
   "Drag" cursor on desktop; a progress line instead of dots; the next card
   peeks in. On hover a card shows its second photo through a mask, plus
   quick add and the price per stem where it applies.
3. **Stacked deck.** For occasions, reviews and the journal: cards stacked in
   depth, the front one thrown aside by drag or keys, the next one rising.
4. **Product gallery.** Vertical filmstrip of thumbnails, an image that
   follows the pointer to zoom in, and a full-screen viewer with pinch zoom
   and swipe. On phones, full-bleed swipe with a numbered counter.
5. **Marquee.** Endless flower names or occasions in the display face,
   speed tied to scroll velocity, stopping on hover.

## Sections: what ours must have

- **Every section type ships with at least three layouts** the owner can
  pick in the Yalla Editor and in Elementor (for example, products: grid,
  rail, editorial spotlight with one large and four small, index list).
- **Categories and occasions: a hover-reveal list.** Large type list; the
  hovered item's photo follows the pointer, masked; on touch it opens as an
  accordion with the photo.
- **Story or features: a sticky scroll narrative.** The image stays pinned
  while the text steps scroll past and the image changes with each step.
- **Text that arrives.** Headlines split into lines that rise from a mask
  on entry; numbers count up; hairlines draw in. Once, never on every scroll.
- **Rhythm.** Widths alternate (full bleed, wide, narrow text column), with
  deliberate asymmetry and generous, varied spacing. Section headings are
  not all centred above their content.
- **Real detail.** Price per stem, stem counts, delivery cut-off, colour
  swatches from the photo: the content is about flowers, not generic shop
  furniture.
- **Smooth everywhere.** 60 fps on a mid-range phone: transform and opacity
  only, no layout thrash, images in the right size and lazy-loaded, no
  layout shift.

## Motion everywhere, with a soul

Motion is part of the design, not added at the end. Every screen has it, and
every motion means something about flowers, gifts or care. It is tasteful,
quick (150–700 ms, custom easing curves, springs for drag), and never blocks
the visitor.

- **Page to page.** View Transitions between pages: the product photo grows
  from its card into the product page, the header stays, content flows in.
  A loading line in the template's own shape (a stem growing) on slow loads.
- **First visit.** A short opening (under 1.2 s, once per session): the logo
  or a single flower drawn in line, then the page unfolds. Skippable.
- **Add to basket.** The product photo shrinks into a flower and lands in the
  basket icon, which blooms and shows the new count. The mini-basket slides
  in with its items staggered.
- **Wishlist.** The heart opens like a bud. Removing closes it.
- **Buttons and links.** Magnetic pull on primary buttons (desktop), a fill
  that sweeps in from the pointer side, underlines that draw from left to
  right (right to left in Arabic).
- **Checkout.** Each step slides on a path; the progress line is a stem that
  grows a leaf per completed step; the delivery calendar flips; the card
  preview writes itself as the visitor types.
- **Order placed.** A calm celebration: petals settle across the thank-you
  page, the order number counts in, the delivery timeline draws itself.
- **Empty and error states.** Empty basket, no search results and 404 each
  have their own animated line illustration and a useful next step.
- **Scroll.** Images arrive through masks, text rises line by line, counters
  tick, sticky sections pin and change. Each element animates once.
- **Ambient life.** Subtle and optional: a slow drift of light across hero
  photos, leaves that sway when the pointer passes, a custom cursor that
  becomes "View", "Drag" or "Add" over the right elements.
- **Popups and offers.** They enter with their own choreography (a curtain,
  an unfolding card, a wax-free ribbon), and the flash-sale countdown digits
  flip.
- **Admin.** Same care in Flora Admin: smooth tab changes, live previews that
  animate the change, toasts that slide and settle.
- **Respect.** `prefers-reduced-motion` turns movement into simple fades or
  nothing; no motion ever hides content from screen readers or keyboards;
  60 fps on a mid-range phone, transform and opacity only.

## Proof

For each slider and section layout: a desktop and a phone screenshot in
English and in Arabic, plus a short screen recording (WebM, Playwright) of
the motion, in `docs/screens/<template>/`.
