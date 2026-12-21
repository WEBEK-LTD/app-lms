# Flora theme – demo content (Kech Flora)

Demo catalog for the WooCommerce flower theme, collected from https://www.kechflora.com/ on 2026-12-10 under the WEBEK LTD / Kech Flora agreement.

## Source
- **Platform:** Wix (Wix Stores), not WooCommerce. The WooCommerce endpoints don't exist on this site. Products were read from the Wix sitemaps (`store-products-sitemap.xml`, `store-categories-sitemap.xml`) and from the product data embedded in each product page. The crawl made about 1 request per second.
- **Languages:** `en` (original), `fr` (`/fr/…`), `ar` (`/ar/…`).
- **Currency:** MAD.

## What is in `catalog.json`
| Item | Count |
|---|---|
| Products | 80 of 193 on the site, chosen for variety across categories (all 11 products with size/variant options included) |
| Categories | 26, all of them (name en/fr/ar, description, image URL where one exists) |
| Banners | 3 homepage images (hero, promo graphic, parallax background) |
| Product image URLs | 87 (up to 3 per product; most products have only 1) |
| Reference texts | delivery policy, delivery FAQ, about, weddings & events, contact, refund, plus a short delivery summary |

Product fields:
- `slug`, `name{en,fr,ar}`, `categories` (category slugs)
- `price`, `sale_price` + `sale_note`
- `short` (the site's SEO description), `description`
- `variants[{label,price}]`, `occasions` (taken from occasion-type categories), `ribbon`
- `images` (local, currently empty), `remote_images`

Prices run from 99 to 2,199 MAD.

## Gaps / notes
- **Images.** These were downloaded later, once `static.wixstatic.com` was allowed. They are at max 1000 px, WebP q78, in `images/<slug>-<n>.webp`, `images/categories/` and `images/banners/`. In `catalog.json` the `images` / `image` / `file` fields are still empty, so the importer finds files by name. `fetch_images.py` can re-download everything; its defaults are 1400 px / q80.
- **Translations are mostly missing on the site itself.**
  - The site translates its category names (12 of 26 have fr/ar names).
  - Only 4 product names have Arabic versions.
  - No product name or description has a French version.
  - All other `fr`/`ar` fields are empty strings, left for the translation pass.
- **Sale prices are temporary.** 72 products show an automatic store-wide "Autumn offer" (−10%) as `sale_price`. That is a temporary promotion, not a compare-at price.
- **Some category names on the site don't match their slugs.** These are kept as found. Examples:
  - slug `bouquets` is named "Cakes & Desserts"
  - slug `chocolate-flower` is named "Wellness & Health" in English
  - slug `marrakech` is named "Combo Gifts"
  - `romanticgifts` is "Anniversaire" in French
- Only 2 categories have an image on the site; the rest have no category image.
- 7 products with accented characters in their URLs were not fetched (a crawler limitation). Plenty of other products were available, so the selection didn't need them.
- The delivery cut-off is inconsistent on the site: the shipping policy says same-day for orders before 15:00, the FAQ says 17:00.
- The parallax banner (`9cef8832…jpg`) looks like a Wix stock image. Check its licence before shipping it with the theme.
- The reference texts (delivery policy, FAQ, about, events, contact, refund) are in `docs/kechflora-reference.json`, which is not shipped in the theme zip, because they contain real business contact details.

## Full catalog (`catalog-full.json`)
A second, complete export: the same shape as `catalog.json`, plus `categories[].products`. It was collected on 2026-12-10.

| Item | Count |
|---|---|
| Products | 193, every product on the site (the 7 with accented URLs included) |
| Product images | 201, every image of every product, in `images/<slug>-<n>.webp` (max 1000 px, q78) |
| Categories | 26, each with its product slugs |
| HD banners | 3 in `images/banners-hd/` (max 2400 px, q80): hero, promo graphic, and the perfume category image. The stock parallax image was skipped. |

Notes:
- `catalog-full.json` carries the hand-written en/fr/ar texts of the 80 products and 26 categories from `catalog.json`; the other 113 products are translated in a second pass.
- The site's 15 pages (visible text, en and fr/ar where translated) are in `docs/kechflora-pages.json`, not shipped in the zip, because the contact pages hold real contact details.
- `images/red-roses-white-lilies-1.webp` comes from a 400 px original. It is the only image smaller than 1000 px.
- The site's Get well category picture looked like a Wix stock image, so it is not shipped. `images/categories/get-well.webp` is a stand-in made from the shop's own photo of 12 orange roses in a vase (`images/12-orange-roses-in-a-clear-glass-vase-1.webp`), on a light ground. The owner can replace it in Products › Categories.
- Blog posts were not collected.
