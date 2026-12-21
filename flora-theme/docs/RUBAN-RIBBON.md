# Ruban — the ribbon engine

`assets/js/ruban/ribbon.js` draws every ribbon on a Ruban page. It exposes
`window.YFRibbon`. It is core code shared by the template; the template only
places hooks in its markup (and, where it wants, passes options). The look is
the one approved in `docs/art-direction/ruban/` (see RUBAN.md §4), and
`docs/art-direction/ruban/engine-vs-mockup.jpg` shows the engine drawing the
approved mock-up's own anchors next to the mock-up.

- No library, no build step. ES5 in the style of the theme's other scripts.
- The SVG is built with `createElementNS` and attributes that hold numbers.
  Nothing from the page is parsed as markup.
- Enqueue it before the template's own scripts. It has no dependencies.
  On `DOMContentLoaded` it starts every root that carries `data-rb-runs`, and
  it draws every `data-rb-bow`.

## 1. Root and layers

`[data-rb-ribbon-root]` is the box a ribbon is drawn in; a root of `position:
static` is made `relative`. In it the engine keeps two SVGs, which it adds
unless they are already there:

| Layer | Where | z-index (unless your CSS sets one) | Holds |
|---|---|---|---|
| `svg[data-rb-layer="back"]` | first child | 1 | runs with `layer: 'back'` |
| `svg[data-rb-layer="front"]` | last child | 6 | runs with `layer: 'front'`, the strings and knots of hangers |

Both are `pointer-events: none`, `aria-hidden` and sized to the root. They
draw past the root's edges without widening the page.

**Stacking, which the template must follow:** section backgrounds stay
unpositioned (or at `z-index: auto`), so they paint under the back layer. The
content of a section sits above it with `position: relative; z-index: 2` (or
more). Anything that must sit over the strings needs a z-index above 6. A
surface the ribbon should pass behind (the flash band, a card) must be opaque
and above the back layer.

A root inside a root is its own world. Its anchors, hangers and runs belong to
it alone, and its ribbon moves with it. The phone in the app section is one,
so the wrap floats with the phone.

## 2. Anchors

```html
<section data-rb-anchor="main:6" data-rb-at="0.02,0.1 0.2,-0.04 0.55,-0.01" data-rb-dy="0 -30 -6">…</section>
```

- `data-rb-anchor="<run>:<order>"` is a point of a run. Points are sorted by
  order. Several runs can share an element (`"main:6 app:1"`).
- `data-rb-at="fx,fy"` is where on the element's box, in fractions (default
  `0.5,0.5`). The values may be below 0 or above 1. Several pairs make
  several points, in that order.
- `data-rb-dx` and `data-rb-dy` are offsets in px: one value for every
  point, or one per point.
- **RTL:** under `dir="rtl"`, `fx` becomes `1 − fx` and `dx` becomes `−dx`,
  so the route mirrors with the layout. `data-rb-physical` keeps a point
  where it is.
- **Breakpoints:** an anchor that is not rendered (`display: none`) is
  skipped. Give a breakpoint its own route by hiding anchors with CSS.
- Positions come from the layout boxes (`offsetLeft`/`offsetTop`), so a
  reveal animation (a transform) does not move the route.
- A run may instead take its points from a function:
  `points: function (measure, root) { var b = measure(el); return [[b.x, b.b + 20], …]; }`.
  `measure(el)` gives `{x, y, w, h, r, b}` in the root's space.

A run needs two points. The centreline is a Catmull-Rom curve through them.

## 3. Runs

```js
YFRibbon.page(root, { runs: {
	main:  { notch: 'none' },
	shop:  { notch: 'end' },
	phone: { layer: 'front', width: 44, notch: 'both', rate: Math.PI / 3000 }
} });
```

The same object can sit on the root as JSON, `data-rb-runs='{"phone":{…}}'`,
and the root then starts by itself. Calling `page()` again on a root replaces
its options and redraws.

| Option | Default | Meaning |
|---|---|---|
| `layer` | `'back'` | `'back'` or `'front'` |
| `width` | 30 | the width at the base width of 30px; `--rb-ribbon-width` scales every run |
| `notch` | `'none'` | V-cut ends: `'start'`, `'end'`, `'both'` |
| `phase` | from the run's name | where the twist starts (radians) |
| `rate` | `π/1200` | how fast it turns over (radians per px) |
| `wobble` | 0.55 | the slow wobble of the turn |
| `unspool` | `'scroll'` (back), `'reveal'` (front) | `'scroll'`: it unspools as the page scrolls. `'reveal'`: it unspools in `duration` ms once it is on screen. `'none'`: it shows at once |
| `duration` | 1400 | for `'reveal'` |
| `media` | `'(min-width: 768px)'` (back), none (front) | the run is drawn only where this matches |
| `shadow` | warm drop shadow | `false`, or `{dy, blur, color, opacity}` |
| `sheen` | true | `false` keeps the light sweep off this run |
| `points` | — | see §2 |

Options for the whole root: `sheen: false`, and `overflow: 'hidden'` (clip at
the root).

**Phones:** back runs are off under 768px, as RUBAN.md §4 asks; front runs
stay. To keep a piece of ribbon on phones (the tags line, the pull tab), give
it a run of its own with `media: ''` and anchors that show on phones.

## 4. Hangers (the collection tags)

```html
<a class="rb-tag" data-rb-hang="main" data-rb-hole="0.5,0.09">…</a>
```

