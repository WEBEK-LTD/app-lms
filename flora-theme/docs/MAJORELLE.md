# Majorelle — the second template

Yalla Flora ships three templates. **Atelier** (the first) stays as it is;
**Herbier** (the third, see `HERBIER.md`) uses this same content with its own design.
**Majorelle** is the complete one: every Kech Flora product, every page written
out in full, and a far richer design. The shop owner picks the template in
Flora Admin › Design › Template, and the demo importer has one demo per
template.

**Its look is the approved Light Stage direction: see `LIGHT-STAGE.md`.** That
file wins over any visual detail written here. The hero style `arch` (a
horseshoe arch) is retired: it becomes `stage`, and the demo pages that used
`arch` move to `stage`.

This file is the contract between the code (template, renderers, importer)
and the content (catalogue and pages). Both sides follow it.

## Where things live

| What | Path | Owner |
|---|---|---|
| Template switch, assets, template parts, section renderers, importer | `inc/modules/majorelle/`, `template-parts/majorelle/`, `assets/majorelle/` | code |
| Full catalogue (all products, all categories) | `demo/catalog-full.json` | content |
| Pages | `demo/majorelle/pages/<key>.php` | content |
| Journal posts | `demo/majorelle/posts/<slug>.php` | content |
| Menus, home, settings for this demo | `demo/majorelle/{menus,home,settings}.php` | content |
| Photos | `demo/images/` (`<slug>-<n>.webp`), `demo/images/banners-hd/` | content |

A template part in `template-parts/majorelle/<path>.php` replaces
`template-parts/<path>.php` while Majorelle is the active template; anything
it doesn't replace falls back to the Atelier part. Same for
`woocommerce/` overrides through `template-parts/majorelle/woocommerce/`.

## Translated text

Every visible text is a map `array( 'en' => …, 'fr' => …, 'ar' => … )`,
called **t** below. English is required; French and Arabic are written in
full (never left empty in the shipped demo). A word in `{braces}` in a title
is set in italics. HTML is allowed in fields named `body`, `a` and `text`
(p, h3, h4, ul, ol, li, strong, em, a, br, blockquote, table, thead, tbody,
tr, th, td).

The shop's own details are written with the store tags
(`inc/modules/layout/store-tags.php`): `[yf_store field="email" link="1"]`
prints one, and `[yf_store_if field="cndp"]…[/yf_store_if]` keeps a clause
only when the detail is filled in. They work in the `body` of `legal`,
`prose`, `split`, `cta` and `steps` items, in `faq` answers and in
`features` item bodies: `yf_mj_rich()` resolves them after cleaning the
HTML, as `yf_hb_html()` does for Herbier.

## Links and images

