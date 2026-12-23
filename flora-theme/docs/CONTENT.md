# Demo content (Kech Flora)

Flora Admin › Demo imports a complete shop: the Kech Flora catalogue, pages and policies in English, French and Arabic, menus, delivery settings and marketing samples. This file says what is imported, where each text lives, what to fill in before going live, and the decisions taken.

Code: `inc/modules/demo/`. Words: `demo/content/` (PHP files that return arrays) and `demo/catalog.json` (products and categories, read at import time, never written by the importer).

## Running it

- Three modes: **Everything**, **Pages and settings only**, **Products only**.
- The import runs in short admin-ajax steps: categories, products (8 per request), photographs (3 products per request), pages, menus, settings, marketing, finishing. A failed photo is noted and skipped.
- Running it again updates what the demo made, matched by the `_yf_demo` meta key (`product:<slug>`, `page:<key>`, `img:…`, `coupon:<code>`, `menu:<location>`, `product_cat:<slug>`). Nothing is copied twice.
- A product or page of your own with the same address is left alone; the demo item is skipped with a note.
- **Remove demo content** deletes only what the import created (log in `yf_data( 'demo_log' )`). Settings, options and theme mods go back to their earlier values, but only where they still hold the demo value. Anything you changed by hand since stays as it is. Translations the demo added to your own pages or terms are removed; your own translations are never overwritten.
- Hooks: actions `yf_demo_imported` (mode) and `yf_demo_removed`, filter `yf_demo_catalog`.

## What is imported, and where its text lives

