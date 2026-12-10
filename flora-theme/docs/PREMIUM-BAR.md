# The premium bar for sliders and sections

The owner's verdict on Atelier: its sliders and sections look like something
you could download for free from Envato. Majorelle and Herbier must clear the
bar below. A section that a free Envato or ThemeForest demo already has, in
the same form, does not pass. Test: put a screenshot next to the top five
florist themes on ThemeForest; if ours does not look more considered, more
alive and more specific to flowers, redo it.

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

## Proof

For each slider and section layout: a desktop and a phone screenshot in
English and in Arabic, plus a short screen recording (WebM, Playwright) of
the motion, in `docs/screens/<template>/`.
