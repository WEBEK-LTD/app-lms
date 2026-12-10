# Yalla Flora — design direction

Yalla Flora is a florist's theme. Every page should feel like walking into a
small, expensive flower atelier: paper, ribbon, stems, light through a window.
It must never look like a generic e-commerce template or like something a
generator made. When in doubt, ask: "would a real florist with taste put this
on their wall?"

The tokens live in `assets/css/tokens.css`. Use the variables; never hard-code
colours, fonts or radii.

## The idea in one line

**An editorial flower atelier.** Magazine layout, real photography, serif
headlines with italic accents, hairline rules, arched frames like a shop
window, and the small objects of the trade (the card tag, the ribbon, the wax
seal, the kraft wrap) used as interface pieces.

## Signature elements (use them, consistently)

1. **The arch.** Images of bouquets sit in arched frames
   (`border-radius: var(--yf-arch)`), like a shop window or a greenhouse
   door. Use on category tiles, hero images, story images. Not on product
   cards in the grid (those are 4:5 rectangles with `--yf-radius-sm`).
2. **The eyebrow with a number.** Section labels are small caps with tracking:
   `No. 03 — Occasions`. Class `.yf-eyebrow`; the number is optional.
3. **Serif headline with an italic accent.** `Flowers for {every} moment`
   → the braced word in italic display serif, often in `--yf-rose`. Use
   `yf_accent()` in PHP. One accent per headline at most.
4. **Hairlines.** 1px `--yf-line` rules separate things instead of boxes and
   shadows. Cards are mostly borderless photos with text under them.
5. **The card tag.** The gift-card message, delivery promises and small notes
   are shown as a "tag": a paper label with a punched hole and string
   (`.yf-tag`, pure CSS). Use it for "Write a card", "Delivered today",
   the free-gift notice.
6. **The wax seal.** A round badge with text on a circle
   (`.yf-seal`, SVG `textPath`), in `--yf-pollen` or `--yf-rose`, slowly
   rotating (disabled with reduced motion). Use sparingly: "Same-day
   delivery", "Hand-tied in Marrakech", flash-sale "−20%".
7. **Stem divider.** A thin hand-drawn stem with two leaves (inline SVG,
   `.yf-stem`) between blocks of text, instead of icons in circles.
8. **Botanical line drawings.** Very light (opacity ≤ .12) single-line
   drawings of a rose, a eucalyptus sprig, a peony, placed at section corners
   or behind empty states. Stroke `currentColor`, 1–1.25px.
9. **Paper grain.** A barely visible SVG noise on `--yf-paper` bands
   (data-URI, under 1 KB, opacity ≈ .035). Never on photos.
10. **Ribbon.** Sale and "New" markers on product cards are a narrow ribbon
    across the corner or a small text label, not a red circle.

## Colour

Paper backgrounds (`--yf-paper`, `--yf-paper-2`), ink text, garden rose for
the one primary action per view, moss for secondary, pollen gold only in
tiny doses (stars, seals, a single underline). Dark bands use `--yf-wine`
with `--yf-on-dark` text. Blush bands for soft emphasis (newsletter,
free-gift progress). Never: purple/blue gradients, neon, pure black
backgrounds, glassmorphism, coloured drop shadows behind buttons.

## Type

- Display: Fraunces (Latin), Amiri (Arabic). Large, tight, light weights
  (300–400) for headlines; italic for accents. Optical size on.
- Body: DM Sans (Latin), IBM Plex Sans Arabic (Arabic). 16–17px, 1.65.
- Small caps eyebrow: body font, 11–12px, uppercase, `--yf-track-eyebrow`
  (Arabic: no uppercase, no tracking, 13px).
- Prices: body font, tabular numbers, medium weight. Old price struck through
  in `--yf-ink-3`.
- Never more than two families on a page. No all-caps headlines.

Fonts are bundled in `assets/fonts/` (woff2, with their OFL licences) and
loaded with `font-display: swap`; no Google Fonts request on the front end.

## Layout

- 12-column grid, `--yf-wrap` 1320px, `--yf-gutter`. Sections breathe:
  `--yf-section` top and bottom.