| What | Source | Stored in |
|---|---|---|
| 80 products (simple, or variable with a "Size" or "Option" attribute) | `demo/catalog.json` | Product: English in title/description/short description; FR/AR in `_yf_tr_<lang>_title`, `_content`, `_excerpt`, `_slug`; SEO description from the catalogue's `short` (`_yf_seo_desc`, `_yf_seo_desc_<lang>`) |
| 25 categories (the catalogue's "All Products" is skipped) | names and translated slugs: `demo/content/categories.php`; descriptions: catalogue | Term name/description (EN); term meta `_yf_tr_<lang>_name`, `_description`, `_slug` |
| Occasion tags (only those a product carries) | `demo/content/occasions.php` | `product_tag` terms, same meta |
| Photographs | `demo/images/…` when present (see `demo/fetch_images.py`), else downloaded from the catalogue's image server | Media library; product image + gallery; category thumbnails; the homepage hero banner becomes the social share image |
| 12 pages | `demo/content/pages/<key>.php` | Page content (EN); `_yf_tr_<lang>_title/_excerpt/_content/_slug`; SEO description per language |
| Shop, Cart, Checkout, My account | `demo/content/wc-pages.php` | Existing WooCommerce pages only get FR/AR titles and addresses; missing ones are created |
| Menus: primary, mobile, footer, legal | `demo/content/menus.php` | Menu items; FR/AR labels in item meta `_yf_tr_<lang>_title`; the Shop item is a 3-column mega menu (`_yf_mega`, `_yf_mega_cols`) |
| Home page sections | `demo/content/home.php` | Order and visibility: setting `sections.home`. Texts per language: `yf_data( 'demo_home' )`, laid over the section defaults by `inc/modules/demo/home.php` |
| Settings | `demo/content/settings.php` | `yf_settings` (store name "Kech Flora", tagline, hours, calling code 212, country MA, languages en/fr/ar with en as default, delivery cut-off 15:00 and four slots, SEO texts), `blogname`, `blogdescription`, WooCommerce currency MAD (after the amount, no decimals), default country MA |
| Delivery zones | the delivery module's own preset, `yf_delivery_default_zones()` | `yf_data( 'zones' )` |
| Front page, privacy page, terms page | | `show_on_front`, `page_on_front`, `wp_page_for_privacy_policy`, `woocommerce_terms_page_id` |
| Marketing samples (when the marketing module is there) | texts: `demo/content/marketing.php`; rules: `inc/modules/demo/import-marketing.php` | Coupons BOUQUET50 and ATELIER10; flash sale "Red roses week" (15% on 4 rose products, ends 7 days after import); free Ferrero 8 with bouquets from 500 MAD; paid add-ons; one offer of each kind (bundle, buy 2 get 1 at 50%, quantity tiers, spend 1,500 → 150 off, free delivery from 1,000, first order, codes); welcome and exit popups, switched off (the shop switches them on in Flora Admin › Popups, where the ready popups can also be added) |

Pages: Home (empty on purpose, see below), About us, Contact, FAQ, Delivery information, Weddings & events, Corporate gifts, Privacy policy, Terms & conditions, Refund & replacement policy, Delivery & shipping policy, Cookie policy.

### Home page

The home page has no content of its own: an empty front page lets the sections module draw the home stack (Flora Admin › Pages). The demo turns on hero, features, occasions, best sellers, collections, flash sale, story, how it works, little extras, delivery areas, testimonials, the app (it stays hidden from visitors until Flora Admin › App has a store link or a store marked as coming soon), two banners, Instagram grid, FAQ and newsletter. Its texts in the three languages are in `demo/content/home.php`. Links there can be written `@page:<key>`, `@cat:<slug>`, `@tag:<slug>` or `@shop`, and pictures `@img:product:<slug>:1`, `@img:cat:<slug>` or `@img:banner:<name>`. They are resolved when the page is drawn, in the visitor's language.

To change these texts for good, either edit `demo/content/home.php` and import again, or build the home page in a builder. A builder starts from the section defaults, not from the demo texts.

## Before going live

Nothing in the pages needs replacing by hand. Contact, Weddings & events, Corporate gifts, FAQ and the policies take the shop's own details from Flora Admin › General › Shop details when the page is drawn, through two shortcodes (`inc/modules/layout/store-tags.php`). Each sentence is written so that it still reads well when a detail is empty: the detail is left out, or a neutral wording stands in ("our payment provider").

| Setting (General › Shop details) | Field | Where |
|---|---|---|
| Legal details › Legal name (empty: SEO › Knowledge graph › Legal name, then the shop name) | `legal_name` | Privacy, Terms (until it is filled in, they name the shop: "Kech Flora") |
| Legal details › Legal form, RC, ICE, IF | `legal_form`, `rc`, `ice`, `if` | Privacy (legal form, RC, ICE), Terms (all four) |
| Legal details › CNDP declaration number | `cndp` | Privacy: the sentence about the CNDP declaration appears only once this is filled in |
| Contact › Email (empty: the site's admin email) | `email` | Contact, Weddings, Corporate, Refund, Cookies, Privacy, Terms; FAQ and Accessibility in Majorelle |
| Contact › Phone | `phone` | Contact, Privacy, Terms; in Majorelle Contact, Terms, Accessibility |
| Contact › WhatsApp number (empty: the WhatsApp link in Social links, then the phone) | `whatsapp` | Contact, Weddings, Corporate, Refund; in Majorelle also Privacy, Terms, Accessibility, Care guide, Occasions, Sympathy |
| Contact › Shop address | `address` | Contact, Privacy, Terms; Accessibility in Majorelle |
| Legal details › Payment provider (empty: "our payment provider") | `payment_provider` | FAQ, Privacy, Terms, Cookies; Accessibility in Majorelle |
| Legal details › Hosting provider, Messaging provider (empty: "our hosting provider", "our messaging provider") | `host_provider`, `messaging_provider` | Privacy |

The same tags work in any page or section text:

- `[yf_store field="email" link="1"]` prints one detail, escaped. `link="1"` makes the email a `mailto:` link, the phone a `tel:` link and WhatsApp a WhatsApp link, with the default calling code added. `fallback="…"` is plain text printed when the detail is empty. `field="email,phone"` prints those that are filled in, separated by commas. Fields: `name`, `legal_name`, `email`, `phone`, `whatsapp`, `address`, `legal_form`, `rc`, `ice`, `if`, `cndp`, `payment_provider`, `host_provider`, `messaging_provider`. The shop name, legal name, legal form and address follow the visitor's language.
- `[yf_store_if field="cndp"]…[/yf_store_if]` shows its content only when the detail is filled in; `not="1"` only when it is empty; `field="email|phone"` when either is, `field="phone,email"` when both are. WordPress cannot nest a shortcode in itself, so write conditions one after the other.
- They are resolved in page content, in the Majorelle and Herbier section texts, and in SEO descriptions, which read them as text.

Also:

- **Phone, WhatsApp, email, address and the legal details** are not set by the demo: fill them in Flora Admin › General › Shop details. The real ones in `catalog.json` › `reference` were deliberately not copied.
- **Testimonials** on the home page are samples ("Sample review"): replace them with real reviews or turn the section off. Do not publish invented reviews.
- **Instagram grid**: the handle is `@kechflora` and the link is empty. Set the real account or turn the section off.
- **Policies** are complete drafts for a Moroccan florist (Law 09-08 and the CNDP, a GDPR section for visitors from the EU, Law 31-08 on consumer protection). Have them checked by a lawyer.
- **Business rules stated in the pages**: 50% deposit for events (balance 3 days before, refundable minus costs until 30 days before), a 24-hour window for quality claims with a photo, a charge for a second delivery after an absent recipient or a wrong address, prices including taxes, 10-year retention of invoices. Change the pages if the shop works differently.
- **Delivery prices and times** in the Delivery information and Delivery policy pages follow the delivery module's preset. If you change Flora Admin › Delivery, update both pages.

## Decisions

- **Same-day cut-off: 15:00.** The original site says both 15:00 and 17:00 in different places. The demo uses 15:00 everywhere: the setting `delivery.cutoff`, the hero, the FAQ, the policies. The outer areas (Route de l'Ourika, Tamansourt) use 13:00, as in the zones preset.
- **No WooCommerce sale prices.** The catalogue's `sale_price` was a temporary store-wide "Autumn offer". Products are imported at their regular price. Discounts come from the marketing module's flash sale, so they end on their own.
- **Category names** come from `demo/content/categories.php`, not the catalogue, where they are short and match what the category holds. Some slugs on the original site don't match their names: `bouquets` holds cakes and desserts, `chocolate-flower` holds roses and sweets, `marrakech` holds gift sets. The slugs are kept so that links from the old site still work.
- **Product texts** are the original site's English copy. French and Arabic come from the catalogue where they are filled, and are left out otherwise: the page then shows English.
- **Variation values** ("30 cm", "White box", "8 pieces") and the attribute names "Size" and "Option" are in English only. The catalogue has translated labels (`label_i18n`), but WooCommerce attribute values have no per-language storage in the theme yet.
- **Photographs**: the parallax Christmas banner is not imported because it looks like a stock image whose licence is unknown. The hero banner is used only as the social share image. The home sections use product photographs instead, because the original banners are graphics with text.
- **Facts**: the copy makes only claims that are true for the shop: delivery every day 10:00–21:00, same day before 15:00 in Marrakech, a free card written by hand, replacement or refund on a photo sent within 24 hours, ordering from abroad. It invents no founding year, staff names, sourcing or bouquet counts.
- **Languages**: Arabic texts use Arabic punctuation (، ؟) and Western digits. Prices are in MAD throughout.
- The demo stores French and Arabic for every item even if a language is switched off, so turning it on later shows the texts at once.
