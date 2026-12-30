=== Yalla Flora ===
Contributors: yallapp
Requires at least: 6.0
Tested up to: 6.8
Requires PHP: 7.4
Stable tag: 1.4.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A WooCommerce theme made for flower shops: gift checkout with sender and recipient, delivery zones with their own price and time, chosen delivery slots, three languages and several currencies, built on the Yalla Editor with full Elementor support.

== Description ==

Yalla Flora is a theme and a ready-made shop in one. It needs WooCommerce for the catalogue and payments. Elementor is optional; the Yalla Editor is built in. Everything else (languages, currencies, SEO, sign-in, emails, popups and offers) lives inside the theme, with no other plugin.

* Gift checkout in three short steps: who it is from (name, phone, email), who it is for (name, phone, optional email) and when and where. The card message and an "anonymous" option come with it.
* Delivery zones by country, city and area, each with its own price, free-delivery threshold, minimum order, preparation time, same-day and next-day rules and cut-off hour. The shop sets the time slots, closed days and how many orders each slot takes; the customer picks the same day, the next day or a date and slot.
* "Out for delivery" order status, delivery tables on the dashboard for today and tomorrow, and an "on the way" email to the recipient.
* English as the main language with French and Arabic (right to left): translated products, categories, pages, menus, slugs (/fr/, /ar/) and theme texts, a language switcher and hreflang.
* Several currencies with rates and rounding rules; prices are stored once in the base currency.
* Sign-in with a WhatsApp code (Waabek) or an email code or link, as well as the classic WooCommerce password.
* Email system: premium templates in three languages, a design editor, SMTP with an encrypted password, a send log, abandoned-cart and review-request emails, and WooCommerce emails styled to match.
* Email campaigns: twelve ready designs and a full visual editor, sent to every member, to a list or to one person, now or on a date; contacts imported from CSV or Excel files with their consent, results per email and one-click unsubscribe.
* App: a download section for iOS and Android on the home of every template, a page with a QR code, and a smart banner.
* Marketing: promotional, sale, picture and sign-up popups (timed, scroll, exit, add-to-cart), ready-made and off until switched on, flash sales with a countdown on one or many products, free gifts added for a product, a category or the whole shop, and offers (quantity tiers, bundles, coupon tickets, banners, progress to free delivery).
* SEO: titles and descriptions with tokens, schema.org graph (Florist, Product, Offer, Breadcrumb, FAQ), XML sitemaps per language, robots, redirects with a 404 log, IndexNow, image alt text and a site audit.
* Header and footer builder, design settings (colours, type, shape), and 19 home sections that work the same in the Yalla Editor and in Elementor.
* Flora Admin: one full-screen admin for every setting, in the Yalla LMS design.
* Demo import with a full catalogue, pages and policies in English, French and Arabic.

== Installation ==

1. Upload the theme (Appearance › Themes › Add New › Upload) and activate it.
2. Install and activate WooCommerce.
3. Enter your YALLAPP licence key in Appearance › Theme licence.
4. Open Flora Admin › Demo to import the catalogue, pages, menus and sample offers, or start from an empty shop.
5. Flora Admin › Delivery: set your zones, prices and time slots. Flora Admin › Sign-in: add your Waabek API key for WhatsApp codes. Flora Admin › Emails: set SMTP.
6. Flora Admin › General › Shop details: fill in your phone, WhatsApp, email, address and legal details. The policy, terms and contact pages show them, and leave out what is empty.

== Frequently Asked Questions ==

= Do I need Elementor? =

No. The Yalla Editor is built in and every section works there. If Elementor is active, the same sections appear in its panel under "Flower shop".

= Does it work with the Yallapp plugin? =

Yes. Orders keep the same delivery, sender, recipient and gift-message fields, and the "Out for delivery" status uses the plugin's status key.

= Where do translations go? =

Products, categories and pages have French and Arabic tabs in their edit screens. Theme texts are in languages/ (fr_FR and ar) and can be changed in Flora Admin › Languages › Strings.

== Changelog ==

= 1.4.1 =
* Majorelle: long collection names such as "Anniversaire" stay whole in the open panel, the names of closed panels stand under their numbers, and the open panel is straight in Arabic.
* Ruban: on tablets the gift tags are taller, so a name never covers the number of gifts.
* Atelier: occasion and little-extra names stay whole on phones.

