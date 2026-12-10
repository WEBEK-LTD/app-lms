# Majorelle — the second template

Yalla Flora ships three templates. **Atelier** (the first) stays as it is;
**Herbier** (the third, see `HERBIER.md`) uses this same content with its own design.
**Majorelle** is the complete one: every Kech Flora product, every page written
out in full, and a far richer design. The shop owner picks the template in
Flora Admin › Design › Template, and the demo importer has one demo per
template.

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
| `hero` | title, lead, image (or `images` list for a slideshow), cta (list of `{label: t, link}`), `style` (`full`, `split`, `arch`, `minimal`) |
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
photo). Contact details are placeholders: [Phone / WhatsApp], [Contact email],
[Address]. Policies keep the placeholders already used by the Atelier demo.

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
| `hero` | `style` | `full` (slideshow when `images` has several), `split`, `arch`, `minimal` |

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
