=== Yalla ===
Contributors: yallalms
Requires at least: 6.0
Tested up to: 6.8
Requires PHP: 7.4
Stable tag: 1.6.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

The companion theme for Yalla LMS: Academy, Noir and Fluent styles, light and dark modes, Arabic right-to-left, WooCommerce and Elementor.

== Description ==

Yalla is a classic theme built for online academies that run Yalla LMS.

* Two styles: Academy (light editorial with dark rounded panels) and Noir (cinematic, full-bleed and dark-first). Each has a light and a dark mode; visitors can switch when allowed.
* The brand colour, default mode, fonts and corner style follow the Yalla LMS design settings unless the Customizer sets them.
* Front page sections (hero with numbers, learning paths, popular courses, why us, instructors, shop, testimonials, journal, questions, app, newsletter) are turned on, off and ordered in the Customizer. They read real data: courses, enrolments, reviews, posts and products.
* Course catalogue with search, category, level, price and tag filters and sorting; course pages with the enrol card, curriculum, instructors and reviews, using the plugin's hooks and scripts.
* Learning paths (a small post type that orders courses), instructor list and profiles, free lessons (lessons marked as a free preview), journal and posts, About, Contact, Questions and Legal page templates, search grouped by type, and a 404 page.
* WooCommerce shop, product, cart, checkout, order received and My Account styled to match (classic templates and the Cart/Checkout blocks).
* Elementor widgets under a "Yalla" category, one per theme section: hero, page header, learning paths, courses, why us, instructors, shop, testimonials, journal, questions, app, newsletter, contact, story, values, numbers, call to action and course categories. With Elementor active, the starter pages (Home, About, Contact, Questions) are made as ready-made Elementor pages, existing ones can be converted, and the sections can be added to the Elementor library.
* Arabic and other right-to-left languages through logical CSS properties; Latin and Arabic fonts; Western digits everywhere.
* Translation ready (text domain "yalla", languages/yalla.pot).

The learning page, exams, the student dashboard, certificates and the sign-in page are drawn by Yalla LMS itself; the theme keeps its styles off those screens.

== Installation ==

1. Upload the theme folder to wp-content/themes/ and activate it.
2. Appearance › Menus: assign the Main menu, the Footer columns menu (top-level items become column titles) and the Footer legal links.
3. Appearance › Customize › Yalla theme: choose the style, colours, front page sections and copy, footer and contact details.
4. Create pages with the templates you need: About, Contact, Questions (FAQ), Legal, Instructors, Free lessons. On the Questions page add a Heading (H2) per topic and a Details block per question.
5. Settings › Reading: set a static front page and a posts page (the Journal).

== Frequently Asked Questions ==

= Where do the hero numbers come from? =

From your published courses: number of courses, students enrolled, average rating and free lessons. Type your own in Customizer › Front page hero to override them.

= Can I use the block editor or Elementor for the front page? =

Yes. Set "A static front page shows" to "The page content", or build the page with Elementor; the theme then prints the page content between its header and footer.

= How do I add instructor photos? =

On the user's profile screen, enter the media library ID of a portrait under "Public profile (Yalla theme)", with an optional headline.

== Coding standard ==

The theme follows the WordPress Coding Standards with the same ruleset as Yalla LMS. From the plugin folder:
cd yalla-lms && vendor/bin/phpcs --standard=../yalla-theme/phpcs.xml.dist ../yalla-theme

== Copyright ==

Yalla WordPress Theme, (C) 2026 Yalla LMS.
Yalla is distributed under the terms of the GNU GPL v2 or later.

This theme bundles the following third-party resources:

Material Symbols (Rounded, weight 400), Copyright Google LLC
License: Apache License, Version 2.0 (assets/icons/LICENSE-material-symbols.txt)
Source: https://github.com/google/material-design-icons and the @material-symbols/svg-400 package

The Fluent look: Schibsted Grotesk, Figtree and IBM Plex Sans Arabic, SIL Open Font License 1.1 (yalla-fluent/assets/fonts, with their licences); social and payment marks from Simple Icons, CC0 1.0 (each mark belongs to its company).

Fonts (Schibsted Grotesk, IBM Plex Sans Arabic and the other choices) are loaded from Google Fonts under the SIL Open Font License; they can be turned off in the Customizer.

screenshot.png shows the theme's own front page with placeholder content.