- Editorial asymmetry: a 7/5 split with the image overlapping the next band,
  a tall arch beside a short paragraph, a heading set to the start with a
  small paragraph to the end. Avoid "everything centered in a column".
- Product grids: 4 columns desktop, 2 on phones (never 1). 4:5 photos.
- Phones first: the shop is mostly bought from phones. Sticky add-to-cart bar
  on product pages, bottom sheets for filters and the mini cart, big tap
  targets (44px).

## Components (class names every module uses)

| Piece | Class | Notes |
| --- | --- | --- |
| Page width | `.yf-wrap`, `.yf-wrap--narrow` | |
| Section | `.yf-section`, `.yf-section--paper2`, `--blush`, `--wine`, `--moss` | vertical rhythm |
| Eyebrow | `.yf-eyebrow` (+ `.yf-eyebrow__no`) | "No. 03 — …" |
| Headings | `.yf-h1` … `.yf-h4`, `.yf-display` | display serif |
| Accent | `.yf-accent` | italic serif span |
| Lead text | `.yf-lead` | 1.125rem, ink-2 |
| Buttons | `.yf-btn` + `--primary` (rose), `--dark` (ink), `--ghost` (outline), `--link` (underline), `--sm`, `--lg`, `--block` | pill radius, 48px tall, label in body font 600 |
| Icon button | `.yf-icon-btn` | 44px round |
| Arch image | `.yf-arch` | wraps an `<img>` |
| Tag | `.yf-tag` | card-tag look |
| Seal | `.yf-seal` | rotating circle text |
| Chips | `.yf-chip`, `.yf-chip.is-on` | occasions, filters |
| Price | `.yf-price`, `.yf-price del`, `.yf-price ins` | |
| Badge/ribbon | `.yf-ribbon`, `.yf-ribbon--sale`, `--new`, `--gift` | |
| Form field | `.yf-field` (wrapper), `.yf-label`, `.yf-input`, `.yf-select`, `.yf-textarea`, `.yf-check` | floating-free, label above, 52px inputs, kraft fill |
| Notice | `.yf-notice`, `--success`, `--error`, `--info` | |
| Drawer/sheet | `.yf-drawer`, `.yf-sheet` | mini cart, filters, menu |
| Modal | `.yf-modal` | popups, quick view, login |
| Countdown | `.yf-countdown` (`data-end` ISO time) | flash sale |
| Stem divider | `.yf-stem` | |
| Product card | `yf_product_card()` → `.yf-card` | owned by the shop module |
| Skeleton | `.yf-skel` | loading placeholders |

The base styles of these live in `assets/css/base.css` (layout module).
Module stylesheets only add what is specific to them.

## Motion

Slow and natural: `--yf-ease`, 450–900ms. Images fade and rise 16px into view
once; a product card's second photo cross-fades on hover; arches scale 1.03
on hover; the seal turns once every 30s. No bouncing, no parallax on text,
no confetti, no autoplay carousels faster than 6s. Everything off with
`prefers-reduced-motion`.

## Words

Write like a florist talks to a client: warm, precise, short. Name real
flowers and seasons ("garden roses, ranunculus and eucalyptus from the Ourika
valley"), real promises ("Order before 3 pm, delivered today in Marrakech"),
real people ("Hand-tied by Salma's team"). Never: "Elevate your experience",
"Discover the perfect", "seamless", "curated" in every line, "unleash",
emoji, exclamation marks in headings, "AI".

## RTL and languages

Only logical CSS properties (`margin-inline-start`, `inset-inline-end`,
`text-align: start`). Mirror directional icons (`.yf-flip`). Arabic uses
Amiri / IBM Plex Sans Arabic, larger line-height, no letter-spacing, no
uppercase. French strings run ~20% longer: never fix button widths.

## Accessibility

AA contrast on paper (rose on paper passes), visible focus (`--yf-focus`),
real buttons and links, alt text from the product name, `aria-live` for cart
updates, keyboard-usable drawers and modals (focus trap, Esc closes).