- The tag is tied to the point of the run that lies above its hole and closest
  across. Two strands and a knot are drawn in the front layer.
- `data-rb-hole` is the hole, in fractions of the tag's box (default `0.5,0`).
- **Swinging:** turn the tag around its hole (`transform-origin` at the
  hole), so the strings stay on it.
- **Classes:**
  - `rb-hang-wait` until the unspooling ribbon reaches the knot (only with
    motion);
  - then `is-hung`, and the event `rb:hang`; the strands draw down.
  - When its run is not drawn (phones, or no ribbon), the tag gets
    `rb-no-ribbon is-hung` at once. Draw a fallback string in CSS then.

## 5. Bows

```html
<span class="rb-hero__bow" data-rb-bow="206" data-rb-rotate="-4"></span>
```

- `data-rb-bow` is the bow's width in px. Its knot is put on the centre of
  the element, so the host can be a 0×0 span positioned where the knot goes.
  A static host is made `relative`.
- The bow SVG goes inside the host. It follows the host's transforms (the
  floating phone, a parallax box) and its stacking.
- `data-rb-rotate` sets the angle in degrees. `data-rb-after="<run>"` makes
  the bow wait until that run has unspooled (the phone wrap).
- **Tying:** when 30% of it is on screen, the loops spring out of the knot,
  the knot pops and the tails drop. Then it gets `is-tied` and fires
  `rb:tied`. After that it sways a little, and the sway pauses offscreen.
- **Static drawing:** `assets/ruban/bow.svg` (260×240, knot at 50% / 39%) is
  the same bow for `<img>`, the logo mark, emails and the admin.
  `YFRibbon.bowSVG(size)` returns it as markup.

## 6. Motion

- **Unspooling:** the head follows a line at 86% of the viewport's height. It
  eases towards it, with a V-cut leading end, and never rewinds. Content far
  above the screen is skipped, not animated.
- **The light:** every 6 to 9 seconds, while the root is on screen, a soft
  light crosses the visible ribbon in 2.6 seconds. The back face catches less
  of it.
- **Hangers and bows:** see above.
- **Off:** with `prefers-reduced-motion`, `<html data-rb-motion="off">` or
  `window.rbConfig = { motion: false }`:
  - every run, string and bow shows its final state;
  - there is no light and no sway.

## 7. Tokens

Set these on the root or above (Design › Ruban writes them):

- `--rb-ribbon-dark`, `--rb-ribbon-mid` and `--rb-ribbon-light` set the front
  face. The back face, the shadow and the bows follow them. Without them the
  approved apricot satin is used.
- `--rb-ribbon-width` sets the base width (30).

## 8. Redrawing

A root redraws when:

- the window is resized (debounced by 200ms);
- fonts finish loading;
- an image inside the root loads;
- the root changes size (ResizeObserver);
- a run's `media` starts or stops matching;
- or on `YFRibbon.redraw(root)`.

A layout signature skips redraws that would change nothing. A redraw keeps
each run's progress.

## 9. Checking that the ribbon never crosses text

`YFRibbon.check(root)` lists the places where a back run crosses text:
`[{run, at, x, y, text, el}]`.

- Text on an opaque surface painted above the back layer does not count,
  because the ribbon is hidden there.
- Text inside `[data-rb-ignore]` does not count.
- `{all: true}` checks the front runs too. `{covered: true}` keeps the hidden
  crossings and flags them.

With `?rb-debug` in the address, every root shows:

- its anchors, numbered;
- its centrelines;
- a ring at each crossing;
- a warning in the console.

**Proof step:** `check()` returns an empty list on the home page at 1440 and
1024 wide, in English, French and Arabic.

The approved mock-up crosses text in a few places, and the build must move
those anchors:

- the "Arrives today" eyebrow and the "64 can reach Nadia" heading (left
  gutter);
- the "Or start from what you want to say" eyebrow;
- the start of the "Pick a moment" column.

## 10. Events and API

- **Events:**
  - `rb:ribbon {runs}` on the root, after each drawing;
  - `rb:unspooled {run}` on the root, when a run is all out;
  - `rb:hang {run}` on a hung element;
  - `rb:tied` on a bow host.
- **API:** the `YFRibbon` object exposes:
  - `page(root, opts)`, which returns a controller with `draw(force)`,
    `set(opts)`, `destroy()` and `runs`;
  - `strip(svg, points, opts)`, which draws one ribbon in an SVG or `<g>` of
    your own and returns `{length, node, remove()}`;
  - `bowSVG(size)`, `bow(host)` and `tie(host)`;
  - `scan(scope)`, for content added later;
  - `redraw(root)`, `check(root, opts)` and `debug(root)`;
  - `version`.

## 11. Performance (measured on the approved home page)

The page has four back runs and the phone wrap.

**What the engine draws:**

- 18 chunks. A chunk keeps one face and is at most 900px long.
- 72 band paths, 4 per chunk and under 40 per run.
- 72 gradients with 482 stops in all.
- 18 small shadow filters, one per chunk.
- About 94 KB of SVG.

**Speed:**

- A full redraw takes 8–13 ms.
- Scrolling down the page while it unspools held 60 fps in headless
  Chromium: the median frame took 16.7 ms and the longest 16.8 ms.
- Only the chunk under the head changes while it unspools.

**Size:** the engine is 57 KB, 18 KB gzipped, inside the 60 KB budget for
Ruban's JS (RUBAN.md §10).