== Changelog ==

= 1.6.0 =
* Fluent, a new look and template for language schools and English courses: its own header, front page and footer; a placement test on the page, short on the front page and from A1 to C2 on its own page (or an exam of Yalla Exams or Yalla LMS, placed in that page); the levels from A1 to C2; courses as tickets to slide and filter; a week's timetable; teachers, results, plans, a certificate, articles and questions. Every text, list and number is in Customizer › Fluent, and each section can be hidden or moved.
* A course can carry its level (A1 to C2), length, days, group and a small label on its ticket, and a teacher a hello and tags on their card.
* Fluent in English, Arabic (right to left) and Turkish, with fonts from the theme's own files. Movement stops for visitors who asked their device for less of it.
* The template comes with sample content: seven courses, six teachers, articles and pages. The sample numbers, quotes and prices show only while that sample content is on the site.
* The product page of a course: "Add to cart" is as wide as what is around it. The block checkout on a phone: its lines stay inside the card, and its lists look like its fields.

= 1.5.5 =
* The contact button's settings moved into Yalla Admin (Site › Contact button) and use Yalla Admin's look, light and dark. The live preview, groups of links, WhatsApp and the pages where it's hidden work as before; the settings are kept. The old Appearance › Contact button address now opens the new screen. Without Yalla LMS, the screen stays under Appearance.
* The "Remove this group" and "Reset to defaults" questions are translated.

= 1.5.4 =
* A course's description can be designed in Yalla Editor (Yalla LMS 1.4.12): the course page shows the designed description in the classic looks and in Yalla Academy. In the editor, a course has no page-layout choice, and "Back" leads to the course builder.
* Yalla Editor: plugins can add their own group of elements (filter yalla_editor_groups) and their own "Back" and list links for their post types (filter yalla_editor_links). Yalla Exams adds an "Exams" group.
* Yalla Academy's contact button (WhatsApp and links such as Facebook, Instagram, Telegram, email, phone) has a link in Yalla Admin's side menu (Site › Contact button), beside Theme and Templates.
* Activation: the theme also runs with a Yalla Exams code on a site without Yalla LMS when that code includes the theme (a bundle). The activation page says where to find the code: yallapp.com.tr › Your account › Downloads and codes, and the offer card lists Yalla Exams.

= 1.5.3 =
* Yalla Editor opens every page with its content: a page made from a starter template (classic looks and Yalla Academy), from blocks, from Elementor or from the classic editor is turned into Yalla Editor sections and elements when it is opened, each section editable as itself. Anything without a matching element is kept as an HTML element, so nothing is lost. Opening the editor changes nothing; the site keeps showing the original until the first save.
* The page's content from before its first save in Yalla Editor is kept, and "Go back to the original content" in the page settings puts it back (an Elementor page's own data is never changed).
* Free arrangement: a container can be set to "Free", and its elements dragged to an exact place, with guides that snap to edges and centres, distances while moving, arrow keys (1 px, Shift 10 px), resizing from eight handles, and "Bring forward" and "Send backward". Places are kept for each device; on mobile the elements stand one under the other unless "Keep free positions on mobile" is on. The container grows to hold its elements.
* Dragging: an element can be dragged by its body; dropping it at the side of another element makes a row of two columns; sections can be dragged to a new place on the page.
* Fixed: the tablet preview in Yalla Editor is 768 px wide, so it no longer showed the mobile styles.
* Fixed: sections on a Yalla Editor page now keep the theme's side margins, so their content no longer touches the screen edges.
* Fixed (Yalla Academy): a designed page saved in Yalla Editor keeps its full-width look and its header over the hero; galleries made with the Gallery element keep their layout.

= 1.5.2 =
* Yalla Editor has a new look: a full-width top bar (page name and status, unsaved changes, device and width, undo and redo, tools, and a save button with more ways to save), a light and a dark look, the theme's own fonts, and icons for every widget.
* A command search (Ctrl+K or Cmd+K) finds widgets and actions; a list of keyboard shortcuts opens with "?". Right-click an element, or use its "more" button, to duplicate, copy and paste it, copy and paste its style, reset its style, select its container or move it.
* A path above the settings shows where the element sits, each step selectable. The panel can be hidden (Ctrl+\) or made wider by dragging its edge. The widgets added most recently are listed first. The name of the element under the pointer shows on the page. A deleted element can be brought back from the message that confirms it.
* Fixed: on a page with a list of articles, each article card drew the whole page again for its excerpt, so list sections further down the page (Yalla Academy program, course slider, latest articles, course categories) showed empty.
* A classic section on a page that uses the Yalla Academy look now says so in the editor, as its styles belong to the classic looks.
* Security (Yalla Editor): markup typed in a rich text box's HTML view is cleaned by the site before the visual view shows it; the visual view keeps only a short list of attributes, and links and pictures only to web, mail, phone, same-page or same-site addresses (control characters are removed before that check).