= 1.4.0 =
* New: Flora Admin › Email campaigns. Twelve ready designs in English, French and Arabic, and a full visual editor to change one or draw one from an empty page. Send to all members, customers, a list or one person, now or on a date in the shop's time. Import contacts from a CSV or Excel file. Results show opens, clicks and goodbyes; every email carries an unsubscribe link. It sends through the SMTP set in Flora Admin › Emails › Sending.
* New: ready-made popups (offer, sale, coupon, newsletter, announcement, picture ad, app and more). Each is off until you switch it on, and its words, picture, timing and place can be changed. A popup opens exactly when it is set to.
* New: an app section for the App Store and Google Play on the home of every template. It stays hidden from visitors until a store link is set or a store is marked "coming soon". Huawei's AppGallery is an option in Flora Admin › App, off by default.
* Flora Admin opens first after signing in, in place of the WordPress dashboard.
* Yalla Editor: changes made to an element that was saved with its default settings are kept.
* Search: suggestions while typing find Arabic and French product names, and the words may come in any order.
* SEO: sitemaps in French and Arabic are built at once instead of taking minutes on a full catalogue.
* Herbier: the menu opens on phones, its search suggests products, links are no longer underlined by WordPress, and the shop's clock is back in shape.
* Arabic: no space between joined letters in the shop and the admin, arrows point the reading way, and the admin turns right to left for a user whose own language is Arabic.
* The occasion's pause button no longer covers the phone tab bar. Password fields on the account page show one eye. The home page's section list in Flora Admin fits the screen.

= 1.3.1 =
* Majorelle: headings breathe. Letters and words in the big condensed titles no longer run into each other, on every page, in the same typeface.
* Majorelle: adding to the basket no longer pops the basket open. The photo flies into the basket in the header, which slides back in if the scroll had hidden it. Flora Admin › Shop's “Open the basket drawer after adding” still applies to the other templates.

= 1.3.0 =
* Occasions: each one has a motion of its own, as clear as the winter snow. Valentine's Day: garden-rose petals tumbling in depth. Women's Day: mimosa. Ramadan: hanging light forms and a crescent. Eid al-Fitr: gold sequins and golden light forms. Eid al-Adha: green and gold facets with figures in lines of light. Islamic New Year: a new moon drawn in light, gold stars settling along the header and shooting stars. Mawlid: blossoms of light opening wherever the page is free. Mother's Day: blush petals and paper hearts. Father's Day: eucalyptus leaves. Yennayer: the yaz drawn in light with saffron threads. National days: a red silk ribbon with the green star and confetti. Winter: snow.
* New national days in Flora Admin › Occasions: the Independence Manifesto (11 January), Oued Eddahab (14 August), the Revolution of the King and the People (20 August), Youth Day (21 August) and Unity Day (31 October), each with its greeting in English, French and Arabic. Every date stays the shop's to change.
* The page stays readable while it celebrates: pieces that come to rest lie flat along the header, the moon, the hanging forms and the greeting look for free room beside the title on every screen width (also while a name is typed into it), and the greeting stays hidden rather than cover words or buttons. Ruban's floating petals step aside for the moon and the greeting, and Ruban keeps each occasion's own colours.

= 1.2.2 =
* Checkout, one step at a time: who it is from, who it is for, where, when and the card each show on their own, then a last step lists every answer (with an Edit beside each) above the payment. Continue checks the step before moving on; Back, the step rail and the phone's back button go back, and a field WooCommerce turns down brings the shopper back to its step. On a phone the rail names the step in hand and sits right above it. Every field stays in the one form, so orders are sent as before.
* Flora Admin › Demo: a gallery of the four templates with their real home pages on a computer and a phone, a live preview of each, and the import (everything, pages and settings, or products only) drawn on the template's card as it runs. The Atelier demo switches the shop to Atelier like the others; removing a demo puts the previous template back.
* Footer: the payment marks never show cash on delivery, even while it is on, and any Stripe plugin shows Visa and Mastercard.

= 1.2.1 =
* Shop buttons: the quick-add button on shop cards shows its label again in Ruban and its icon in Majorelle (both drew them in ink on an ink button), and so do the skip link and the mini basket's checkout button. Ruban's shop and category grids take Ruban's colours.
* Checkout: the phone fields offer every country of the world in the visitor's language, the usual ones first; a number typed with its code picks its country.
* Footer: the payment marks follow what WooCommerce really takes. A card gateway such as Stripe shows Visa and Mastercard, cash on delivery shows only while it is on. Flora Admin › Footer › Bottom row can still pick the marks by hand.
* Flora Admin home: WhatsApp sign-in is ticked only when customers can see it.

