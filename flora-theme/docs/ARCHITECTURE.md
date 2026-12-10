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
`marketing` (Flash sales 20, Gifts 22, Offers 24, Popups 26), `site`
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
- Popups: `yf_data( 'popups' )`, printed in `wp_footer`.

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