= 1.5.1 =
* Security (Yalla Editor): a picture from the media library keeps its address only for someone who may see the file, so no one can collect the addresses of files on other people's private or draft posts.
* Security (Yalla Editor): a page's layout is shown as saved only when Yalla Editor's own save wrote it (it is sealed with a key kept on the site). A layout written any other way (an import, a copy, a direct change) is cleaned again before it is shown, rich text and code to safe markup, and its styles are made again from the cleaned layout.
* Yalla Editor has size limits: elements on a page, pictures and post lists in one request, the size of a request, of rich text and code, and of the saved versions together. A long page is drawn in the editor in parts.
* Styles from a setting cannot close the page's style element. The map is loaded without sending the page address to the map service.

= 1.5.0 =
* Yalla Editor: the theme's own visual page builder, for building pages without another plugin or subscription. Open a page or post with "Edit with Yalla Editor" (in the page list, the block editor's sidebar or the admin bar) and build it on the live page: containers (flex or grid, boxed or full width) holding widgets, dragged from the panel or added with a click, moved, copied, pasted and duplicated, with undo and redo.
* 24 basic widgets (heading, text, image, button, icon, icon box, image box, divider, spacer, video, icon list, tabs, accordion with optional FAQ markup, counter, progress bar, testimonial, rating, gallery, social links, alert, HTML, shortcode, map, anchor) and the theme's sections as widgets: the classic sections under the classic looks, the Yalla Academy sections under that look.
* Every element has content, style and advanced settings: spacing, width, alignment, order, layering, background (colour or picture, with overlay), border, corners, shadow, typography, hiding per device, its own CSS id and classes. Sizes, spacing, alignment and more can differ on tablet and mobile; switch the device at the top to set them and see the page at that width.
* Site colours: the theme's colours plus your own, picked in any colour setting and changed everywhere at once. A navigator lists the page's elements to select or reorder them. The last 10 saved versions can be opened again.
* Page layout per page: default, full width, or canvas (no header or footer). The page's text, links and pictures are also kept in its content, so search and other tools still see them.
* Yalla Editor comes with the theme's licence and can be turned off in Customizer › Yalla theme › Page builders. A page built with it keeps showing if the licence ends; only editing waits for the renewal.
* Text from authors who may not post unfiltered HTML is cleaned when saved, every setting is checked against what it allows, and the editor's stored data can only be written by the editor itself.

= 1.4.3 =
* The other language comes with the site (Yalla LMS 1.4.8): the starter pages (their blocks or Elementor layout), the Yalla Academy pages, their menus and a starter template's front page texts get their wording in the site's other language (Arabic for an English site, English for an Arabic one) from the theme's own texts, when the pages are made or a template is imported, and from Translations › Content any time. Whatever you changed or translated yourself is kept.
* Instructor names show in the visitor's language where they were written in it.

= 1.4.2 =
* Works with Yalla LMS's content in several languages (Yalla LMS 1.4.7): the header's language switcher lists the site's languages, each language can have its own menus, and the titles of the shop, cart, checkout and account pages show in the visitor's language until you translate them yourself.
* The theme's licence and updates always use the site's own address, never one with a language code.

= 1.4.1 =
* A 404 page without Yallapp's own error code (a proxy or CDN page) no longer closes the site: it counts as Yallapp being away. A 404 naming an unknown code still does.