- Link: `'page:<key>'`, `'wc:shop|cart|checkout|myaccount'`, `'cat:<slug>'`,
  `'tag:<slug>'`, `'product:<slug>'`, `'post:<slug>'`, `'url:https://…'`,
  `'wa'` (the shop's WhatsApp), `'tel'`, `'mail'`.
- Image: `'product:<slug>'` (its first photo, or `product:<slug>:2` for the
  second), `'banner:<name>'` (demo/images/banners-hd/), `'cat:<slug>'`.

## A page file

```php
return array(
	'key'      => 'about',              // also the demo page key
	'title'    => t,
	'slug'     => t,                    // URL slug per language
	'excerpt'  => t,                    // one or two sentences
	'seo'      => array( 'title' => t, 'desc' => t ),  // ≤ 60 / ≤ 155 characters
	'parent'   => 'occasions',          // optional: key of the parent page
	'sections' => array( /* in order, see below */ ),
);
```

## Section types

Every section may also have `'id'` (anchor), `'tone'` (`paper`, `ivory`,
`ink`, `majorelle`, `blush`, `moss`) and `'eyebrow'` (t, a small label).

| type | fields |
|---|---|
| `hero` | title, lead, image (or `images` list for a slideshow), cta (list of `{label: t, link}`), `style` (`full`, `split`, `stage`, `minimal`) |
| `prose` | title, body (long HTML; `toc => true` adds a table of contents for legal pages) |
| `split` | title, body, image, cta, `flip` (image on the other side) |
| `steps` | title, lead, items: list of `{title, body, icon}` (icon = Material Symbols name) |
| `cards` | title, lead, items: list of `{title, body, image, link}`, `columns` 2–4 |
| `products` | title, lead, `source`: `array('cat'=>slug)` / `array('tag'=>slug)` / `array('slugs'=>list)` / `'best'` / `'new'` / `'sale'`, `limit`, `layout` (`grid`, `carousel`, `editorial`) |
| `categories` | title, lead, `slugs` (list of category slugs), `layout` (`tiles`, `rail`) |
| `occasions` | title, lead, items: list of `{title, image, link}` |
| `quote` | text, by (t), image |
| `faq` | title, lead, items: list of `{q: t, a: t}` (printed as FAQPage schema too) |
| `table` | title, lead, head (list of t), rows (list of lists of t), note |
| `gallery` | title, images (list), `layout` (`mosaic`, `rail`) |
| `features` | title, items: list of `{title, body, icon}` (short facts: delivery, card, freshness) |
| `zones` | title, lead (prints the delivery areas, prices and times from the delivery module) |
| `contact` | title, lead (prints the shop's channels, hours, map and the contact form) |
| `journal` | title, lead, `limit` (latest posts) |
| `newsletter` | title, lead |
| `cta` | title, body, cta, image |
| `legal` | body (long HTML), `updated` ('2026-12-10'), `toc` => true |

## Pages in the Majorelle demo

home, about, atelier, care-guide, flower-meanings, occasions (hub) and
occasion pages (birthday, love, anniversary, new-baby, get-well, sympathy,
thank-you, congratulations, mothers-day, valentines-day, ramadan-eid,
graduation), same-day-delivery, delivery (areas, prices, times), weddings,
corporate, gift-guide, faq, contact, journal (posts page), accessibility,
and the policies privacy, terms, refund, shipping, cookies.

Rules for the content: no invented facts about Kech Flora (no founding year,
staff names, numbers of customers, awards, suppliers). Use what the catalogue
and the existing demo pages state (prices in MAD, 15:00 same-day cut-off,
delivery 10:00–21:00, hand-written card, replacement within 24 h with a
photo). Contact and legal details are never written into the content: the
pages use the store tags, which read Flora Admin › General › Shop details
when the page is drawn and leave out what is empty (see "Translated text"
and `docs/CONTENT.md`).

## Menus and settings files

- `demo/majorelle/menus.php` returns `location => array( 'name' => …, 'items' => list )`
  for the locations primary, mobile, footer and legal. An item is
  `array( 'link' => <link in the syntax above>, 'label' => t, 'mega' => columns (optional), 'children' => list (optional) )`.
  Every item carries its own label.
- `demo/majorelle/settings.php` returns a flat map of `yf_settings` keys to
  values (translated keys as `key`, `key@fr`, `key@ar`). Site-wide WordPress
  and WooCommerce options (blog name, currency) come from the Atelier
  demo's settings.

## A post file

Journal posts live in `demo/majorelle/posts/<slug>.php`, one post per file,
named after the English slug. The importer creates them as WordPress posts
and the `journal` section and the journal page (`pages/journal.php`) list
them, newest first. A post links to another with `'post:<slug>'`.

```php
return array(
	'slug'     => t,                    // URL slug per language (en/fr ASCII, ar in Arabic letters)
	'title'    => t,
	'excerpt'  => t,                    // one or two sentences, shown on the journal cards
	'date'     => '2026-10-06',         // publication date, Y-m-d
	'image'    => 'product:<slug>',     // featured image, same syntax as above
	'category' => t,                    // one category name per post (Guides, Care, Traditions, Gifting…)
	'seo'      => array( 'title' => t, 'desc' => t ),  // ≤ 60 / ≤ 155 characters
	'body'     => t,                    // long HTML (900–1400 words in English); allowed tags as for `body` above, headings start at h3
);
```

Posts follow the same content rules as pages: real catalogue products and
prices only, no invented facts about the shop, placeholders for contact
details.

## What the code adds (optional fields)

The renderers accept everything above. These optional fields choose other
layouts; a section without them keeps its default.

| type | field | values (default first) |
|---|---|---|
| `products` | `layout` | `grid`, `carousel`, `editorial`, `index` (large names, the photo follows the pointer) |
| `categories` | `layout` | `tiles`, `rail`, `list` (large names, the photo follows the pointer) |
| `occasions` | `layout` | `marquee` (moving line), `list`, `tiles` |
| `steps` | `layout` | `ledger`, `sticky` (pinned number, the steps scroll past), `columns` |
| `hero` | `style` | `full` (slideshow when `images` has several), `split`, `stage`, `minimal` |

- A link may end with an anchor: `'page:delivery#marrakech'`.
- Links inside `body` HTML may use the reference syntax: `<a href="page:contact">`.
- A menu item may carry `'image' => <image reference>`: the picture shown in
  the mega menu while that link is under the pointer (otherwise the linked
  category's or page's own photo).
- A page's first section is its `<h1>`; a `hero` other than `full` shows the
  breadcrumbs above it.

Where the code lives: `inc/modules/majorelle/` (switch, overrides, links and
images, sections, menus, shop helpers, contact form, demo importer),
`template-parts/majorelle/` (layout, sections, product, content, templates,
woocommerce), `assets/majorelle/` (fonts with their OFL licences, CSS per page
type, one script). Screens: `docs/screens/majorelle/` (not in the zip).

## The Light Stage home page (code)

The front page of the Majorelle template is not a content file: it is the
list of Flora Admin › Pages › **Majorelle home** (setting `mj.home`, order
and visibility), drawn by `inc/modules/majorelle/home.php`. Each item is a
section type that any page can also use (`_yf_mj_sections`, the Yalla
Editor and Elementor widgets `flora-mj-<type>`):

| Type | What it shows | Data (never typed) |
|---|---|---|
| `stage` | giant word, cut-out on a lit floor, petals, round slider, glass card | Design › Majorelle › Hero slides, else featured, else best sellers |
| `bento` | category tiles with outline counts, then a moving line | categories: published count, lowest price, best products |
| `flash` | ticker, flip countdown, swipeable deck, seal, offer tiles | Marketing › Flash sales (hidden when none runs), Gifts, Offers |
| `ring` | every product on a 3D ring | all published products |
| `ranks` | the ten most sent, ▲/▼ moves, week / month / all time | paid orders; else the Best sellers category, no moves |
| `scene` | one product with its facts drawn around it | stems from the name, price per stem, Delivery promise, photo colours |
| `spectrum` | one light per product, the lens | `_yf_rgb` of each product |
| `catalogue` | every product, filters without reload, three views | REST `yf-mj/v1/catalogue` |
| `addons` | the curved shelf and the free-gift meter | Design › Majorelle › Gift add-ons category; Marketing › Gifts |
| `panels` | occasions as tilted panels | occasion tags and their counts |
| `app` | a phone lying on the stage, the shop's gifts standing up out of its screen, the store buttons | Flora Admin › App; visitors see it once a store link is set or a store is marked as coming soon. This one is the core section (`flora-app` in the editors), drawn by `template-parts/majorelle/sections/app.php` |
| `page` | the front page's own text sections | `_yf_mj_sections` (story, promises, questions…) |

Kickers, titles and intros come from Pages › **Majorelle texts** in each
language, else from the theme's words; `%count%`, `%cats%` and `%addons%`
are replaced by live numbers, and `%app%` by the app's name. A section's own
fields (a content file or a builder widget) win over both.

## Adding a template

A template is a set of files that replace Atelier's, chosen in Flora Admin ›
Design › Template (setting `design.template`). The switch lives in
`inc/core/templates.php`; Majorelle (`inc/modules/majorelle/`) is the worked
example. To add one (Herbier, key `herbier`):

1. **Register it** on the `yf_templates` filter, in your module
   (`inc/modules/herbier/load.php`, and add `'herbier'` to `yf_module_order()`
   after `'sections'`):

   ```php
   add_filter( 'yf_templates', function ( $list ) {
       $list['herbier'] = array(
           'label' => __( 'Herbier', 'yalla-flora' ),
           'dir'   => 'herbier',   // folder under template-parts/
           'demo'  => 'hb-',       // prefix of its demo modes
       );
       return $list;
   } );
   function yf_hb_active() { return 'herbier' === yf_template(); }
   ```

   It then appears in Design › Template; administrators can preview it on
   any page with `?yf_template=herbier`. `yf_template()` gives the template
   of the request, and the body gets the class `yf-tpl-herbier`.

2. **Replace files by path** — whatever you don't replace stays Atelier's:
   - `template-parts/herbier/<path>.php` replaces `template-parts/<path>.php`
     (every `yf_part()` call: `layout/header`, `layout/footer`, `layout/drawer`,
     `layout/search`, `layout/newsletter-band`, `layout/title-band`,
     `product/card` (the card everywhere), `content/page`…);
   - `template-parts/herbier/templates/<file>.php` replaces a theme template
     (`front-page.php`, `page.php` through `content/page`, `single.php`,
     `index.php`, `archive.php`, `search.php`, `404.php`);
   - `template-parts/herbier/woocommerce/<path>` replaces a WooCommerce template
     or part (`archive-product.php`, `content-product.php`,
     `content-single-product.php`, `single-product/product-image.php`,
     `loop/loop-start.php`, `cart/cart.php`…). Emails stay the theme's.

3. **Assets**: enqueue yours on `wp_enqueue_scripts` at priority 40 when your
   template is active, after the theme's (`yf-layout`, module styles), so
   your rules win; set the theme tokens (`--yf-paper`, `--yf-ink`, `--yf-rose`,
   `--yf-font-display`…) in your first stylesheet so every module's markup
   (checkout, sign-in, popups, mini basket) takes your look. Font preloads:
   the `yf_font_preloads` filter (paths under `assets/fonts/` or full URLs).
   Your script can build on `window.YF` (layers, nav carets, toasts, reveal).

4. **Content and sections**: pages hold the sections of this contract in
   `_yf_mj_sections`. Either draw them with your own renderers (read the meta
   with `yf_mj_page_sections( $id )`, resolve references with `yf_mj_t()`,
   `yf_mj_link()`, `yf_mj_image_id()`), or reuse Majorelle's by calling
   `yf_mj_sections( $list )` and overriding `template-parts/herbier/…` parts
   only where you differ. Section parts are looked up as
   `majorelle/sections/<type>`; your template may replace them through the
   `yf_part_slug` filter (priority above 10).

5. **Demo**: add your modes on `yf_demo_modes` (keys starting with your
   prefix), return your plan on `yf_demo_plan` for those keys, and run your
   own steps on `yf_demo_step` (return null to let the demo module run the
   shared ones: `terms`, `products`, `images`, `marketing`, `finish`). Use
   `yf_demo_catalog_file` to read `demo/catalog-full.json`. Everything goes
   through the demo module's log, so "Remove demo content" removes it. The
   simplest Herbier demo reuses Majorelle's steps
   (`yf_mj_demo_plan_steps()`, `yf_mj_demo_step()`) and sets
   `design.template` to `herbier` in its settings step.