= 1.2.0 =
* A fourth template, Ruban, chosen in Flora Admin › Design › Template: one satin ribbon runs through every page and ties the gift together. The home asks who the flowers are for, then shows what can arrive in time: moments, a card that writes itself, gift tags, flash sales and offers, best sellers on hatbox pedestals, every gift with live delivery times, customer reviews and the app. The product, basket, checkout, thank-you, account, journal and policy pages are drawn in the same hand, above a light footer.
* Flora Admin › Design › Ruban: the colours, the ribbon, the sentence and the names it tries, each occasion's words, the gift on the stage, the eight collection tags, the flash band, the best sellers' podium, the gifts per pull and the app's texts.
* Ruban's home sections are also Yalla Editor and Elementor widgets (in the Flower shop group), on any template, each with its own overrides.
* Reviews and the app: the reviews are WooCommerce product reviews and the ones the shop enters in Flora Admin › Reviews (never invented), and the app section, the /app link and the phone banner appear once a store link is set. In Ruban, until then, only the shop's managers see a note where each section will appear.
* Demo: Flora Admin › Demo offers a Ruban import (every product, every page and the journal, then the shop switched to Ruban) and selects the active template's full import. WordPress's sample post no longer opens the journal.
* Legal pages carry the shop's own details (name, legal form, registration numbers, providers) from Flora Admin, not bracket placeholders.
* Checkout: the day and time picker counts the basket's preparation time. The delivery line says "Free" when it is, and it and the field labels follow the visitor's language.
* Delivery slots count only the day's own orders, on both WooCommerce order storages.
* Free gift lines no longer count as sales, so best sellers show what customers bought.
* The free-delivery band hides when the chosen area already delivers free.
* WooCommerce in French and Arabic: the basket, coupon, stock and required-option messages, and the product review form with its ratings.
* French and Arabic: product descriptions in the visitor's language, the day first in longer date formats, the Arabic comma in delivery details, phone numbers and emails left to right on Arabic pages, and one set of Arabic month names.
* Majorelle: the ring and the flash band no longer disappear after a demo import.
* Festive effects: the snow on a sticky header moves with it.
* Security: every shipped script is checked for unsafe HTML before the zip is built, and Majorelle's pictures and links accept only http(s) addresses.

= 1.1.0 =
* Two new templates beside Atelier, switched in Flora Admin › Layout: Majorelle (a light stage where every product stands as a cut-out, with glass, giant type and motion) and Herbier (a sunlit greenhouse whose sky follows the hour, with the whole catalogue in one colour bloom).
* Atelier: Home in the header and footer menus.
* Product cut-outs made once at import (WebP), shared by the templates; a product can be marked "Photograph, not cut-out".
* Occasions: festive effects for Moroccan and international days, each occasion's dates set by the shop, Hijri dates with a day offset and exact dates for any year.
* French and Arabic for every new screen; dates, months and the My Account menu in the visitor's language even without WordPress language packs.

= 1.0.1 =
* Licence activation now reaches Yallapp (the request carries plugin_version).

= 1.0.0 =
* First release.

== Copyright ==

Yalla Flora, Copyright 2026 WEBEK LTD.
Yalla Flora is distributed under the terms of the GNU GPL v2 or later.

This theme bundles the following resources:

* Fraunces, Copyright 2020 The Fraunces Project Authors, SIL Open Font License 1.1 (assets/fonts/fraunces/OFL.txt).
* DM Sans, Copyright 2014 The DM Sans Project Authors, SIL Open Font License 1.1 (assets/fonts/dm-sans/OFL.txt).
* Amiri, Copyright 2010-2022 The Amiri Project Authors, SIL Open Font License 1.1 (assets/fonts/amiri/OFL.txt).
* IBM Plex Sans Arabic, Copyright 2019 IBM Corp., SIL Open Font License 1.1 (assets/fonts/ibm-plex-sans-arabic/OFL.txt).
* Syne (Herbier template), Copyright 2019 The Syne Project Authors (https://gitlab.com/bonjour-monde/fonderie/syne-typeface), SIL Open Font License 1.1 (assets/fonts/herbier/OFL-syne.txt).
* Manrope (Herbier template), Copyright 2019 The Manrope Project Authors (https://github.com/googlefonts/manrope), SIL Open Font License 1.1 (assets/fonts/herbier/OFL-manrope.txt).
* Space Mono (Herbier template), Copyright 2016 The Space Mono Project Authors (https://github.com/googlefonts/spacemono), SIL Open Font License 1.1 (assets/fonts/herbier/OFL-space-mono.txt).
* Alexandria (Herbier template), Copyright 2022 The Alexandria Project Authors (https://github.com/Gue3bara/Alexandria), SIL Open Font License 1.1 (assets/fonts/herbier/OFL-alexandria.txt).
* Instrument Serif (Ruban template), Copyright 2022 The Instrument Serif Project Authors (https://github.com/Instrument/instrument-serif), SIL Open Font License 1.1 (assets/fonts/ruban/OFL-instrument-serif.txt).
* Instrument Sans (Ruban template), Copyright 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans), SIL Open Font License 1.1 (assets/fonts/ruban/OFL-instrument-sans.txt).
* Aref Ruqaa (Ruban template), Copyright 2015-2021 The Aref Ruqaa Project Authors (https://github.com/alif-type/aref-ruqaa), with Reserved Font Name EURM10, SIL Open Font License 1.1 (assets/fonts/ruban/OFL-aref-ruqaa.txt).
* Almarai (Ruban template), Copyright 2019 Almarai, SIL Open Font License 1.1 (assets/fonts/ruban/OFL-almarai.txt).
* Material Symbols icons, Copyright Google LLC, Apache License 2.0.
* Demo catalogue and product photos: Kech Flora, Marrakech, used with permission for the demo content.
