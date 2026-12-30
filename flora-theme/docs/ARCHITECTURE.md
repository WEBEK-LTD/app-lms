# Yalla Flora — architecture

A WordPress theme for flower shops. Everything is inside the theme; the only
plugins it works with are WooCommerce (required to sell) and Elementor
(optional). Text domain `yalla-flora`, PHP 7.4+, WordPress 6.0+,
WooCommerce 8+ (HPOS compatible: use `wc_get_orders()` and order getters,
never `get_post_meta()` on orders).

Main language English; French and Arabic are the others. Strings in code are
English, wrapped in `__()`/`esc_html__()` with the `yalla-flora` domain.

## Folders

```
style.css, functions.php, theme.json
inc/core/        helpers, options, language basics, setup        (core)
inc/yalla/       licence + icons copied from lms-theme, compat    (core, never edit the copies)
inc/admin/       Flora Admin shell, fields, dashboard, General   (core)
inc/modules/<m>/ one folder per feature module, entry load.php
yalla-editor/    the Yalla Editor (copy of lms-theme/yalla-editor)
template-parts/  markup, by module: layout/, content/, product/, sections/, delivery/, marketing/, auth/
woocommerce/     WooCommerce template overrides
page-templates/  page templates
assets/css|js|fonts|img|admin
languages/       yalla-flora-fr_FR.po/.mo, yalla-flora-ar.po/.mo (+ yalla-*.mo for the editor)
demo/            demo catalogue and images (Kech Flora)
bin/             build-zip.sh, sync-yalla.sh, check-yalla-copy.sh
docs/            this file, DESIGN.md, CONTENT.md
```

Modules load in the order of `yf_module_order()` (inc/core/helpers.php):
i18n, currency, layout, shop, delivery, marketing, sections, majorelle, seo,
auth, mail, demo. A module must not fail when another is missing: guard calls with
`function_exists()`.

### Image tools (inc/core/image-tools.php)

Shared by every template (Majorelle, Herbier), loaded before the modules:

- `yf_img_open()`, `yf_img_sample_file()`, `yf_img_swatches()`,
  `yf_img_hsl()`: GD sampling (Herbier's `yf_hb_*` names are thin wrappers).
- `yf_img_rgb( $product_id )`: the product's dominant colour, meta `_yf_rgb`
  (with `_yf_rgb_img`, the photo it was read from, and `_yf_swatches`).
- `yf_img_cutout( $attachment_id, $compute = false )`: the transparent
  cut-out of a photo, or null. It returns `{url, url_sm, w, h, own, kind,
  rim}` from meta `_yf_cutout` (WebP with alpha at up to 900 px, plus a
  360 px copy, next to the original). `kind` is `white`, `black` or `alpha`
  (the file was already transparent). `rim` is the share of edge pixels
  still close to the ground colour: 0 is clean, 1 is fringed.
- `yf_img_cutout_make( $attachment_id )` builds it and stores the meta.
  A picture that is already transparent keeps its own alpha. Any other
  picture goes to `yf_img_cutout_render( $gd, $w, $h )`, which works as
  Herbier's method did:
  1. `yf_img_cutout_ground( $gd, $w, $h )` reads a plain white or black
     ground from the border.
  2. A strict fill stops at edges, then a gentler fill takes soft shadows.
  3. Specks are removed, enclosed holes are kept (white flowers survive),
     and the rim is de-haloed.
  4. A black-ground photo whose subject is itself dark is refused.

  On failure `ok` is false with a `reason`: `ground`, `small ground`,
  `dark` or `coverage`, and templates show a framed photo. The tolerance
  filter is `yf_img_cutout_tolerance` (14 on white, 30 on black). Majorelle
  uses `yf_mj_cut()`, which also refuses a black-ground cut-out whose `rim`
  is above 0.12 (filter `yf_mj_black_rim_max`), so a fringed edge never
  shows on cream. With the demo shop, 182 of 193 products are cut: 159 from
  white grounds and 23 already transparent.
- Made on upload, when a product's main photo changes, and by the demo
  import; Products › Cut-out column (Regenerate), the bulk action "Rebuild
  cut-outs and colours", and a product box to upload the shop's own cut-out,
  which is never overwritten.

## Naming

- PHP functions `yf_<module>_*` (public API functions listed below may be
  shorter). Classes `YF_<Module>_*`. Constants `YF_*`.
- Settings keys `<module>.<name>` in `yf_settings` (see inc/core/options.php).
  Read with `yf_opt()`, visitor-facing text with `yf_opt_t()`.
- Structured data: `yf_data( '<name>' )` / `yf_set_data()` (own option,
  not autoloaded).
- Custom tables: `{$wpdb->prefix}yf_<name>`, created with `dbDelta` on
  `after_switch_theme` and on a version check (`yf_db_version_<module>`).
- Post/term/order meta: `_yf_*`, except the delivery/gift order meta shared
  with the Yallapp plugin (below).
- CSS classes `.yf-*` (BEM-ish: `.yf-card__title`, `.yf-btn--primary`).
- JS: one file per module, `assets/js/<module>.js`, vanilla ES5+ (no jQuery
  dependency on the front end, no build step), handle `yf-<module>`.
  Front CSS handle `yf-<module>` depending on `yf-base`.
- AJAX: REST routes under `yalla-flora/v1/…` with nonce `wp_rest` for
  logged-in calls and their own nonce/rate limit for guests; or
  `admin-ajax.php` actions `yf_<module>_*` with `check_ajax_referer()`.

## Flora Admin

Every screen of the theme lives in Flora Admin (`admin.php?page=yalla-flora`),
which looks like Yalla LMS's admin. A module adds its screen on the
`yf_admin_views` action with `yf_admin_view()`; see the comment at the top
of inc/admin/framework.php and the field types in inc/admin/fields.php.
Settings tabs are saved by the framework. Screens that need more (zone tree,
popup list, email editor) use `render` callbacks with their own forms posting
to `admin-post.php` (`action=yf_<module>_*`, nonce, `current_user_can`), and
`yf_admin_flash()` + redirect back. Use the admin component classes from
`assets/admin/yl-admin.css` and `flora-admin.css` (`yl-tile`, `yl-card`,
`yl-btn`, `yl-field`, `yl-f`, `yl-tbl`, `yf-item`, `yf-pill`, `yf-modal`…).

Groups and suggested order: `store` (Delivery 10, Checkout 12, Currencies 14),
`marketing` (Flash sales 20, Gifts 22, Offers 24, Popups 26, Email campaigns), `site`
(Design 30, Header 32, Footer 34, Sections/Pages 36, Languages 38, SEO 40,
Sign-in 42, Emails 44), `system` (General 90, Demo 95).

## Shared APIs (the contracts between modules)

### Languages (module i18n)
- `yf_lang()`, `yf_langs()`, `yf_default_lang()`, `yf_rtl()`, `yf_pick( $map )` — core.
- `yf_url( $url, $lang )` — the same address in another language (adds/removes the `/fr/`, `/ar/` prefix).
- `yf_lang_urls()` — `code => url` of the current page in every language (for hreflang and the switcher).
- `yf_lang_switcher( $args )` — echoes the switcher (`style` => `dropdown|inline|flags`).
- Content translations, stored on the same post/term so WooCommerce stock and prices stay one:
  post meta `_yf_tr_<lang>_title`, `_yf_tr_<lang>_excerpt`, `_yf_tr_<lang>_content`, `_yf_tr_<lang>_slug`;
  term meta `_yf_tr_<lang>_name`, `_yf_tr_<lang>_description`, `_yf_tr_<lang>_slug`;
  `_yf_tr_<lang>_page` (ID of a page that holds a builder layout for that language).
  The module filters titles, content, excerpts, term names, product names in cart/checkout/emails, and menus (menu item meta `_yf_tr_<lang>_title`).
  Helper: `yf_tr_post( $post_id, $field, $lang = null )`, `yf_tr_term( $term_id, $field, $lang = null )`.
- WordPress locale switches to the language's locale, so `__()` strings translate from `languages/*.mo`.

### Currencies (module currency)
- `yf_currency()` current code; `yf_currencies()` code => {symbol, rate, decimals, position, rounding}; base = WooCommerce currency.
- `yf_convert( $amount_in_base, $to = null )` → float in the current currency.
- `yf_money( $amount_in_base )` → HTML price in the current currency (converts, then `wc_price`).
- `yf_currency_switcher( $args )` echoes the switcher.
- The module converts product prices, shipping rates and cart fees itself.
  **Other modules store amounts in the base currency and add them to the cart
  unconverted** (shipping rate cost, `WC()->cart->add_fee()`): conversion
  happens once, in the currency module. For display outside the cart use `yf_money()`.

### Layout (module layout)
- `get_header()` / `get_footer()` draw the header/footer builder output.
- Hook `yf_header_tools` (search, account, wishlist, cart; modules may add). The layout module calls, when they exist:
  `yf_lang_switcher()`, `yf_currency_switcher()`, `yf_account_link()` (auth), `yf_mini_cart_button()` (shop), `yf_search_form()` (shop or layout).
- `yf_breadcrumbs()` comes from the SEO module; layout calls it if present.
- Base CSS (`assets/css/base.css`, handle `yf-base`) holds tokens + the components in DESIGN.md.
- `yf_design_css()` prints the admin's colour/font overrides.

### Shop (module shop)
- `yf_product_card( $product, $args = [] )` → card HTML (template-parts/product/card.php). Args: `size` (`md`|`lg`), `show_quick_add`, `context`.
- `yf_product_grid( $query_args_or_ids, $args = [] )` → grid HTML.
- `yf_mini_cart_button()`, mini cart drawer, quick view, wishlist (`yf_wishlist_ids()`).
- Product page hooks for other modules (in this order inside the summary):
  `yf_product_after_title`, `yf_product_after_price` (flash sale countdown, offers),
  `yf_product_before_add_to_cart` (gift add-ons), `yf_product_after_add_to_cart` (delivery promise, free gift notice), `yf_product_trust`.
- Card hooks: `yf_product_card_badges( $product )`, `yf_product_card_after_price( $product )`.
- Cart hooks: `yf_cart_before_items`, `yf_cart_after_items`, `yf_cart_before_totals`; mini cart: `yf_mini_cart_before_footer`.

### Delivery and checkout (module delivery)
- Zones: `yf_data( 'zones' )` tree country › city › area, each with `price` (base currency), `min_order`, `free_over`, `lead_minutes`, `same_day`, `enabled`, per-language names.
- `yf_delivery_promise( $product = null )` → text like "Order within 2 h 10 min for delivery today".
- Writes the order meta shared with the Yallapp plugin (wp-plugin/yallapp/includes/store/class-checkout.php):
  `_yallapp_delivery_date` (Y-m-d), `_yallapp_delivery_slot`, `_yallapp_delivery_slot_label`, `_yallapp_gift_message`,
  `_yallapp_sender` (array name/phone/email), `_yallapp_recipient` (array name/phone/email, email optional), `_yallapp_gift_anonymous`;
  plus `_yf_zone` (path of ids) and `_yf_zone_label` ("Morocco › Marrakech › Guéliz").
- Checkout templates `woocommerce/checkout/*` belong to this module.
- Order status "Out for delivery" is `wc-shipped` (the Yallapp plugin maps it to its out_for_delivery stage); moving an order to it fires `yf_delivery_out_for_delivery( $order )`.

### Marketing (module marketing)
- Flash sales: `yf_flash_sale_active( $product )`, `yf_flash_sale_end( $product )`, `yf_flash_sale_products( $campaign_id = 0 )`, `yf_flash_campaigns()`.
- Free gifts: rules from `yf_data( 'gifts' )`; shown on the product page and in the cart.
- Offers: `yf_data( 'offers' )` (bundle, buy X get Y, quantity tiers, spend & save, free delivery over).
- Popups: `yf_data( 'popups' )`, printed in `wp_footer`. Ready ones: `popup-starters.php`, art in `popup-art.php`; every one is off until switched on.

### Sections (module sections)
- `yf_register_section( $id, $def )` with one schema of controls used by both editors; renders `template-parts/sections/<id>.php` through `yf_section( $id, $settings )`.
- Adapters: Elementor widgets (category "Flower shop") and Yalla Editor widgets (`yalla_editor_register`, group `flora`, names `flora-<id>`), with the same keys and defaults.

### Templates (module majorelle)
- `yf_opt( 'design.template' )`: `atelier` (the theme's own parts) or `majorelle`. `yf_mj_active()` tells which draws the request (administrators can preview with `?yf_template=majorelle|atelier`).
- `yf_part()` passes every part through the `yf_part_slug` filter: Majorelle answers `majorelle/<path>` when `template-parts/majorelle/<path>.php` exists. Theme templates are replaced from `template-parts/majorelle/templates/`, WooCommerce templates and parts from `template-parts/majorelle/woocommerce/` (`template_include`, `wc_get_template`, `wc_get_template_part`); anything not replaced falls back to Atelier.
- Majorelle keeps the base styles and every module's markup; its tokens (`assets/majorelle/css/mj-base.css`) re-skin them, and one stylesheet per page type adds its own pieces. Its script (`assets/majorelle/js/majorelle.js`, handle `yf-mj`) builds on `window.YF`.
- Pages keep their sections in the post meta `_yf_mj_sections` (docs/MAJORELLE.md); `yf_mj_sections( $list )` draws them. The same types are builder widgets `flora-mj-<type>`.
- Demo hooks it uses (also open to other templates): filters `yf_demo_modes`, `yf_demo_plan`, `yf_demo_step`, `yf_demo_catalog_file`.
- Other hooks: filter `yf_font_preloads` (layout), filter `yf_shop_classic_cart` (the theme's cart replaces the Cart block, default on), action `yf_mj_contact_sent`.

### SEO (module seo)
- Owns `<title>`, meta description, canonical, robots, Open Graph/Twitter, hreflang, JSON-LD, XML sitemaps (per language), robots.txt, redirects, `yf_breadcrumbs()`.
- Steps aside (prints nothing in the head) when Yoast, Rank Math, AIOSEO or SEOPress is active.

### Sign-in (module auth)
- `yf_account_link()`; login/register screen with WhatsApp (Waabek OTP) or email; overrides `woocommerce/myaccount/form-login.php`.
- Waabek: `POST https://waabek.com/api/v1/otp` and `/api/v1/otp-verify`, header `X-API-Key`.

### Email (module mail)
- `yf_mail( $to, $template_id, $vars = [], $lang = null )` sends a theme email in the recipient's language.
- Templates registered with the `yf_mail_templates` filter (id => {title, vars, subject[lang], body[lang]}); auth registers `otp_code`, `magic_link`, `welcome`; delivery may register `recipient_delivered`.
- Wraps WooCommerce emails in the theme's email design (`woocommerce/emails/*`), SMTP, log table `{$prefix}yf_mail_log`.

### Email campaigns (module campaigns)
- Screens `campaigns` (Emails, Designs, People, Settings), `campaign` (results) and `studio` (the editor). `yf_cmp_lib()` loads the design files; they are not loaded for visitors.
- A design is JSON: rows of columns holding blocks (`design.php`), dressed by a look (`looks.php`). It is drawn twice, by `render.php` (what is sent) and by its line-by-line twin `assets/js/mail-render.js` (what the editor shows). Change both, then run `bin/check-mail-render.sh`.
- Sending: `yf_cmp_launch( $id, $when )` fills the queue; `queue.php` sends it in batches on WordPress's cron, at most `cmp.per_hour` an hour. `track.php` counts opens and clicks, `unsubscribe.php` draws the goodbye page.
- Ready designs: `starters.php`. Contacts share the newsletter table `{$prefix}yf_subscribers`, with the words agreed to and the confirmation date.
- Moving countdowns are GIFs drawn by `gif.php` with the fonts in `assets/mail/digits/` (SIL Open Font License, see OFL.txt there).

### Occasions (module festive)
Seasonal decorations that switch themselves on by date, drawn as modern light forms, petals, leaves, foil and snow (no heritage ornament: see PREMIUM-BAR.md, "Nothing traditional, at all"). Files: `inc/modules/festive/` (`settings.php` registry and defaults, `calendar.php` dates, `render.php` front end, `admin.php` Flora Admin › Marketing › Occasions, `hijri-table.php`), `assets/js/festive.js` (the engine, handle `yf-festive`), `assets/css/festive.css`, `assets/festive/*.svg` (self-drawn art), `assets/js/festive-admin.js` + `assets/css/festive-admin.css` (live previews).
- Occasions and effects: `yf_festive_occasions()` (filter `yf_festive_occasions`: id => {name, about, effect, date, before, after, on, ribbon, prio, accent, intensity, greeting{en,fr,ar}}), `yf_festive_effects()`, custom ones from `festive.custom` (ids `custom-<n>`). `yf_festive_get( $id, $lang )` resolves saved settings; `yf_festive_status( $o )` gives {active, start, end, show_from, show_to}; `yf_festive_current()` (filter `yf_festive_current`) is what plays on this request: an admin preview, then "always on now" tests, then the active occasion with the highest `prio`.
- Effects: `foil` (New Year), `yennayer`, `petals` (Valentine), `mimosa` (8 March), `lanterns` (Ramadan), `eid` (Eid al-Fitr), `adha`, `candles` (Islamic New Year, Mawlid), `hearts` (Mother's Day), `eucalyptus` (Father's Day), `breeze` (spring), `national` (Throne Day, Green March, Independence Day; off by default), `snow` (20–31 December).
- Dates: fixed, `range` (`festive.<key>.from/to`, MM-DD), `rule` (`festive.mothers.rule` last-sun-may | second-sun-may | mar-21 | custom, `festive.fathers.rule` third-sun-jun | jun-21 | custom, with `festive.<key>.date` MM-DD), `yennayer` (`festive.yennayer.day` 13 | 14), `hijri` (Umm al-Qura through `IntlCalendar` when intl is loaded, filter `yf_festive_use_intl`; otherwise the bundled table for 1447–1460), plus `festive.hijri_offset` (−1…+2, default +1 for Morocco) and `festive.hijri_overrides` rows {year, event, date} that win for that year. `yf_festive_today()` (filter `yf_festive_today`) is the site's today.
- Settings keys: `festive.enabled`, `festive.stop_after` (seconds, off the home page), `festive.product_light`, `festive.pause_control`, `festive.veil`, `festive.custom`, and per occasion `festive.<id>.on|before|after|intensity (light|medium|rich; default medium for every occasion)|where (site|home|hero)|mobile|ribbon|greeting (+@fr, @ar)|accent|test` (test = always on now, for every visitor).
- Admin preview on the site: `yf_festive_preview_url( $id, $url = '' )` adds `?yf_fx_preview=<id>&yf_fx_nonce=…`; it only plays for a logged-in user with `edit_theme_options` and a valid nonce, and is never cached.
- Front end: loads only when an occasion plays and the page isn't the basket or checkout (filter `yf_festive_skip`, `true` to stay off). Config `window.yfFestive` (filter `yf_festive_config`), action `yf_festive_enqueued`. Body classes `yf-fx-on`, `yf-fx--<effect>`, `yf-fx-occ--<id>`.
- Template hooks: the engine finds the header with the filter `yf_festive_header_selector` (default `[data-yf-fx-header],[data-yf-header],.yf-site-header,header[role="banner"]`) and the hero with `yf_festive_hero_selector` (default `[data-yf-fx-hero],.yf-s-hero,.yf-hero-lite`). A new template only needs `data-yf-fx-header` on its header and `data-yf-fx-hero` on its hero. `data-yf-fx-keep-clear` on any element keeps stars and drawn shapes off it. Two optional anchors make a dark stage come alive: `data-yf-fx-floor` on the element that is the stage floor (petals, leaves and snow settle on its ellipse, light forms cast pools on it) and `data-yf-fx-light` on a light beam (snow, foil and petals that pass through it glow). Config keys `floor` and `lamp` take selectors in their place. Without a light element a dark page gets a soft default light from above.
- CSS variables (set them on `:root` or the template's body; colours are not hard-coded in the script): `--yf-fx-c1`…`--yf-fx-c4` (each effect's palette, defaults on `.yf-fx-k--<effect>`), `--yf-fx-c5` (optional second firework colour, New Year), `--yf-fx-accent` (the admin's accent, feeds c1), `--yf-fx-tint` (recolours petal and leaf art; printed only when the admin changed the accent), `--yf-fx-line`, `--yf-fx-core`, `--yf-fx-halo` (the light forms), `--yf-fx-surface` (`light` | `dark`: additive light on dark surfaces; detected from the page background when unset), `--yf-fx-z` (canvas over the page, default 101), `--yf-fx-hero-z` (canvas inside the hero, behind its text, default 2), `--yf-fx-hang-z` (hanging forms, default 99), `--yf-fx-veil` (mask that keeps the middle clear), `--yf-fx-mark-size` (Yennayer and national sign), `--yf-fx-font`, `--yf-fx-ribbon-bg|edge|ink` (and `-bg-dark|edge-dark|ink-dark` on a dark page), `--yf-fx-sweep` (the light that crosses the greeting), `--yf-fx-mark-bg|mark-bg-dark|mark-ring` (the disc behind the header mark), `--yf-fx-toggle-bg|edge|ink`.
- Light pages (the approved direction): on a full light page the effects are drawn to read on cream without darkening it. The budget rises by 30 %; petals, leaves, foil and snow get soft tinted shadows; snow is a white sphere with a cool shadow and tinted rim (crystals carry their own shadow), with low-opacity glass discs in front and a bank of snow on the floor; pieces settle on `data-yf-fx-floor` and near the header; a few large blurred pieces cross the edges in front; the hanging light forms are larger, with warm halos, cones and floor pools of light; star-lines are drawn in deeper gold or rose with a soft glow; New Year fireworks use saturated sparks with coloured trails and a bloom tinted with their colour (`--yf-fx-c1` and `--yf-fx-c5`). The pause button moves to a corner that covers no words or images (bottom start, bottom end, then halfway up either side; classes `is-end`, `is-mid`).
- Dark pages: when the surface is dark (detected or `--yf-fx-surface: dark`) the overlay, the hanging forms, the header mark and the pause button get the class `is-dark`; light is drawn additively, the budget rises by 40 %, depth gets three layers (a large blurred foreground, a sharp middle, a soft small background), petals and leaves come to rest on the floor (lifted again by a fast pointer), snow settles on the header and the floor, foil streaks and fireworks bloom every few seconds, light forms cast cones and pools of light, and star-lines draw themselves, then sparkle (Eid, Eid al-Adha, Islamic New Year, Mawlid, Yennayer).
- The greeting: a glass pill (white glass with ink text on light pages) with an accent dot (`--yf-fx-ribbon-dot`, default the accent), a sweep of light, its words revealed letter by letter (word by word in Arabic; the whole text is read once by screen readers). The script places it where it covers no image, video, meaningful SVG, `data-yf-fx-keep-clear` element, text or hanging form: under the header in the middle, at the start, at the end, a little lower, astride the header's lower edge, then low in the first screen; again on resize. `data-place` on `.yf-fx-ribbon` tells which place won. The header mark (Yennayer, national days) sits on a disc astride the header's lower edge.
- Script API: `window.YFFestive` {`mount( el, config, { box: true } )` → scene with `destroy()`, `pause()`, `play()`, `scenes`, `effects`, `site`}. Events on `document`: `yf:festive:start`, `yf:festive:pause`, `yf:festive:play`, `yf:festive:end` (detail {id, effect}). Visitors' "Pause animation" choice is kept in `localStorage['yf-fx-paused']`; `prefers-reduced-motion` gets a still frame.

### Reviews (module reviews)
- `yf_reviews( $args )` (source all|woo|shop|<shop source>, product, limit, min_rating, lang): approved WooCommerce product reviews (first name + initial, verified-buyer flag) and the shop's own from Flora Admin › Reviews (`yf_data( 'reviews' )`: text per language, author, city, rating, source google|facebook|instagram|whatsapp|shop|other, date, link, product). `yf_reviews_summary()` averages real reviews only; `yf_reviews_google()` is the owner-typed Google rating, always labelled and never merged or put in structured data. Nothing is ever invented; the section hides itself with no reviews.
- Optional email `review_request` (`reviews.ask_on`, `reviews.ask_days`) N days after an order is completed, in the order's language; sent once (`_yf_review_asked`).

### App (module app)
- Flora Admin › App (`app.*`): name, icon, store links (App Store URL/ID, Google Play; Huawei's AppGallery is a hidden option, `app.appgallery`, off by default: until it is on, `yf_app_stores()` leaves it out and its fields stay out of sight), "coming soon" per store (`app.soon_ios`, `app.soon_android`, off by default), perks, screenshots, owner-typed rating/downloads text, optional uploaded official badges per language (otherwise the template's own buttons with the App Store, Google Play or AppGallery logo: `f-apple`, `f-google-play`, `f-appgallery`).
- `yf_app_links()`, `yf_app_has_store()`, `yf_app_url( $lang )` (the /app smart link, localized: phones are sent to their store, computers see the app page; while the stores are only coming, everyone sees the page; 404 with neither), `yf_app_qr_svg( $url )` (own QR encoder, inline SVG, cached). Smart banner: the `apple-itunes-app` meta and a dismissible Android bar (never on the first screen of a first visit, the basket or checkout).
- The section `app` (`flora-app` in the editors) stands on every template's home and hides itself: `yf_app_state()` is `live` (a store link), `soon` (a coming store), `preview` (nothing set: only `edit_theme_options` sees it, with a note) or empty. Each template draws it in its own `template-parts/<template>/sections/app.php` and names its heading and files with the filters `yf_app_section_title`, `yf_app_section_files` and `yf_app_on_home`; `assets/js/app-scene.js` runs the scenes (on screen only, a pause button, still under reduced motion).

### Send (module send)
- `GET yalla-flora/v1/send` (zone, date today|tomorrow|Y-m-d, occasion = product category or tag slug, min/max in the visitor's currency, sort, page, per_page, lang): products deliverable to that zone on that day under the delivery rules, each with its earliest slot, plus counts per occasion and the next open day. Cached 5 minutes, busted by catalogue, settings and order changes. `yf_send_search()`, `yf_send_occasions()` (filter `yf_send_occasions`).
- The send intent {name, zone, date, slot, occasion} in the WooCommerce session: `yf_send_intent()`, `yf_send_set_intent()`, `yf_send_clear_intent()`; REST `GET|POST|DELETE yalla-flora/v1/send/intent`. It writes the delivery selection, pre-fills the checkout (recipient's first name, zone, day and time, the card's first line by occasion) and is cleared when an order is placed. `yf_send_js_config()` hands a template's script what it needs.

### Ruban (module ruban)
- The fourth template (`ruban`, files in `template-parts/ruban/`, CSS `rb-`, PHP `yf_rb_`). Only its registration loads always; the rest loads on `init` when it draws the request (`yf_rb_active()`). Stage 0: an unstyled home with the send sentence built on module send.

## The Yallapp plugin and Yalla LMS

The theme activates with the Yallapp licence (`inc/yalla/license.php`, product
`yalla_theme`; the Yalla LMS code works too). The Yallapp app plugin reads
WooCommerce and the shared `_yallapp_*` order meta, so orders placed on the
website show delivery details in the Yallapp apps.

## Rules

- Escape late, sanitise early, nonces and capability checks on every write.
- No external HTTP on the front end except the one the feature needs (Waabek).
- No jQuery on the front end; no build step.
- Don't edit `yalla-editor/` or `inc/yalla/license.php|icons.php` here (copies).
- Keep every visitor-facing string translatable.