= 1.4.0 =
* Activation from Yallapp. The Yalla theme is for Yallapp customers: it comes with the Business plan, with Yalla LMS, or on its own, with the YLMS code from the Yallapp dashboard. With Yalla LMS active, the theme uses the same code by itself; otherwise the code goes in Appearance › Theme licence.
* Until it is activated, or when Yallapp says the code is unknown, not for this site or without the theme, visitors see a "Coming soon" page and administrators see the site with a notice. A licence that ended keeps the site running; updates and the template gallery wait for the renewal.
* Yallapp being unreachable never closes a site: timeouts, network or certificate errors, server errors and empty answers keep the last known state for as long as it takes, and a code entered during an outage keeps the site open until Yallapp confirms it.
* Updates come from Yallapp (Dashboard › Updates), for an activated theme.
* A "Get it from Yallapp" card with the yearly prices of the theme, Yalla LMS and both together, the discount the Yallapp plan gives, and a button to buy on Yallapp. Prices come from Yallapp as they are.
* Switching to another theme releases the site on Yallapp (kept while Yalla LMS uses the same code); switching back binds it again.
* One code, one website: a copy of the site on another address closes at once and never takes the code over.

= 1.3.2 =
* Yalla Academy leaves the meta tags and structured data to Yalla SEO (Yalla LMS 1.3.7) and its SEO panel's values are read there.
* Sticky headers, side panels and drawers follow the toolbar's height (the taller Yalla toolbar on the website).
* The Yalla Academy header sits below the toolbar.
* Contact button screen: rows, groups and icons are built from templates without parsing HTML.

= 1.3.1 =
* Yalla Academy: the three photos that needed a credit line (CC BY 2.0) are replaced with public-domain (CC0) photos, and the template previews show the new photos.
* Yalla Academy: Appearance › Yalla Academy pages, the editor notes on the Free lessons, Practice exams and My past results pages, and the default texts of the nine Elementor widgets are translated (Arabic and Turkish). The widget defaults now speak about Yalla Academy.

= 1.3.0 =
* New look and starter template: Yalla Academy (Appearance › Yalla Templates). Navy and red, rounded panels, with its own header, home page, Studio and Publishing pages, About and Contact pages, course list and course page, shop, product page, cart, checkout, journal, contact button and footer. Its settings are under Customizer › Yalla Academy (brand, header, prices, footer, app links, journal, student dashboard pages, checkout fields), and Appearance › Yalla Academy pages creates or rebuilds the pages, menus and photos.
* Yalla Academy runs on Yalla LMS: enrolment, buying, wishlist, reviews, retake and the course video player keep working, and the curriculum, instructors and reviews follow the course page sections of Yalla LMS. Prices show in the store currency with the second currency line.
* The designed pages are built with blocks, or with Elementor when it is active (nine Yalla Academy widgets).
* Its content (courses, lessons with screenshots, exams, journal guides, questions) comes from Yallapp's tutorials and documentation, in English and Arabic.

= 1.2.2 =
* Fixed: tag filters and the course rating picker kept their hidden inputs outside the control, which could make the page jump on click.

= 1.2.1 =
* Yalla Templates: when an import finishes, each step reads as done ("Colours, fonts and the front page applied") instead of still running.

= 1.2.0 =
* Yalla Templates (Appearance › Yalla Templates): six complete starter templates, each with its own design, sample courses, pages and CC0 photos in Arabic and English. Preview, import (full or design only, with Elementor pages if you like), switch and remove.
* Header styles (Floating, Solid, Over the hero), a built-in language switcher for Arabic, English and Turkish, and the theme options mirrored in Yalla LMS › Settings › Theme & Store.
* Shop: mini cart (drawer or dropdown), "Better together" offers, separate checkout for courses and physical products, checkout fields, cash on delivery for physical products.
* Notification bell in the header, public instructor profiles, block patterns.
* Fixes: header width at 1280, sideways scrolling on phones, Arabic text order and line height, empty hero without an image, links that led nowhere.

= 1.1.0 =
* Elementor: 18 Yalla widgets that print the theme's own sections, ready-made Elementor pages for Home, About, Contact and FAQ, a "Convert to Elementor" button, and Yalla sections in the Elementor library.
* Contact page: a built-in contact form (name, WhatsApp or phone, email, message) with spam protection.
* Customizer: shop look, second currency, language switcher, social links, footer contact details and the "Why us" image.
* Demo content uses real photographs (CC0).
* Fixes: catalogue filters and sorting with Plain permalinks, legal menu links, course page colours, right-to-left arrows and scrolling, links that led nowhere.

= 1.0.1 =
* Starter pages and menus, learning paths final step, repository build files.

= 1.0.0 =
* First release.
